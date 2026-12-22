"use client";

import type { ScrollEffectId } from "@/types/wedding";
import { ScrollReveal } from "./ScrollReveal";

interface SaveTheDateCalendarProps {
  primaryDate?: string; // YYYY-MM-DD
  eventDates?: string[]; // YYYY-MM-DD[]
  scrollEffect?: ScrollEffectId;
}

const WEEKDAY_HEADERS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function parseYmd(dateStr: string | undefined): { y: number; m: number; d: number } | null {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;
  return {
    y: Number(match[1]),
    m: Number(match[2]),
    d: Number(match[3]),
  };
}

/**
 * Bảng lịch tháng Save The Date chuẩn Việt Nam (T2 - CN)
 * tự động khoanh tròn các ngày cưới bằng trái tim đỏ vẽ tay.
 * Tính toán thuần UTC nên 100% an toàn Hydration.
 */
export function SaveTheDateCalendar({
  primaryDate,
  eventDates = [],
  scrollEffect = "flip-page",
}: SaveTheDateCalendarProps) {
  const anchor = parseYmd(primaryDate) ?? parseYmd(eventDates[0]);
  if (!anchor) return null;

  const { y, m } = anchor;

  // Thu thập tất cả ngày trong cùng tháng/năm cần khoanh trái tim
  const markedDays = new Set<number>();
  const primaryParsed = parseYmd(primaryDate);
  if (primaryParsed && primaryParsed.y === y && primaryParsed.m === m) {
    markedDays.add(primaryParsed.d);
  }
  for (const dStr of eventDates) {
    const p = parseYmd(dStr);
    if (p && p.y === y && p.m === m) {
      markedDays.add(p.d);
    }
  }

  // Ngày đầu tháng (quy đổi JS Sunday=0..Sat=6 sang Monday=0..Sunday=6)
  const firstDayUtc = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const leadingEmpty = (firstDayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();

  const cells: Array<number | null> = [
    ...Array.from({ length: leadingEmpty }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <ScrollReveal effect={scrollEffect} className="px-5 py-9">
      <div
        className="max-w-sm mx-auto rounded-3xl border p-6 shadow-md text-center"
        style={{
          backgroundColor: "var(--w-surface)",
          borderColor: "var(--w-accent)",
        }}
      >
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.3em]"
          style={{ color: "var(--w-primary)" }}
        >
          Save The Date
        </p>
        <h3
          className="mt-1 text-2xl sm:text-3xl font-medium"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-text)",
          }}
        >
          Tháng {m}, {y}
        </h3>

        <div
          className="my-4 h-px w-16 mx-auto opacity-50"
          style={{ backgroundColor: "var(--w-accent)" }}
        />

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold opacity-60 mb-2">
          {WEEKDAY_HEADERS.map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 text-xs">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-9" />;
            }
            const isMarked = markedDays.has(day);
            return (
              <div
                key={day}
                className="relative h-9 flex items-center justify-center"
              >
                {isMarked && (
                  <svg
                    viewBox="0 0 36 34"
                    className="absolute inset-0 m-auto w-9 h-9 animate-wedding-float pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M18 30.5C18 30.5 4.5 22 4.5 11.8C4.5 7 8.2 3.5 12.6 3.5C15.2 3.5 17.1 4.9 18 6.8C18.9 4.9 20.8 3.5 23.4 3.5C27.8 3.5 31.5 7 31.5 11.8C31.5 22 18 30.5 18 30.5Z"
                      stroke="var(--w-primary)"
                      strokeWidth="1.9"
                      fill="var(--w-primary)"
                      fillOpacity="0.1"
                    />
                  </svg>
                )}
                <span
                  className={`relative z-10 ${
                    isMarked ? "font-bold text-sm" : "opacity-80"
                  }`}
                  style={{
                    color: isMarked ? "var(--w-primary)" : undefined,
                  }}
                >
                  {day}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </ScrollReveal>
  );
}
