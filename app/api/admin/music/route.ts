import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const createMusicSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tên bài nhạc").max(120),
  artist: z.string().max(100).optional().nullable(),
  url: z.string().trim().min(1, "Vui lòng cung cấp URL hoặc tải file MP3").max(600),
  duration: z.number().int().min(0).optional().nullable(),
  category: z.string().max(60).optional().nullable(),
  isActive: z.boolean().optional().default(true),
  order: z.number().int().optional().default(0),
});

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const tracks = await prisma.systemMusic.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ tracks });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = createMusicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu nhạc không hợp lệ." },
      { status: 400 }
    );
  }

  const track = await prisma.systemMusic.create({
    data: {
      title: parsed.data.title,
      artist: parsed.data.artist || null,
      url: parsed.data.url,
      duration: parsed.data.duration ?? null,
      category: parsed.data.category || null,
      isActive: parsed.data.isActive,
      order: parsed.data.order,
    },
  });

  return NextResponse.json({ track }, { status: 201 });
}
