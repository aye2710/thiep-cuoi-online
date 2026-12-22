import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { generateUniqueGuestCodes } from "@/lib/guest-code";
import { getPlanLimits, hasFeature } from "@/lib/feature-flags";

const importRowSchema = z.object({
  salutation: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(100),
  companion: z.string().trim().max(100).optional().default(""),
  groupName: z.string().trim().max(80).optional().default(""),
  note: z.string().trim().max(500).optional().default(""),
});

const importPayloadSchema = z.object({
  rows: z.array(importRowSchema).min(1, "Danh sách import trống").max(1000),
  autoCreateGroups: z.boolean().optional().default(true),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  if (!hasFeature(wedding.plan, "excel_import_export")) {
    return NextResponse.json(
      { error: "Gói hiện tại chưa hỗ trợ Import Excel." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = importPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu import không hợp lệ." },
        { status: 400 }
      );
    }

    const limits = getPlanLimits(wedding.plan);
    const existingCount = await prisma.guest.count({ where: { weddingId: id } });
    if (existingCount + parsed.data.rows.length > limits.maxGuests) {
      return NextResponse.json(
        {
          error: `Vượt quá giới hạn ${limits.maxGuests} khách mời (hiện có ${existingCount}, thêm ${parsed.data.rows.length}).`,
        },
        { status: 403 }
      );
    }

    // Map nhóm hiện có theo tên (không phân biệt hoa thường)
    const [existingGroups, allEvents] = await Promise.all([
      prisma.guestGroup.findMany({ where: { weddingId: id } }),
      prisma.weddingEvent.findMany({
        where: { weddingId: id },
        select: { id: true },
      }),
    ]);

    const groupMap = new Map<string, string>(
      existingGroups.map((g) => [g.name.trim().toLowerCase(), g.id])
    );

    const defaultEventIds = allEvents.map((e) => e.id);
    const codes = await generateUniqueGuestCodes(id, parsed.data.rows.length);

    const createdGroups: typeof existingGroups = [];

    // Tạo nhóm mới nếu có tên nhóm chưa tồn tại
    if (parsed.data.autoCreateGroups) {
      const missingGroupNames = new Set<string>();
      for (const row of parsed.data.rows) {
        const gName = row.groupName.trim();
        if (gName && !groupMap.has(gName.toLowerCase())) {
          missingGroupNames.add(gName);
        }
      }

      for (const gName of missingGroupNames) {
        const newGrp = await prisma.guestGroup.create({
          data: {
            weddingId: id,
            name: gName,
            visibleEventIds: defaultEventIds,
            visibleBankSides: ["GROOM", "BRIDE"],
          },
        });
        groupMap.set(gName.toLowerCase(), newGrp.id);
        createdGroups.push(newGrp);
      }
    }

    const createdGuests = await prisma.$transaction(
      parsed.data.rows.map((row, index) => {
        const gKey = row.groupName.trim().toLowerCase();
        const groupId = gKey ? groupMap.get(gKey) ?? null : null;

        return prisma.guest.create({
          data: {
            weddingId: id,
            groupId,
            uniqueCode: codes[index],
            salutation: row.salutation,
            name: row.name,
            companion: row.companion || null,
            note: row.note || null,
            status: "NOT_SENT",
            rsvpStatus: "PENDING",
            attendingCount: 1,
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
      })
    );

    return NextResponse.json(
      {
        importedCount: createdGuests.length,
        createdGroupsCount: createdGroups.length,
        guests: createdGuests.map((g) => ({
          ...g,
          openedAt: g.openedAt ? g.openedAt.toISOString() : null,
          createdAt: g.createdAt.toISOString(),
        })),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Import guests error:", err);
    return NextResponse.json(
      { error: "Không thể lưu danh sách khách import." },
      { status: 500 }
    );
  }
}
