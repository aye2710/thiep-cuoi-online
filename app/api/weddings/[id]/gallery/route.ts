import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const addGallerySchema = z.object({
  images: z
    .array(
      z.object({
        url: z.string().min(1).max(600),
        thumbnailUrl: z.string().max(600).optional().nullable(),
        caption: z.string().max(300).optional().nullable(),
      })
    )
    .min(1)
    .max(30),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const body = await req.json();
  const parsed = addGallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Danh sách ảnh không hợp lệ." },
      { status: 400 }
    );
  }

  const last = await prisma.galleryImage.findFirst({
    where: { weddingId: id },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  const baseOrder = (last?.order ?? -1) + 1;

  const created = await prisma.$transaction(
    parsed.data.images.map((img, index) =>
      prisma.galleryImage.create({
        data: {
          weddingId: id,
          url: img.url,
          thumbnailUrl: img.thumbnailUrl || null,
          caption: img.caption || null,
          order: baseOrder + index,
        },
      })
    )
  );

  return NextResponse.json({ images: created }, { status: 201 });
}
