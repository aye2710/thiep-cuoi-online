import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { isValidSlug, RESERVED_SLUGS, slugifyVietnamese } from "@/lib/utils";
import { hasFeature } from "@/lib/feature-flags";

const settingsSchema = z.object({
  slug: z.string().trim().min(3).max(64).optional(),
  passwordAction: z.enum(["keep", "set", "remove"]).optional(),
  password: z.string().min(4, "Mật khẩu thiệp tối thiểu 4 ký tự").max(64).optional(),
  ogConfig: z
    .object({
      title: z.string().max(150).default(""),
      description: z.string().max(320).default(""),
      imageUrl: z.string().max(500).default(""),
    })
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu cài đặt không hợp lệ." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};

    if (parsed.data.slug !== undefined) {
      if (!hasFeature(wedding.plan, "custom_slug")) {
        return NextResponse.json(
          { error: "Gói hiện tại chưa hỗ trợ đổi đường dẫn." },
          { status: 403 }
        );
      }

      const normalized = slugifyVietnamese(parsed.data.slug);
      if (!isValidSlug(normalized) || RESERVED_SLUGS.has(normalized)) {
        return NextResponse.json(
          { error: "Đường dẫn (slug) không hợp lệ hoặc bị trùng tên hệ thống." },
          { status: 400 }
        );
      }

      const existing = await prisma.wedding.findUnique({
        where: { slug: normalized },
        select: { id: true },
      });

      if (existing && existing.id !== id) {
        return NextResponse.json(
          { error: "Đường dẫn này đã được sử dụng." },
          { status: 409 }
        );
      }
      updateData.slug = normalized;
    }

    if (parsed.data.passwordAction === "set") {
      if (!hasFeature(wedding.plan, "password_protection")) {
        return NextResponse.json(
          { error: "Gói hiện tại chưa hỗ trợ bảo vệ mật khẩu." },
          { status: 403 }
        );
      }
      if (!parsed.data.password) {
        return NextResponse.json(
          { error: "Vui lòng nhập mật khẩu mới." },
          { status: 400 }
        );
      }
      updateData.passwordHash = await bcrypt.hash(parsed.data.password, 10);
    } else if (parsed.data.passwordAction === "remove") {
      updateData.passwordHash = null;
    }

    if (parsed.data.ogConfig !== undefined) {
      updateData.ogConfig = parsed.data.ogConfig;
    }

    const updated = await prisma.wedding.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        slug: true,
        passwordHash: true,
        ogConfig: true,
      },
    });

    return NextResponse.json({
      slug: updated.slug,
      hasPassword: Boolean(updated.passwordHash),
      ogConfig: updated.ogConfig,
    });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật cài đặt thiệp." },
      { status: 500 }
    );
  }
}
