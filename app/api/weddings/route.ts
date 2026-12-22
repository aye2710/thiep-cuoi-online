import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth-helpers";
import { ensureDefaultTemplates } from "@/lib/wedding-serializer";
import { isValidSlug, RESERVED_SLUGS, slugifyVietnamese } from "@/lib/utils";
import {
  DEFAULT_COUPLE_INFO,
  DEFAULT_MUSIC_CONFIG,
  DEFAULT_OG_CONFIG,
} from "@/types/wedding";

const createWeddingSchema = z.object({
  title: z.string().trim().min(2, "Tiêu đề tối thiểu 2 ký tự").max(120),
  slug: z.string().trim().min(3, "Slug tối thiểu 3 ký tự").max(64),
  groomName: z.string().trim().max(80).optional(),
  brideName: z.string().trim().max(80).optional(),
  templateId: z.string().optional(),
});

export async function GET() {
  const { error, session } = await requireApiSession();
  if (error || !session) return error!;

  const weddings = await prisma.wedding.findMany({
    where: { userId: session.user.id },
    include: {
      template: {
        select: { id: true, name: true, slug: true },
      },
      _count: {
        select: {
          events: true,
          guests: true,
          guestbookEntries: true,
          galleryImages: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ weddings });
}

export async function POST(req: Request) {
  const { error, session } = await requireApiSession();
  if (error || !session) return error!;

  try {
    const body = await req.json();
    const parsed = createWeddingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const normalizedSlug = slugifyVietnamese(parsed.data.slug);
    if (!isValidSlug(normalizedSlug) || RESERVED_SLUGS.has(normalizedSlug)) {
      return NextResponse.json(
        { error: "Đường dẫn (slug) không hợp lệ hoặc đã được hệ thống bảo lưu." },
        { status: 400 }
      );
    }

    const existing = await prisma.wedding.findUnique({
      where: { slug: normalizedSlug },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Đường dẫn (slug) này đã tồn tại. Vui lòng chọn tên khác." },
        { status: 409 }
      );
    }

    const templates = await ensureDefaultTemplates();
    const chosenTemplate =
      (parsed.data.templateId
        ? templates.find((t) => t.id === parsed.data.templateId)
        : templates[0]) ?? templates[0];

    if (!chosenTemplate) {
      return NextResponse.json(
        { error: "Chưa có mẫu thiệp nào khả dụng." },
        { status: 500 }
      );
    }

    const groomFull = parsed.data.groomName?.trim() || "";
    const brideFull = parsed.data.brideName?.trim() || "";
    const groomShort = groomFull
      ? groomFull.split(/\s+/).slice(-2).join(" ")
      : "";
    const brideShort = brideFull
      ? brideFull.split(/\s+/).slice(-2).join(" ")
      : "";

    const coupleInfo = {
      ...DEFAULT_COUPLE_INFO,
      groomName: groomFull,
      groomShortName: groomShort,
      brideName: brideFull,
      brideShortName: brideShort,
    };

    const pairLabel =
      groomShort && brideShort ? `${groomShort} & ${brideShort}` : "chúng mình";

    const ogConfig = {
      ...DEFAULT_OG_CONFIG,
      title: parsed.data.title,
      description: `Trân trọng kính mời bạn đến chung vui trong lễ cưới của ${pairLabel}.`,
    };

    const wedding = await prisma.wedding.create({
      data: {
        userId: session.user.id,
        slug: normalizedSlug,
        title: parsed.data.title,
        status: "DRAFT",
        plan: "FREE_ALL_ACCESS",
        templateId: chosenTemplate.id,
        themeConfig: chosenTemplate.defaultTheme as unknown as object,
        coupleInfo: coupleInfo as unknown as object,
        musicConfig: DEFAULT_MUSIC_CONFIG as unknown as object,
        ogConfig: ogConfig as unknown as object,
        envelopeEnabled: true,
      },
      include: {
        template: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            events: true,
            guests: true,
            guestbookEntries: true,
            galleryImages: true,
          },
        },
      },
    });

    return NextResponse.json({ wedding }, { status: 201 });
  } catch (err) {
    console.error("Create wedding error:", err);
    return NextResponse.json(
      { error: "Không thể tạo thiệp cưới mới." },
      { status: 500 }
    );
  }
}
