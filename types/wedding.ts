export type SectionKey =
  | "hero"
  | "couple"
  | "loveStory"
  | "events"
  | "gallery"
  | "giftBox"
  | "rsvp"
  | "guestbook";

export interface SectionConfig {
  id: SectionKey;
  enabled: boolean;
  label: string;
}

export type FontPairId = "classic-serif" | "modern-sans" | "romantic-script";
export type BackgroundEffectId = "none" | "petals" | "hearts" | "sparkles" | "snow";
export type ScrollEffectId = "flip-page" | "swirl-in" | "bloom-up" | "none";
export type TemplateSlug = "modern-minimal" | "classic-red" | "romantic-floral" | string;

export interface ThemePalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  accent: string;
}

export interface WeddingThemeConfig {
  palette: ThemePalette;
  fontPair: FontPairId;
  backgroundEffect: BackgroundEffectId;
  scrollEffect: ScrollEffectId;
  sections: SectionConfig[];
}

export interface CoupleInfo {
  groomName: string;
  groomShortName: string;
  groomRank: string; // VD: "Trưởng nam", "Thứ nam", "Út nam"
  groomBio: string;
  groomAvatar: string;
  groomFather: string;
  groomMother: string;
  groomAddress: string;

  brideName: string;
  brideShortName: string;
  brideRank: string; // VD: "Trưởng nữ", "Thứ nữ", "Út nữ"
  brideBio: string;
  brideAvatar: string;
  brideFather: string;
  brideMother: string;
  brideAddress: string;

  heroImage: string;
  weddingDate: string; // YYYY-MM-DD
  weddingQuote: string;
  invitationTitle: string;
}

export interface MusicConfig {
  enabled: boolean;
  source: "system" | "custom";
  systemMusicId?: string | null;
  url: string;
  title: string;
  autoplay: boolean;
  loop: boolean;
}

export interface OgConfig {
  title: string;
  description: string;
  imageUrl: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  description?: string;
}

export interface WeddingEventDTO {
  id: string;
  weddingId: string;
  title: string;
  eventDate: string; // YYYY-MM-DD
  lunarDate: string | null;
  startTime: string | null;
  endTime: string | null;
  venueName: string;
  address: string;
  mapUrl: string | null;
  schedule: ScheduleItem[];
  dresscode: string | null;
  order: number;
}

export interface LoveStoryDTO {
  id: string;
  weddingId: string;
  dateLabel: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  order: number;
}

export interface GalleryImageDTO {
  id: string;
  weddingId: string;
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  order: number;
}

export interface BankAccountDTO {
  id: string;
  weddingId: string;
  side: "GROOM" | "BRIDE";
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  defaultMessage: string | null;
  customQrUrl: string | null;
}

export interface TemplateDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  category: string | null;
  defaultTheme: WeddingThemeConfig;
  isActive: boolean;
  isPremium: boolean;
  order: number;
}

export interface SystemMusicDTO {
  id: string;
  title: string;
  artist: string | null;
  url: string;
  duration: number | null;
  category: string | null;
}

export interface WeddingEditorData {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  hasPassword: boolean;
  plan: string;
  templateId: string;
  templateSlug: TemplateSlug;
  envelopeEnabled: boolean;
  themeConfig: WeddingThemeConfig;
  coupleInfo: CoupleInfo;
  musicConfig: MusicConfig;
  ogConfig: OgConfig;
  events: WeddingEventDTO[];
  loveStories: LoveStoryDTO[];
  galleryImages: GalleryImageDTO[];
  bankAccounts: BankAccountDTO[];
}

export interface PublicGuestContext {
  uniqueCode: string;
  salutation: string;
  name: string;
  companion?: string | null;
  rsvpStatus: "PENDING" | "ATTENDING" | "DECLINED" | "MAYBE";
  attendingCount: number;
  attendingEventIds: string[];
  note?: string | null;
}

export interface PublicGuestbookEntry {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
}

export interface WeddingRenderData {
  id: string;
  slug: string;
  title: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  templateSlug: TemplateSlug;
  envelopeEnabled: boolean;
  guestbookModeration?: boolean;
  themeConfig: WeddingThemeConfig;
  coupleInfo: CoupleInfo;
  musicConfig: MusicConfig;
  ogConfig: OgConfig;
  events: WeddingEventDTO[];
  loveStories: LoveStoryDTO[];
  galleryImages: GalleryImageDTO[];
  bankAccounts: BankAccountDTO[];
  previewGuest?: {
    salutation: string;
    name: string;
    companion?: string | null;
  };
  guestContext?: PublicGuestContext | null;
  initialGuestbook?: {
    entries: PublicGuestbookEntry[];
    total: number;
    hasMore: boolean;
  };
  wishSuggestions?: string[];
  visibleEventIds?: string[];
  visibleBankSides?: ("GROOM" | "BRIDE")[];
}

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: "hero", enabled: true, label: "Ảnh bìa & Đếm ngược" },
  { id: "couple", enabled: true, label: "Cặp đôi & Gia đình" },
  { id: "loveStory", enabled: true, label: "Câu chuyện tình yêu" },
  { id: "events", enabled: true, label: "Lịch trình & Sự kiện" },
  { id: "gallery", enabled: true, label: "Album ảnh cưới" },
  { id: "giftBox", enabled: true, label: "Hộp mừng cưới (VietQR)" },
  { id: "rsvp", enabled: true, label: "Xác nhận tham dự (RSVP)" },
  { id: "guestbook", enabled: true, label: "Sổ lưu bút chúc phúc" },
];

