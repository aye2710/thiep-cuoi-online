import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { generateUniqueGuestCodes } from "@/lib/guest-code";
import { getPlanLimits } from "@/lib/feature-flags";

const createGuestSchema = z.object({
  salutation: z.string().trim().min(1, "Vui lòng nhập danh xưng").max(40),
  name: z.string().trim().min(1, "Vui lòng nhập tên khách").max(100),
  companion: z.string().trim().max(100).optional().nullable(),
  groupId: z.string().optional().nullable(),
  note: z.string().max(500).optional().nullable(),
  rsvpStatus: z.enum(["PENDING", "ATTENDING", "DECLINED", "MAYBE"]).optional(),
  attendingCount: z.number().int().min(0).max(50).optional(),
  attendingEventIds: z.array(z.string()).optional(),
});

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const groupId = searchParams.get("groupId") || "";
  const status = searchParams.get("status") || "";
  const rsvpStatus = searchParams.get("rsvpStatus") || "";

  const where: Record<string, unknown> = { weddingId: id };
  if (groupId === "UNGROUPED") {
    where.groupId = null;
  } else if (groupId) {
    where.groupId = groupId;
  }
  if (status) where.status = status;
  if (rsvpStatus) where.rsvpStatus = rsvpStatus;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { salutation: { contains: search, mode: "insensitive" } },
      { companion: { contains: search, mode: "insensitive" } },
      { uniqueCode: { contains: search, mode: "insensitive" } },
      { note: { contains: search, mode: "insensitive" } },
    ];
  }

  const guests = await prisma.guest.findMany({
    where,
    include: {
      group: {
        select: {
          id: true,
          name: true,
          visibleEventIds: true,
          visibleBankSides: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    guests: guests.map((g) => ({
      ...g,
      openedAt: g.openedAt ? g.openedAt.toISOString() : null,
      createdAt: g.createdAt.toISOString(),
    })),
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  try {
    const body = await req.json();
    const parsed = createGuestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu khách mời không hợp lệ." },
        { status: 400 }
      );
    }

    const limits = getPlanLimits(wedding.plan);
    const currentCount = await prisma.guest.count({ where: { weddingId: id } });
    if (currentCount >= limits.maxGuests) {
      return NextResponse.json(
        { error: `Đã đạt giới hạn tối đa ${limits.maxGuests} khách mời.` },
        { status: 403 }
      );
    }

    let validGroupId: string | null = null;
    if (parsed.data.groupId) {
      const grp = await prisma.guestGroup.findFirst({
        where: { id: parsed.data.groupId, weddingId: id },
        select: { id: true },
      });
      if (!grp) {
        return NextResponse.json(
          { error: "Nhóm khách không tồn tại." },
          { status: 400 }
        );
      }
      validGroupId = grp.id;
    }

    const [uniqueCode] = await generateUniqueGuestCodes(id, 1);

    const created = await prisma.guest.create({
      data: {
        weddingId: id,
        groupId: validGroupId,
        uniqueCode,
        salutation: parsed.data.salutation,
        name: parsed.data.name,
        companion: parsed.data.companion || null,
        note: parsed.data.note || null,
        rsvpStatus: parsed.data.rsvpStatus ?? "PENDING",
        attendingCount: parsed.data.attendingCount ?? 1,
        attendingEventIds: parsed.data.attendingEventIds ?? [],
        status:
          parsed.data.rsvpStatus && parsed.data.rsvpStatus !== "PENDING"
            ? "RESPONDED"
            : "NOT_SENT",
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            visibleEventIds: true,
            visibleBankSides: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        guest: {
          ...created,
          openedAt: created.openedAt ? created.openedAt.toISOString() : null,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create guest error:", err);
    return NextResponse.json(
      { error: "Không thể thêm khách mời." },
      { status: 500 }
    );
  }
}
