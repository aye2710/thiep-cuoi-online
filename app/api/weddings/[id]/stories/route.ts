import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const createStorySchema = z.object({
  dateLabel: z.string().trim().min(1, "Vui lòng nhập mốc thời gian").max(80),
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề").max(160),
  description: z.string().max(2000).optional().nullable(),
  imageUrl: z.string().max(500).optional().nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const body = await req.json();
  const parsed = createStorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const last = await prisma.loveStory.findFirst({
    where: { weddingId: id },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  const story = await prisma.loveStory.create({
    data: {
      weddingId: id,
      dateLabel: parsed.data.dateLabel,
      title: parsed.data.title,
      description: parsed.data.description || null,
      imageUrl: parsed.data.imageUrl || null,
      order: (last?.order ?? -1) + 1,
    },
  });

  return NextResponse.json({ story }, { status: 201 });
}
