import { Solar } from "lunar-javascript";

const CAN_VI = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];

const CHI_VI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];

const MONTH_NAME_VI: Record<number, string> = {
  1: "Giêng",
  2: "Hai",
  3: "Ba",
  4: "Tư",
  5: "Năm",
  6: "Sáu",
  7: "Bảy",
  8: "Tám",
  9: "Chín",
  10: "Mười",
  11: "Một",
  12: "Chạp",
};

function getCanChiYearVi(lunarYear: number): string {
  const canIndex = (((lunarYear - 4) % 10) + 10) % 10;
  const chiIndex = (((lunarYear - 4) % 12) + 12) % 12;
  return `${CAN_VI[canIndex]} ${CHI_VI[chiIndex]}`;
}

/**
 * Quy đổi ngày dương lịch (YYYY-MM-DD hoặc Date) sang chuỗi ngày âm lịch tiếng Việt.
 * Ví dụ: "Ngày 15 tháng Mười năm Bính Ngọ"
 */
export function solarToLunarVi(dateInput: string | Date): string {
  try {
    let year: number;
    let month: number;
    let day: number;

    if (typeof dateInput === "string") {
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateInput.trim());
      if (!match) return "";
      year = Number(match[1]);
      month = Number(match[2]);
      day = Number(match[3]);
    } else {
      if (Number.isNaN(dateInput.getTime())) return "";
      year = dateInput.getFullYear();
      month = dateInput.getMonth() + 1;
      day = dateInput.getDate();
    }

    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();

    const lunarDay = lunar.getDay();
    const rawMonth = lunar.getMonth();
    const isLeap = rawMonth < 0;
    const absMonth = Math.abs(rawMonth);
    const lunarYear = lunar.getYear();

    const dayLabel = lunarDay <= 10 ? `Mùng ${lunarDay}` : `Ngày ${lunarDay}`;
    const monthLabel = MONTH_NAME_VI[absMonth] ?? `${absMonth}`;
    const leapSuffix = isLeap ? " (Nhuận)" : "";
    const yearCanChi = getCanChiYearVi(lunarYear);

    return `${dayLabel} tháng ${monthLabel}${leapSuffix} năm ${yearCanChi}`;
  } catch {
    return "";
  }
}
