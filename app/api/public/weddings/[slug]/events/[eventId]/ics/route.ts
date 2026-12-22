import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildEventIcs } from "@/lib/ics";
import { mergeCoupleInfo } from "@/types/wedding";
import { slugifyVietnamese } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string; eventId: string }> }
) {
  const { slug, eventId } = await context.params;

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      coupleInfo: true,
      events: {
        where: { id: eventId },
        take: 1,
      },
    },
  });

  const event = wedding?.events[0];
  if (!wedding || !event) {
    return NextResponse.json(
      { error: "Không tìm thấy sự kiện." },
      { status: 404 }
    );
  }

  const couple = mergeCoupleInfo(wedding.coupleInfo);
  const coupleLabel = `${couple.groomShortName || "Chú Rể"} & ${
    couple.brideShortName || "Cô Dâu"
  }`;

  const icsContent = buildEventIcs({
    uid: `${wedding.id}-${event.id}`,
    title: event.title,
    coupleLabel,
    eventDate: event.eventDate.toISOString().slice(0, 10),
    startTime: event.startTime,
    endTime: event.endTime,
    venueName: event.venueName,
    address: event.address,
    mapUrl: event.mapUrl,
    dresscode: event.dresscode,
  });

  const filename = `${slugifyVietnamese(event.title) || "su-kien-cuoi"}.ics`;

  return new NextResponse(icsContent, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
