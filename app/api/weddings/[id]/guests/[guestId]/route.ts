import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const updateGuestSchema = z.object({
  salutation: z.string().trim().min(1).max(40).optional(),
  name: z.string().trim().min(1).max(100).optional(),
  companion: z.string().trim().max(100).optional().nullable(),
  groupId: z.string().optional().nullable(),
  status: z.enum(["NOT_SENT", "SENT", "OPENED", "RESPONDED"]).optional(),
  rsvpStatus: z.enum(["PENDING", "ATTENDING", "DECLINED", "MAYBE"]).optional(),
  attendingCount: z.number().int().min(0).max(50).optional(),
  attendingEventIds: z.array(z.string()).optional(),
  note: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; guestId: string }> }
) {
  const { id, guestId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.guest.findFirst({
    where: { id: guestId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy khách mời." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = updateGuestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.salutation !== undefined) updateData.salutation = parsed.data.salutation;
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
    if (parsed.data.companion !== undefined) {
      updateData.companion = parsed.data.companion || null;
    }
    if (parsed.data.note !== undefined) updateData.note = parsed.data.note || null;
    if (parsed.data.attendingCount !== undefined) {
      updateData.attendingCount = parsed.data.attendingCount;
    }
    if (parsed.data.attendingEventIds !== undefined) {
      updateData.attendingEventIds = parsed.data.attendingEventIds;
    }

    if (parsed.data.groupId !== undefined) {
      if (parsed.data.groupId === null || parsed.data.groupId === "") {
        updateData.groupId = null;
      } else {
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
        updateData.groupId = grp.id;
      }
    }

    if (parsed.data.status !== undefined) {
      updateData.status = parsed.data.status;
    }

    if (parsed.data.rsvpStatus !== undefined) {
      updateData.rsvpStatus = parsed.data.rsvpStatus;
      // Nếu chủ tiệc cập nhật hộ RSVP thành ATTENDING/DECLINED/MAYBE thì đánh dấu RESPONDED
      if (
        parsed.data.rsvpStatus !== "PENDING" &&
        parsed.data.status === undefined
      ) {
        updateData.status = "RESPONDED";
      }
    }

    const updated = await prisma.guest.update({
      where: { id: guestId },
      data: updateData,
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

    return NextResponse.json({
      guest: {
        ...updated,
        openedAt: updated.openedAt ? updated.openedAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("Update guest error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật thông tin khách." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; guestId: string }> }
) {
  const { id, guestId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const deleted = await prisma.guest.deleteMany({
    where: { id: guestId, weddingId: id },
  });
  if (deleted.count === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy khách mời." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true });
}
