import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const moderateWeddingSchema = z.object({
  isSuspended: z.boolean().optional(),
  suspendedReason: z.string().max(300).optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ weddingId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { weddingId } = await context.params;
  const existing = await prisma.wedding.findUnique({
    where: { id: weddingId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy thiệp cưới." },
      { status: 404 }
    );
  }

  const body = await req.json();
  const parsed = moderateWeddingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.isSuspended !== undefined) {
    data.isSuspended = parsed.data.isSuspended;
    if (parsed.data.isSuspended) {
      data.suspendedReason =
        parsed.data.suspendedReason?.trim() || "Nội dung vi phạm chính sách sử dụng";
    } else {
      data.suspendedReason = null;
    }
  }
  if (parsed.data.status !== undefined) {
    data.status = parsed.data.status;
  }

  const updated = await prisma.wedding.update({
    where: { id: weddingId },
    data,
    include: {
      user: { select: { id: true, name: true, email: true } },
      template: { select: { name: true } },
      _count: { select: { guests: true } },
    },
  });

  return NextResponse.json({
    wedding: {
      id: updated.id,
      title: updated.title,
      slug: updated.slug,
      status: updated.status,
      isSuspended: updated.isSuspended,
      suspendedReason: updated.suspendedReason,
      viewCount: updated.viewCount,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      owner: updated.user,
      templateName: updated.template.name,
      guestCount: updated._count.guests,
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ weddingId: string }> }
) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { weddingId } = await context.params;
  await prisma.wedding.delete({ where: { id: weddingId } });
  return NextResponse.json({ success: true });
}
