import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { isWeddingUnlocked } from "@/lib/public-security";
import {
  mergeCoupleInfo,
  mergeMusicConfig,
  mergeOgConfig,
  mergeThemeConfig,
  type PublicGuestContext,
  type ScheduleItem,
  type WeddingRenderData,
} from "@/types/wedding";
import { PasswordGate } from "@/components/public/PasswordGate";
import { PublicWeddingClient } from "@/components/public/PublicWeddingClient";

export const dynamic = "force-dynamic";

function resolveAbsoluteUrl(urlOrPath: string | null | undefined): string | undefined {
  if (!urlOrPath?.trim()) return undefined;
  const trimmed = urlOrPath.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
  return `${base}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string | string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const guestCode =
    typeof sp.g === "string" ? sp.g.trim() : Array.isArray(sp.g) ? sp.g[0]?.trim() : undefined;

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      isSuspended: true,
      coupleInfo: true,
      ogConfig: true,
    },
  });

  if (!wedding || wedding.status === "DRAFT" || wedding.isSuspended) {
    return {
      title: "Thiệp Cưới Online",
      robots: { index: false, follow: false },
    };
  }

  const couple = mergeCoupleInfo(wedding.coupleInfo);
  const og = mergeOgConfig(wedding.ogConfig);
  const brideShort = couple.brideShortName || "Cô Dâu";
  const groomShort = couple.groomShortName || "Chú Rể";

  let guest: { salutation: string; name: string } | null = null;
  if (guestCode) {
    guest = await prisma.guest.findFirst({
      where: {
        weddingId: wedding.id,
        uniqueCode: { equals: guestCode, mode: "insensitive" },
      },
      select: { salutation: true, name: true },
    });
  }

  const title = guest
    ? `Thiệp mời cưới gửi ${guest.salutation} ${guest.name} - ${brideShort} & ${groomShort}`
    : og.title.trim() || `Thiệp cưới ${brideShort} & ${groomShort}`;

  const description =
    og.description.trim() ||
    `Trân trọng kính mời bạn đến chung vui trong ngày trọng đại của ${brideShort} & ${groomShort}.`;

  const ogImage = resolveAbsoluteUrl(og.imageUrl || couple.heroImage);
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
  const pageUrl = guestCode
    ? `${baseUrl}/${wedding.slug}?g=${encodeURIComponent(guestCode)}`
    : `${baseUrl}/${wedding.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: "website",
      locale: "vi_VN",
      siteName: "Thiệp Cưới Online",
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                width: 1200,
                height: 630,
                alt: title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function PublicWeddingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string | string[] }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const guestCode =
    typeof sp.g === "string" ? sp.g.trim() : Array.isArray(sp.g) ? sp.g[0]?.trim() : undefined;

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    include: {
      template: true,
      events: { orderBy: [{ order: "asc" }, { eventDate: "asc" }] },
      loveStories: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
      galleryImages: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
      bankAccounts: { orderBy: [{ side: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!wedding) {
    notFound();
  }

  const session = await auth();
  const isOwnerOrAdmin = Boolean(
    session?.user?.id &&
      (session.user.id === wedding.userId || session.user.role === "ADMIN")
  );

  // 1. Nếu bị quản trị viên khóa/ẩn vi phạm -> chặn hiển thị với người dùng (trừ ADMIN xem kiểm tra)
  if (wedding.isSuspended && session?.user?.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6 text-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="text-lg font-bold text-zinc-900">
            Thiệp cưới tạm thời không khả dụng
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Nội dung này hiện đã bị tạm khóa bởi quản trị viên hệ thống.
            {isOwnerOrAdmin && wedding.suspendedReason
              ? ` Lý do: ${wedding.suspendedReason}`
              : ""}
          </p>
        </div>
      </div>
    );
  }

  // 2. Nếu DRAFT -> chỉ chủ thiệp (hoặc ADMIN) được xem
  if (wedding.status === "DRAFT" && !isOwnerOrAdmin) {
    notFound();
  }

  const coupleInfo = mergeCoupleInfo(wedding.coupleInfo);
  const themeConfig = mergeThemeConfig(wedding.themeConfig, wedding.template.slug);

  // 2. Nếu có passwordHash -> kiểm tra session cookie mở khóa (chủ thiệp luôn vào thẳng)
  if (wedding.passwordHash && !isOwnerOrAdmin) {
    const unlocked = await isWeddingUnlocked(wedding.id, wedding.passwordHash);
    if (!unlocked) {
      return (
        <PasswordGate
          slug={wedding.slug}
          coupleLabel={`${coupleInfo.groomShortName || "Chú Rể"} & ${
            coupleInfo.brideShortName || "Cô Dâu"
          }`}
          primaryColor={themeConfig.palette.primary}
          backgroundColor={themeConfig.palette.background}
          accentColor={themeConfig.palette.accent}
        />
      );
    }
  }

  // 3. Tra cứu khách mời nếu có ?g=uniqueCode + lấy trang đầu sổ lưu bút APPROVED + câu chúc mẫu
  const [guestRecord, guestbookEntries, guestbookTotal, systemWishes] =
    await Promise.all([
      guestCode
        ? prisma.guest.findFirst({
            where: {
              weddingId: wedding.id,
              uniqueCode: { equals: guestCode, mode: "insensitive" },
            },
            include: {
              group: {
                select: {
                  id: true,
                  name: true,
                  visibleEventIds: true,
                  visibleBankSides: true,
                },
              },
            },
          })
        : Promise.resolve(null),
      prisma.guestbookEntry.findMany({
        where: { weddingId: wedding.id, status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          guestName: true,
          message: true,
          createdAt: true,
        },
      }),
      prisma.guestbookEntry.count({
        where: { weddingId: wedding.id, status: "APPROVED" },
      }),
      prisma.systemWish.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: { content: true },
        take: 12,
      }),
    ]);

  // Ghi nhận lượt xem thiệp khi khách thật truy cập trang công khai
  if (wedding.status !== "DRAFT" && !isOwnerOrAdmin) {
    await prisma.wedding
      .update({
        where: { id: wedding.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => undefined);
  }

  const guestContext: PublicGuestContext | null = guestRecord
    ? {
        uniqueCode: guestRecord.uniqueCode,
        salutation: guestRecord.salutation,
        name: guestRecord.name,
        companion: guestRecord.companion,
        rsvpStatus: guestRecord.rsvpStatus,
        attendingCount: guestRecord.attendingCount,
        attendingEventIds: guestRecord.attendingEventIds,
        note: guestRecord.note,
      }
    : null;

  // Visibility Rules theo GuestGroup (nếu vào link chung hoặc khách chưa phân nhóm => hiện tất cả)
  const visibleEventIds = guestRecord?.group
    ? guestRecord.group.visibleEventIds
    : undefined;

  const visibleBankSides = guestRecord?.group
    ? guestRecord.group.visibleBankSides.filter(
        (s): s is "GROOM" | "BRIDE" => s === "GROOM" || s === "BRIDE"
      )
    : undefined;

  const renderData: WeddingRenderData = {
    id: wedding.id,
    slug: wedding.slug,
    title: wedding.title,
    status: wedding.status,
    templateSlug: wedding.template.slug,
    envelopeEnabled: wedding.envelopeEnabled,
    guestbookModeration: wedding.guestbookModeration,
    themeConfig,
    coupleInfo,
    musicConfig: mergeMusicConfig(wedding.musicConfig),
    ogConfig: mergeOgConfig(wedding.ogConfig),
    events: wedding.events.map((ev) => ({
      id: ev.id,
      weddingId: ev.weddingId,
      title: ev.title,
      eventDate: ev.eventDate.toISOString().slice(0, 10),
      lunarDate: ev.lunarDate,
      startTime: ev.startTime,
      endTime: ev.endTime,
      venueName: ev.venueName,
      address: ev.address,
      mapUrl: ev.mapUrl,
      schedule: Array.isArray(ev.schedule)
        ? (ev.schedule as unknown as ScheduleItem[])
        : [],
      dresscode: ev.dresscode,
      order: ev.order,
    })),
    loveStories: wedding.loveStories.map((st) => ({
      id: st.id,
      weddingId: st.weddingId,
      dateLabel: st.dateLabel,
      title: st.title,
      description: st.description,
      imageUrl: st.imageUrl,
      order: st.order,
    })),
    galleryImages: wedding.galleryImages.map((img) => ({
      id: img.id,
      weddingId: img.weddingId,
      url: img.url,
      thumbnailUrl: img.thumbnailUrl,
      caption: img.caption,
      order: img.order,
    })),
    bankAccounts: wedding.bankAccounts.map((b) => ({
      id: b.id,
      weddingId: b.weddingId,
      side: b.side,
      bankCode: b.bankCode,
      bankName: b.bankName,
      accountNumber: b.accountNumber,
      accountName: b.accountName,
      defaultMessage: b.defaultMessage,
      customQrUrl: b.customQrUrl,
    })),
    guestContext,
    visibleEventIds,
    visibleBankSides,
    initialGuestbook: {
      entries: guestbookEntries.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
      })),
      total: guestbookTotal,
      hasMore: guestbookTotal > guestbookEntries.length,
    },
    wishSuggestions: systemWishes.map((w) => w.content),
  };

  const shouldTrackOpen = Boolean(
    wedding.status !== "DRAFT" &&
      guestRecord &&
      (!guestRecord.openedAt ||
        guestRecord.status === "NOT_SENT" ||
        guestRecord.status === "SENT")
  );

  return (
    <PublicWeddingClient
      data={renderData}
      isDraftOwnerPreview={wedding.status === "DRAFT"}
      shouldTrackOpen={shouldTrackOpen}
    />
  );
}
