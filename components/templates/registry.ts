import type {
  BackgroundEffectId,
  FontPairId,
  ScrollEffectId,
  ThemePalette,
} from "@/types/wedding";

export interface PalettePreset {
  id: string;
  name: string;
  palette: ThemePalette;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: "minimal-sand",
    name: "Cát & Than (Minimal)",
    palette: {
      primary: "#2C2C2C",
      secondary: "#8C7A6B",
      background: "#FAF8F5",
      surface: "#FFFFFF",
      text: "#1F1F1F",
      accent: "#C6A984",
    },
  },
  {
    id: "classic-crimson",
    name: "Đỏ Son & Vàng Kim",
    palette: {
      primary: "#9B1C24",
      secondary: "#C89B3C",
      background: "#FDF6EC",
      surface: "#FFFDF9",
      text: "#3A1C1A",
      accent: "#D4AF37",
    },
  },
  {
    id: "romantic-blush",
    name: "Hồng Phấn & Lá Xô Thơm",
    palette: {
      primary: "#B76E79",
      secondary: "#7D938A",
      background: "#FFF9FA",
      surface: "#FFFFFF",
      text: "#423236",
      accent: "#E5B7BE",
    },
  },
  {
    id: "sage-olive",
    name: "Xanh Ô Liu & Kem",
    palette: {
      primary: "#4A6151",
      secondary: "#9A8F7A",
      background: "#F7F8F4",
      surface: "#FFFFFF",
      text: "#253028",
      accent: "#B8C4B4",
    },
  },
  {
    id: "royal-navy",
    name: "Xanh Navy & Champagne",
    palette: {
      primary: "#1E3250",
      secondary: "#B8955A",
      background: "#F7F8FA",
      surface: "#FFFFFF",
      text: "#182230",
      accent: "#D4B47C",
    },
  },
];

export const FONT_PAIR_OPTIONS: Array<{
  id: FontPairId;
  name: string;
  description: string;
  headingFont: string;
  bodyFont: string;
}> = [
  {
    id: "modern-sans",
    name: "Hiện đại & Tối giản",
    description: "Playfair Display + Be Vietnam Pro",
    headingFont: "var(--font-playfair), Georgia, serif",
    bodyFont: "var(--font-be-vietnam), ui-sans-serif, sans-serif",
  },
  {
    id: "classic-serif",
    name: "Cổ điển Trang trọng",
    description: "Playfair Display đậm nét + Be Vietnam Pro",
    headingFont: "var(--font-playfair), Georgia, serif",
    bodyFont: "var(--font-be-vietnam), ui-sans-serif, sans-serif",
  },
  {
    id: "romantic-script",
    name: "Lãng mạn Viết tay",
    description: "Great Vibes + Be Vietnam Pro",
    headingFont: "var(--font-great-vibes), cursive",
    bodyFont: "var(--font-be-vietnam), ui-sans-serif, sans-serif",
  },
];

export const BACKGROUND_EFFECT_OPTIONS: Array<{
  id: BackgroundEffectId;
  name: string;
}> = [
  { id: "none", name: "Không hiệu ứng" },
  { id: "petals", name: "Cánh hoa rơi" },
  { id: "hearts", name: "Trái tim bay" },
  { id: "sparkles", name: "Ánh kim lấp lánh" },
  { id: "snow", name: "Tuyết nhẹ rơi" },
];

export const SCROLL_EFFECT_OPTIONS: Array<{
  id: ScrollEffectId;
  name: string;
  description: string;
}> = [
  {
    id: "flip-page",
    name: "Lật trang 3D",
    description: "Các mục & ảnh mở ra như lật trang thiệp nổi 3D",
  },
  {
    id: "swirl-in",
    name: "Xoay nhẹ nghệ thuật",
    description: "Ảnh & thẻ xoay nhẹ uyển chuyển rồi trượt vào vị trí",
  },
  {
    id: "bloom-up",
    name: "Nở rộ & Mờ dần",
    description: "Hiệu ứng nổi lên mềm mại kết hợp sắc nét dần",
  },
  {
    id: "none",
    name: "Tắt hiệu ứng cuộn",
    description: "Hiển thị tĩnh toàn bộ ngay lập tức",
  },
];

export type TemplateVariant = "modern-minimal" | "classic-red" | "romantic-floral";

export function resolveTemplateVariant(slug: string): TemplateVariant {
  if (slug === "classic-red") return "classic-red";
  if (slug === "romantic-floral") return "romantic-floral";
  return "modern-minimal";
}
