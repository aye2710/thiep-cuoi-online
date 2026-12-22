import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const body = await req.json();
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Danh sách thứ tự không hợp lệ." }, { status: 400 });
  }

  await prisma.$transaction(
    parsed.data.orderedIds.map((storyId, index) =>
      prisma.loveStory.updateMany({
        where: { id: storyId, weddingId: id },
        data: { order: index },
      })
    )
  );

  return NextResponse.json({ success: true });
}
