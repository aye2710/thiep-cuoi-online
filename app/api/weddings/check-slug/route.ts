import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSlug, RESERVED_SLUGS, slugifyVietnamese } from "@/lib/utils";
import { requireApiSession } from "@/lib/auth-helpers";

export async function GET(req: Request) {
  const { error } = await requireApiSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const rawSlug = searchParams.get("slug") ?? "";
  const excludeId = searchParams.get("excludeId") ?? undefined;
  const slug = slugifyVietnamese(rawSlug);

  if (!slug || !isValidSlug(slug)) {
    return NextResponse.json({
      available: false,
      normalizedSlug: slug,
      reason: "Đường dẫn cần từ 3-64 ký tự (chữ thường, số, dấu gạch ngang).",
    });
  }

  if (RESERVED_SLUGS.has(slug)) {
    return NextResponse.json({
      available: false,
      normalizedSlug: slug,
      reason: "Đường dẫn này được hệ thống bảo lưu, vui lòng chọn tên khác.",
    });
  }

  const existing = await prisma.wedding.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (existing && existing.id !== excludeId) {
    return NextResponse.json({
      available: false,
      normalizedSlug: slug,
      reason: "Đường dẫn này đã có người sử dụng.",
    });
  }

  return NextResponse.json({
    available: true,
    normalizedSlug: slug,
  });
}
