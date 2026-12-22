import { prisma } from "@/lib/prisma";
import {
  DEFAULT_THEME_BY_SLUG,
  mergeCoupleInfo,
  mergeMusicConfig,
  mergeOgConfig,
  mergeThemeConfig,
  type ScheduleItem,
  type TemplateDTO,
  type WeddingEditorData,
} from "@/types/wedding";

const BUILTIN_TEMPLATES = [
  {
    slug: "modern-minimal",
    name: "Modern Minimal",
    description:
      "Phong cách tối giản hiện đại với bố cục thoáng, đường kẻ tinh tế và typography sang trọng.",
    category: "Hiện đại",
    thumbnailUrl: "/templates/modern-minimal.svg",
    defaultTheme: DEFAULT_THEME_BY_SLUG["modern-minimal"],
    order: 1,
  },
  {
    slug: "classic-red",
    name: "Classic Red Traditional",
    description:
      "Đậm nét truyền thống Việt Nam với sắc đỏ son, họa tiết Song Hỷ và viền vàng kim trang trọng.",
    category: "Truyền thống",
    thumbnailUrl: "/templates/classic-red.svg",
    defaultTheme: DEFAULT_THEME_BY_SLUG["classic-red"],
    order: 2,
  },
  {
    slug: "romantic-floral",
    name: "Romantic Floral",
    description:
      "Ngọt ngào lãng mạn với gam màu pastel dịu nhẹ, khung hoa lá mềm mại và hiệu ứng cánh hoa rơi.",
    category: "Lãng mạn",
    thumbnailUrl: "/templates/romantic-floral.svg",
    defaultTheme: DEFAULT_THEME_BY_SLUG["romantic-floral"],
    order: 3,
  },
];

/**
 * Đảm bảo 3 mẫu thiệp mặc định luôn tồn tại trong DB kể cả khi chưa chạy `db:seed`.
 */
export async function ensureDefaultTemplates(): Promise<TemplateDTO[]> {
  const count = await prisma.template.count();
  if (count === 0) {
    for (const tpl of BUILTIN_TEMPLATES) {
      await prisma.template.upsert({
        where: { slug: tpl.slug },
        update: {},
        create: {
          slug: tpl.slug,
          name: tpl.name,
          description: tpl.description,
          category: tpl.category,
          thumbnailUrl: tpl.thumbnailUrl,
          defaultTheme: tpl.defaultTheme as unknown as object,
          isActive: true,
          isPremium: false,
          order: tpl.order,
        },
      });
    }
  }

  const rows = await prisma.template.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return rows.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    description: t.description,
    thumbnailUrl: t.thumbnailUrl,
    category: t.category,
    defaultTheme: mergeThemeConfig(t.defaultTheme, t.slug),
    isActive: t.isActive,
    isPremium: t.isPremium,
    order: t.order,
  }));
}

export async function getWeddingEditorData(
  weddingId: string
): Promise<WeddingEditorData | null> {
  const wedding = await prisma.wedding.findUnique({
    where: { id: weddingId },
    include: {
      template: true,
      events: { orderBy: [{ order: "asc" }, { eventDate: "asc" }] },
      loveStories: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
      galleryImages: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
      bankAccounts: { orderBy: [{ side: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!wedding) return null;

  return {
    id: wedding.id,
    slug: wedding.slug,
    title: wedding.title,
    status: wedding.status,
    hasPassword: Boolean(wedding.passwordHash),
    plan: wedding.plan,
    templateId: wedding.templateId,
    templateSlug: wedding.template.slug,
    envelopeEnabled: wedding.envelopeEnabled,
    themeConfig: mergeThemeConfig(wedding.themeConfig, wedding.template.slug),
    coupleInfo: mergeCoupleInfo(wedding.coupleInfo),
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
    bankAccounts: wedding.bankAccounts.map((bank) => ({
      id: bank.id,
      weddingId: bank.weddingId,
      side: bank.side,
      bankCode: bank.bankCode,
      bankName: bank.bankName,
      accountNumber: bank.accountNumber,
      accountName: bank.accountName,
      defaultMessage: bank.defaultMessage,
      customQrUrl: bank.customQrUrl,
    })),
  };
}
