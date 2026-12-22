import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])?$/.test(slug);
}

export const RESERVED_SLUGS = new Set([
  "api",
  "admin",
  "dashboard",
  "login",
  "register",
  "auth",
  "pricing",
  "templates",
  "about",
  "contact",
  "privacy",
  "terms",
  "uploads",
  "static",
  "_next",
  "favicon.ico",
]);

const WEEKDAYS_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];

/**
 * Định dạng ngày tiếng Việt ổn định giữa SSR và Client (không lệch múi giờ gây Hydration mismatch).
 */
export function formatDateVi(dateStr: string | Date): string {
  if (typeof dateStr === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      const utc = new Date(Date.UTC(y, mo - 1, d));
      const weekday = WEEKDAYS_VI[utc.getUTCDay()];
      return `${weekday}, ${String(d).padStart(2, "0")}/${String(mo).padStart(2, "0")}/${y}`;
    }
  }
  const dateObj = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  if (Number.isNaN(dateObj.getTime())) return "";
  const weekday = WEEKDAYS_VI[dateObj.getUTCDay()];
  const dd = String(dateObj.getUTCDate()).padStart(2, "0");
  const mm = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = dateObj.getUTCFullYear();
  return `${weekday}, ${dd}/${mm}/${yyyy}`;
}

/**
 * Định dạng ngày giờ theo UTC+7 (Việt Nam) cố định cho SSR & Client.
 */
export function formatDateTimeVn(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const vnMs = date.getTime() + 7 * 60 * 60 * 1000;
  const vn = new Date(vnMs);
  const dd = String(vn.getUTCDate()).padStart(2, "0");
  const mm = String(vn.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = vn.getUTCFullYear();
  const hh = String(vn.getUTCHours()).padStart(2, "0");
  const min = String(vn.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${min} · ${dd}/${mm}/${yyyy}`;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}