export const DEFAULT_COUPLE_INFO: CoupleInfo = {
  groomName: "",
  groomShortName: "",
  groomRank: "",
  groomBio: "",
  groomAvatar: "",
  groomFather: "",
  groomMother: "",
  groomAddress: "",

  brideName: "",
  brideShortName: "",
  brideRank: "",
  brideBio: "",
  brideAvatar: "",
  brideFather: "",
  brideMother: "",
  brideAddress: "",

  heroImage: "",
  weddingDate: "",
  weddingQuote: "",
  invitationTitle: "Trân Trọng Kính Mời",
};

export const DEFAULT_MUSIC_CONFIG: MusicConfig = {
  enabled: false,
  source: "system",
  systemMusicId: null,
  url: "",
  title: "",
  autoplay: true,
  loop: true,
};

export const DEFAULT_OG_CONFIG: OgConfig = {
  title: "",
  description: "Trân trọng kính mời bạn đến chung vui trong ngày trọng đại của chúng mình.",
  imageUrl: "",
};

export const DEFAULT_THEME_BY_SLUG: Record<string, WeddingThemeConfig> = {
  "modern-minimal": {
    palette: {
      primary: "#2C2C2C",
      secondary: "#8C7A6B",
      background: "#FAF8F5",
      surface: "#FFFFFF",
      text: "#1F1F1F",
      accent: "#C6A984",
    },
    fontPair: "modern-sans",
    backgroundEffect: "sparkles",
    scrollEffect: "flip-page",
    sections: DEFAULT_SECTIONS,
  },
  "classic-red": {
    palette: {
      primary: "#9B1C24",
      secondary: "#C89B3C",
      background: "#FDF6EC",
      surface: "#FFFDF9",
      text: "#3A1C1A",
      accent: "#D4AF37",
    },
    fontPair: "classic-serif",
    backgroundEffect: "sparkles",
    scrollEffect: "flip-page",
    sections: DEFAULT_SECTIONS,
  },
  "romantic-floral": {
    palette: {
      primary: "#B76E79",
      secondary: "#7D938A",
      background: "#FFF9FA",
      surface: "#FFFFFF",
      text: "#423236",
      accent: "#E5B7BE",
    },
    fontPair: "romantic-script",
    backgroundEffect: "petals",
    scrollEffect: "swirl-in",
    sections: DEFAULT_SECTIONS,
  },
};

export function mergeThemeConfig(
  raw: unknown,
  templateSlug = "modern-minimal"
): WeddingThemeConfig {
  const fallback =
    DEFAULT_THEME_BY_SLUG[templateSlug] ?? DEFAULT_THEME_BY_SLUG["modern-minimal"];
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Partial<WeddingThemeConfig>;

  const rawSections = Array.isArray(obj.sections) ? obj.sections : [];
  const validSectionMap = new Map<SectionKey, SectionConfig>();
  for (const s of rawSections) {
    if (s && typeof s === "object" && "id" in s) {
      validSectionMap.set(s.id as SectionKey, {
        id: s.id as SectionKey,
        enabled: typeof s.enabled === "boolean" ? s.enabled : true,
        label:
          typeof s.label === "string" && s.label
            ? s.label
            : DEFAULT_SECTIONS.find((d) => d.id === s.id)?.label ?? String(s.id),
      });
    }
  }
  const mergedSections: SectionConfig[] = [
    ...Array.from(validSectionMap.values()),
    ...DEFAULT_SECTIONS.filter((d) => !validSectionMap.has(d.id)),
  ];

  return {
    palette: {
      ...fallback.palette,
      ...(obj.palette && typeof obj.palette === "object" ? obj.palette : {}),
    },
    fontPair: obj.fontPair ?? fallback.fontPair,
    backgroundEffect: obj.backgroundEffect ?? fallback.backgroundEffect,
    scrollEffect: obj.scrollEffect ?? fallback.scrollEffect,
    sections: mergedSections,
  };
}

export function mergeCoupleInfo(raw: unknown): CoupleInfo {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_COUPLE_INFO };
  return {
    ...DEFAULT_COUPLE_INFO,
    ...(raw as Partial<CoupleInfo>),
  };
}

export function mergeMusicConfig(raw: unknown): MusicConfig {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_MUSIC_CONFIG };
  return {
    ...DEFAULT_MUSIC_CONFIG,
    ...(raw as Partial<MusicConfig>),
  };
}

export function mergeOgConfig(raw: unknown): OgConfig {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_OG_CONFIG };
  return {
    ...DEFAULT_OG_CONFIG,
    ...(raw as Partial<OgConfig>),
  };
}
