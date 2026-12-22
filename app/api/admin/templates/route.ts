import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";
import { slugifyVietnamese } from "@/lib/utils";
import { DEFAULT_THEME_BY_SLUG } from "@/types/wedding";

const createTemplateSchema = z.object({
  name: z.string().trim().min(2, "Tên mẫu tối thiểu 2 ký tự").max(80),
  slug: z.string().trim().min(2).max(60),
  description: z.string().max(400).optional().nullable(),
  category: z.string().max(60).optional().nullable(),
  thumbnailUrl: z.string().max(500).optional().nullable(),
  previewUrl: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
  isPremium: z.boolean().optional().default(false),
  order: z.number().int().optional().default(0),
});

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  const rows = await prisma.template.findMany({
    include: { _count: { select: { weddings: true } } },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    templates: rows.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      description: t.description,
      category: t.category,
      thumbnailUrl: t.thumbnailUrl,
      previewUrl: t.previewUrl,
      isActive: t.isActive,
      isPremium: t.isPremium,
      order: t.order,
      usageCount: t._count.weddings,
    })),
  });
}

export async function POST(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const body = await req.json();
  const parsed = createTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu mẫu không hợp lệ." },
      { status: 400 }
    );
  }

  const slug = slugifyVietnamese(parsed.data.slug);
  const existing = await prisma.template.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Slug mẫu giao diện đã tồn tại." },
      { status: 409 }
    );
  }

  const defaultTheme =
    DEFAULT_THEME_BY_SLUG[slug] ?? DEFAULT_THEME_BY_SLUG["modern-minimal"];

  const created = await prisma.template.create({
    data: {
      slug,
      name: parsed.data.name,
      description: parsed.data.description || null,
      category: parsed.data.category || null,
      thumbnailUrl: parsed.data.thumbnailUrl || null,
      previewUrl: parsed.data.previewUrl || null,
      defaultTheme: defaultTheme as unknown as object,
      isActive: parsed.data.isActive,
      isPremium: parsed.data.isPremium,
      order: parsed.data.order,
    },
    include: { _count: { select: { weddings: true } } },
  });

  return NextResponse.json(
    {
      template: {
        id: created.id,
        slug: created.slug,
        name: created.name,
        description: created.description,
        category: created.category,
        thumbnailUrl: created.thumbnailUrl,
        previewUrl: created.previewUrl,
        isActive: created.isActive,
        isPremium: created.isPremium,
        order: created.order,
        usageCount: created._count.weddings,
      },
    },
    { status: 201 }
  );
}
