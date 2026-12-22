import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";

const createWishSchema = z.object({
  content: z.string().trim().min(3, "Nội dung câu chúc tối thiểu 3 ký tự").max(400),
  category: z.string().max(60).optional().nullable(),
  isActive: z.boolean().optional().default(true),
  order: z.number().int().optional().default(0),
});

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const wishes = await prisma.systemWish.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ wishes });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = createWishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const wish = await prisma.systemWish.create({
    data: {
      content: parsed.data.content,
      category: parsed.data.category || null,
      isActive: parsed.data.isActive,
      order: parsed.data.order,
    },
  });

  return NextResponse.json({ wish }, { status: 201 });
}
