import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const updateWishSchema = z.object({
  content: z.string().trim().min(3).max(400).optional(),
  category: z.string().max(60).optional().nullable(),
  isActive: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ wishId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { wishId } = await context.params;
  const body = await req.json();
  const parsed = updateWishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const wish = await prisma.systemWish.update({
    where: { id: wishId },
    data: {
      ...(parsed.data.content !== undefined
        ? { content: parsed.data.content }
        : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category || null }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.order !== undefined ? { order: parsed.data.order } : {}),
    },
  });

  return NextResponse.json({ wish });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ wishId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { wishId } = await context.params;
  await prisma.systemWish.delete({ where: { id: wishId } });
  return NextResponse.json({ success: true });
}
