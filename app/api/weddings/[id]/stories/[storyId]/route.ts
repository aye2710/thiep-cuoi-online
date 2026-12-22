import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const updateStorySchema = z.object({
  dateLabel: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().max(2000).optional().nullable(),
  imageUrl: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; storyId: string }> }
) {
  const { id, storyId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.loveStory.findFirst({
    where: { id: storyId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy mốc thời gian." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateStorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const story = await prisma.loveStory.update({
    where: { id: storyId },
    data: {
      ...(parsed.data.dateLabel !== undefined ? { dateLabel: parsed.data.dateLabel } : {}),
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description || null }
        : {}),
      ...(parsed.data.imageUrl !== undefined
        ? { imageUrl: parsed.data.imageUrl || null }
        : {}),
    },
  });

  return NextResponse.json({ story });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; storyId: string }> }
) {
  const { id, storyId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const deleted = await prisma.loveStory.deleteMany({
    where: { id: storyId, weddingId: id },
  });

  if (deleted.count === 0) {
    return NextResponse.json({ error: "Không tìm thấy mốc thời gian." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
