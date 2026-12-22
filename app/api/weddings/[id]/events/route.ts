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

const createEventSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tên sự kiện").max(120),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày sự kiện không hợp lệ"),
  lunarDate: z.string().max(120).optional().nullable(),
  startTime: z.string().max(20).optional().nullable(),
  endTime: z.string().max(20).optional().nullable(),
  venueName: z.string().trim().min(1, "Vui lòng nhập tên địa điểm").max(160),
  address: z.string().trim().min(1, "Vui lòng nhập địa chỉ").max(300),
  mapUrl: z.string().max(500).optional().nullable(),
  schedule: z.array(scheduleItemSchema).default([]),
  dresscode: z.string().max(160).optional().nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu sự kiện không hợp lệ." },
        { status: 400 }
      );
    }

    const lastEvent = await prisma.weddingEvent.findFirst({
      where: { weddingId: id },
      orderBy: { order: "desc" },
      select: { order: true },
    });

    const lunarDate =
      parsed.data.lunarDate?.trim() || solarToLunarVi(parsed.data.eventDate);

    const created = await prisma.weddingEvent.create({
      data: {
        weddingId: id,
        title: parsed.data.title,
        eventDate: new Date(`${parsed.data.eventDate}T00:00:00.000Z`),
        lunarDate,
        startTime: parsed.data.startTime || null,
        endTime: parsed.data.endTime || null,
        venueName: parsed.data.venueName,
        address: parsed.data.address,
        mapUrl: parsed.data.mapUrl || null,
        schedule: parsed.data.schedule as unknown as object,
        dresscode: parsed.data.dresscode || null,
        order: (lastEvent?.order ?? -1) + 1,
      },
    });

    return NextResponse.json(
      {
        event: {
          ...created,
          eventDate: created.eventDate.toISOString().slice(0, 10),
          schedule: parsed.data.schedule,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json(
      { error: "Không thể thêm sự kiện." },
      { status: 500 }
    );
  }
}
