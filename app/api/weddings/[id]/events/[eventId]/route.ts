import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { solarToLunarVi } from "@/lib/lunar";

const scheduleItemSchema = z.object({
  id: z.string().min(1),
  time: z.string().max(30),
  title: z.string().max(120),
  description: z.string().max(300).optional(),
});

const updateEventSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  lunarDate: z.string().max(120).optional().nullable(),
  startTime: z.string().max(20).optional().nullable(),
  endTime: z.string().max(20).optional().nullable(),
  venueName: z.string().trim().min(1).max(160).optional(),
  address: z.string().trim().min(1).max(300).optional(),
  mapUrl: z.string().max(500).optional().nullable(),
  schedule: z.array(scheduleItemSchema).optional(),
  dresscode: z.string().max(160).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; eventId: string }> }
) {
  const { id, eventId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.weddingEvent.findFirst({
    where: { id: eventId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy sự kiện." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
    if (parsed.data.eventDate !== undefined) {
      updateData.eventDate = new Date(`${parsed.data.eventDate}T00:00:00.000Z`);
      if (parsed.data.lunarDate === undefined) {
        updateData.lunarDate = solarToLunarVi(parsed.data.eventDate);
      }
    }
    if (parsed.data.lunarDate !== undefined) {
      updateData.lunarDate = parsed.data.lunarDate || null;
    }
    if (parsed.data.startTime !== undefined) updateData.startTime = parsed.data.startTime || null;
    if (parsed.data.endTime !== undefined) updateData.endTime = parsed.data.endTime || null;
    if (parsed.data.venueName !== undefined) updateData.venueName = parsed.data.venueName;
    if (parsed.data.address !== undefined) updateData.address = parsed.data.address;
    if (parsed.data.mapUrl !== undefined) updateData.mapUrl = parsed.data.mapUrl || null;
    if (parsed.data.schedule !== undefined) updateData.schedule = parsed.data.schedule;
    if (parsed.data.dresscode !== undefined) updateData.dresscode = parsed.data.dresscode || null;

    const updated = await prisma.weddingEvent.update({
      where: { id: eventId },
      data: updateData,
    });

    return NextResponse.json({
      event: {
        ...updated,
        eventDate: updated.eventDate.toISOString().slice(0, 10),
        schedule: Array.isArray(updated.schedule) ? updated.schedule : [],
      },
    });
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật sự kiện." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; eventId: string }> }
) {
  const { id, eventId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.weddingEvent.findFirst({
    where: { id: eventId, weddingId: id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy sự kiện." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.weddingEvent.delete({ where: { id: eventId } });
    // Dọn eventId khỏi các GuestGroup liên quan để đảm bảo tính toàn vẹn visibility rules
    const groups = await tx.guestGroup.findMany({
      where: { weddingId: id, visibleEventIds: { has: eventId } },
    });
    for (const g of groups) {
      await tx.guestGroup.update({
        where: { id: g.id },
        data: {
          visibleEventIds: g.visibleEventIds.filter((eid) => eid !== eventId),
        },
      });
    }
  });

  return NextResponse.json({ success: true });
}
