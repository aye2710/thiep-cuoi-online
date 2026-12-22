import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const updateTemplateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().max(400).optional().nullable(),
  category: z.string().max(60).optional().nullable(),
  thumbnailUrl: z.string().max(500).optional().nullable(),
  previewUrl: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
  isPremium: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ templateId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { templateId } = await context.params;
  const body = await req.json();
  const parsed = updateTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const updated = await prisma.template.update({
    where: { id: templateId },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description || null }
        : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category || null }
        : {}),
      ...(parsed.data.thumbnailUrl !== undefined
        ? { thumbnailUrl: parsed.data.thumbnailUrl || null }
        : {}),
      ...(parsed.data.previewUrl !== undefined
        ? { previewUrl: parsed.data.previewUrl || null }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.isPremium !== undefined
        ? { isPremium: parsed.data.isPremium }
        : {}),
      ...(parsed.data.order !== undefined ? { order: parsed.data.order } : {}),
    },
    include: { _count: { select: { weddings: true } } },
  });

  return NextResponse.json({
    template: {
      id: updated.id,
      slug: updated.slug,
      name: updated.name,
      description: updated.description,
      category: updated.category,
      thumbnailUrl: updated.thumbnailUrl,
      previewUrl: updated.previewUrl,
      isActive: updated.isActive,
      isPremium: updated.isPremium,
      order: updated.order,
      usageCount: updated._count.weddings,
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ templateId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { templateId } = await context.params;
  const usage = await prisma.wedding.count({ where: { templateId } });
  if (usage > 0) {
    return NextResponse.json(
      {
        error: `Không thể xóa mẫu đang được ${usage} thiệp sử dụng. Hãy tắt hiển thị (isActive = false) thay vì xóa.`,
      },
      { status: 409 }
    );
  }

  await prisma.template.delete({ where: { id: templateId } });
  return NextResponse.json({ success: true });
}
