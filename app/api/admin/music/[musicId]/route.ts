import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const updateMusicSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  artist: z.string().max(100).optional().nullable(),
  url: z.string().trim().min(1).max(600).optional(),
  category: z.string().max(60).optional().nullable(),
  isActive: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ musicId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { musicId } = await context.params;
  const body = await req.json();
  const parsed = updateMusicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const track = await prisma.systemMusic.update({
    where: { id: musicId },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.artist !== undefined
        ? { artist: parsed.data.artist || null }
        : {}),
      ...(parsed.data.url !== undefined ? { url: parsed.data.url } : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category || null }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.order !== undefined ? { order: parsed.data.order } : {}),
    },
  });

  return NextResponse.json({ track });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ musicId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { musicId } = await context.params;
  await prisma.systemMusic.delete({ where: { id: musicId } });
  return NextResponse.json({ success: true });
}
