import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { deleteFileByUrl } from "@/lib/storage";

const updateImageSchema = z.object({
  caption: z.string().max(300).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; imageId: string }> }
) {
  const { id, imageId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.galleryImage.findFirst({
    where: { id: imageId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy ảnh." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateImageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const image = await prisma.galleryImage.update({
    where: { id: imageId },
    data: { caption: parsed.data.caption || null },
  });

  return NextResponse.json({ image });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; imageId: string }> }
) {
  const { id, imageId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.galleryImage.findFirst({
    where: { id: imageId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy ảnh." }, { status: 404 });
  }

  await prisma.galleryImage.delete({ where: { id: imageId } });
  await Promise.all([
    deleteFileByUrl(existing.url),
    deleteFileByUrl(existing.thumbnailUrl),
  ]);

  return NextResponse.json({ success: true });
}
