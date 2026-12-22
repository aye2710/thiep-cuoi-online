import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { hasFeature } from "@/lib/feature-flags";

const groupSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên nhóm khách").max(80),
  visibleEventIds: z.array(z.string()).default([]),
  visibleBankSides: z.array(z.enum(["GROOM", "BRIDE"])).default([]),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const groups = await prisma.guestGroup.findMany({
    where: { weddingId: id },
    include: {
      _count: { select: { guests: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ groups });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  if (!hasFeature(wedding.plan, "guest_groups_visibility")) {
    return NextResponse.json(
      { error: "Gói hiện tại chưa hỗ trợ phân nhóm khách mời." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = groupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu nhóm không hợp lệ." },
        { status: 400 }
      );
    }

    // Chỉ giữ các eventId thực sự thuộc wedding này
    const validEvents = await prisma.weddingEvent.findMany({
      where: { weddingId: id, id: { in: parsed.data.visibleEventIds } },
      select: { id: true },
    });
    const validEventIdSet = new Set(validEvents.map((e) => e.id));
    const filteredEventIds = parsed.data.visibleEventIds.filter((eid) =>
      validEventIdSet.has(eid)
    );

    const group = await prisma.guestGroup.create({
      data: {
        weddingId: id,
        name: parsed.data.name,
        visibleEventIds: filteredEventIds,
        visibleBankSides: Array.from(new Set(parsed.data.visibleBankSides)),
      },
      include: {
        _count: { select: { guests: true } },
      },
    });

    return NextResponse.json({ group }, { status: 201 });
  } catch (err) {
    console.error("Create guest group error:", err);
    return NextResponse.json(
      { error: "Không thể tạo nhóm khách mời." },
      { status: 500 }
    );
  }
}
