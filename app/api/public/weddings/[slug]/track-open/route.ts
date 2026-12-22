import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const trackSchema = z.object({
  code: z.string().trim().min(1).max(32),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });

    if (!wedding || wedding.status === "DRAFT") {
      return NextResponse.json({ tracked: false }, { status: 404 });
    }

    const guest = await prisma.guest.findFirst({
      where: {
        weddingId: wedding.id,
        uniqueCode: { equals: parsed.data.code, mode: "insensitive" },
      },
      select: { id: true, status: true, openedAt: true },
    });

    if (!guest) {
      return NextResponse.json({ tracked: false }, { status: 404 });
    }

    const shouldUpgradeStatus =
      guest.status === "NOT_SENT" || guest.status === "SENT";

    if (shouldUpgradeStatus || !guest.openedAt) {
      await prisma.guest.update({
        where: { id: guest.id },
        data: {
          ...(guest.openedAt ? {} : { openedAt: new Date() }),
          ...(shouldUpgradeStatus ? { status: "OPENED" } : {}),
        },
      });
    }

    return NextResponse.json({ tracked: true });
  } catch (err) {
    console.error("Track open error:", err);
    return NextResponse.json({ tracked: false }, { status: 500 });
  }
}
