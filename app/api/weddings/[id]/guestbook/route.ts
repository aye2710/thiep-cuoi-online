import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "";
  const search = searchParams.get("search")?.trim() || "";

  const where: Record<string, unknown> = { weddingId: id };
  if (status && ["APPROVED", "PENDING", "HIDDEN"].includes(status)) {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { guestName: { contains: search, mode: "insensitive" } },
      { message: { contains: search, mode: "insensitive" } },
    ];
  }

  const entries = await prisma.guestbookEntry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      weddingId: true,
      guestName: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    entries: entries.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
  });
}
