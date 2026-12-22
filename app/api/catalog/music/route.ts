import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const tracks = await prisma.systemMusic.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      artist: true,
      url: true,
      duration: true,
      category: true,
    },
  });

  return NextResponse.json({ tracks });
}
