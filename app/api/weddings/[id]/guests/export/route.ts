import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { hasFeature } from "@/lib/feature-flags";
import { buildGuestsExportWorkbook } from "@/lib/excel";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  if (!hasFeature(wedding.plan, "excel_import_export")) {
    return NextResponse.json(
      { error: "Gói hiện tại chưa hỗ trợ xuất Excel." },
      { status: 403 }
    );
  }

  const [guests, events] = await Promise.all([
    prisma.guest.findMany({
      where: { weddingId: id },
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
      orderBy: [{ groupId: "asc" }, { createdAt: "asc" }],
    }),
    prisma.weddingEvent.findMany({
      where: { weddingId: id },
      orderBy: [{ order: "asc" }, { eventDate: "asc" }],
      select: {
        id: true,
        title: true,
        eventDate: true,
        startTime: true,
        venueName: true,
      },
    }),
  ]);

  const urlObj = new URL(req.url);
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    `${urlObj.protocol}//${urlObj.host}`;

  const buffer = buildGuestsExportWorkbook({
    guests: guests.map((g) => ({
      ...g,
      openedAt: g.openedAt ? g.openedAt.toISOString() : null,
      createdAt: g.createdAt.toISOString(),
    })),
    events: events.map((e) => ({
      ...e,
      eventDate: e.eventDate.toISOString().slice(0, 10),
    })),
    baseUrl,
    slug: wedding.slug,
  });

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="khach-moi-${wedding.slug}.xlsx"`,
    },
  });
}
