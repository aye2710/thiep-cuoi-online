import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const updateUserSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const { error, session } = await requireAdminSession();
  if (error || !session) return error!;

  const { userId } = await context.params;
  const body = await req.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Vai trò không hợp lệ." }, { status: 400 });
  }

  if (userId === session.user.id && parsed.data.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Không thể tự hạ quyền ADMIN của chính mình." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role: parsed.data.role },
    include: { _count: { select: { weddings: true } } },
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      createdAt: updated.createdAt.toISOString(),
      weddingCount: updated._count.weddings,
    },
  });
}
