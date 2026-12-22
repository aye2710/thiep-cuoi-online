import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const updateGroupSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  visibleEventIds: z.array(z.string()).optional(),
  visibleBankSides: z.array(z.enum(["GROOM", "BRIDE"])).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; groupId: string }> }
) {
  const { id, groupId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.guestGroup.findFirst({
    where: { id: groupId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy nhóm khách." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateGroupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;

    if (parsed.data.visibleEventIds !== undefined) {
      const validEvents = await prisma.weddingEvent.findMany({
        where: { weddingId: id, id: { in: parsed.data.visibleEventIds } },
        select: { id: true },
      });
      const validSet = new Set(validEvents.map((e) => e.id));
      updateData.visibleEventIds = parsed.data.visibleEventIds.filter((eid) =>
        validSet.has(eid)
      );
    }

    if (parsed.data.visibleBankSides !== undefined) {
      updateData.visibleBankSides = Array.from(new Set(parsed.data.visibleBankSides));
    }

    const group = await prisma.guestGroup.update({
      where: { id: groupId },
      data: updateData,
      include: {
        _count: { select: { guests: true } },
      },
    });

    return NextResponse.json({ group });
  } catch (err) {
    console.error("Update guest group error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật nhóm khách." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; groupId: string }> }
) {
  const { id, groupId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const deleted = await prisma.guestGroup.deleteMany({
    where: { id: groupId, weddingId: id },
  });
  if (deleted.count === 0) {
    return NextResponse.json({ error: "Không tìm thấy nhóm khách." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
