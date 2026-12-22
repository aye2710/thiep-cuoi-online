export type WeddingPlan = "FREE_ALL_ACCESS" | "FREE" | "PRO" | "VIP" | string;

export type FeatureKey =
  | "custom_slug"
  | "password_protection"
  | "premium_templates"
  | "custom_music_upload"
  | "multi_event"
  | "unlimited_gallery"
  | "guest_groups_visibility"
  | "excel_import_export"
  | "custom_og_metadata"
  | "remove_watermark"
  | "envelope_cover"
  | "background_effects"
  | "vietqr_giftbox"
  | "guestbook_moderation";

export interface PlanLimits {
  maxWeddings: number;
  maxGalleryImages: number;
  maxGuests: number;
  maxEvents: number;
  maxAudioSizeMb: number;
}

const DEFAULT_ALL_ACCESS_LIMITS: PlanLimits = {
  maxWeddings: 100,
  maxGalleryImages: 100,
  maxGuests: 5000,
  maxEvents: 20,
  maxAudioSizeMb: 15,
};

/**
 * Kiểm tra quyền sử dụng tính năng dựa trên `wedding.plan`.
 * Hiện tại giai đoạn mở toàn bộ tính năng miễn phí ("FREE_ALL_ACCESS"),
 * luôn trả về `true` cho mọi tính năng, nhưng giữ sẵn cấu trúc để mở rộng gói PRO/VIP
 * mà không cần sửa lại nghiệp vụ ở UI hay API.
 */
export function hasFeature(
  plan: WeddingPlan | null | undefined,
  _feature: FeatureKey
): boolean {
  const normalizedPlan = (plan ?? "FREE_ALL_ACCESS").toUpperCase();

  if (normalizedPlan === "FREE_ALL_ACCESS" || normalizedPlan === "VIP") {
    return true;
  }

  // Hiện tại mở 100% tính năng miễn phí cho toàn bộ hệ thống.
  // Khi triển khai thanh toán, chỉ cần cấu hình bảng quyền theo `normalizedPlan` tại đây.
  return true;
}

/**
 * Lấy giới hạn tài nguyên theo gói của thiệp.
 */
export function getPlanLimits(
  plan: WeddingPlan | null | undefined
): PlanLimits {
  const normalizedPlan = (plan ?? "FREE_ALL_ACCESS").toUpperCase();

  if (normalizedPlan === "FREE_ALL_ACCESS" || normalizedPlan === "VIP") {
    return DEFAULT_ALL_ACCESS_LIMITS;
  }

  return DEFAULT_ALL_ACCESS_LIMITS;
}

/**
 * Helper trả về toàn bộ map feature flags cho 1 thiệp (tiện truyền xuống Client Component).
 */
export function getFeatureFlags(
  plan: WeddingPlan | null | undefined
): Record<FeatureKey, boolean> {
  const keys: FeatureKey[] = [
    "custom_slug",
    "password_protection",
    "premium_templates",
    "custom_music_upload",
    "multi_event",
    "unlimited_gallery",
    "guest_groups_visibility",
    "excel_import_export",
    "custom_og_metadata",
    "remove_watermark",
    "envelope_cover",
    "background_effects",
    "vietqr_giftbox",
    "guestbook_moderation",
  ];

  return keys.reduce(
    (acc, key) => {
      acc[key] = hasFeature(plan, key);
      return acc;
    },
    {} as Record<FeatureKey, boolean>
  );
}
