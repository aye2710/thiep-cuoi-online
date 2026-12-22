"use client";

import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Shirt,
  ExternalLink,
} from "lucide-react";
import type { ScrollEffectId, WeddingEventDTO } from "@/types/wedding";
import { formatDateVi } from "@/lib/utils";
import { ScrollReveal } from "../ScrollReveal";

export function EventsSection({
  events,
  weddingSlug,
  scrollEffect = "flip-page",
  isPreview = false,
}: {
  events: WeddingEventDTO[];
  weddingSlug: string;
  scrollEffect?: ScrollEffectId;
  isPreview?: boolean;
}) {
  return (
    <section className="px-6 py-12">
      <div className="text-center mb-8">
        <p
          className="text-[11px] uppercase tracking-[0.25em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Thời Gian &amp; Địa Điểm
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Sự Kiện Trọng Đại
        </h2>
      </div>

      {events.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-6 text-center text-xs opacity-65"
          style={{ borderColor: "var(--w-accent)" }}
        >
          Chưa có sự kiện nào được hiển thị.
        </div>
      ) : (
        <div className="space-y-5">
          {events.map((ev, idx) => (
            <ScrollReveal
              key={ev.id}
              effect={scrollEffect}
              direction={idx % 2 === 0 ? "left" : "right"}
              delayMs={idx * 90}
            >
              <div
                className="rounded-2xl border p-5 shadow-xs"
                style={{
                  backgroundColor: "var(--w-surface)",
                  borderColor: "var(--w-accent)",
                }}
              >
              <h3
                className="text-xl font-semibold text-center"
                style={{
                  fontFamily: "var(--w-font-heading)",
                  color: "var(--w-primary)",
                }}
              >
                {ev.title}
              </h3>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: "var(--w-primary)" }}
                  />
                  <div>
                    <p className="font-semibold">{formatDateVi(ev.eventDate)}</p>
                    {ev.lunarDate && (
                      <p className="opacity-75 italic text-[11px]">
                        (Tức {ev.lunarDate})
                      </p>
                    )}
                  </div>
                </div>

                {(ev.startTime || ev.endTime) && (
                  <div className="flex items-center gap-2.5">
                    <Clock
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--w-primary)" }}
                    />
                    <span>
                      {ev.startTime || "--:--"}
                      {ev.endTime ? ` - ${ev.endTime}` : ""}
                    </span>
                  </div>
                )}

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: "var(--w-primary)" }}
                  />
                  <div>
                    <p className="font-semibold">{ev.venueName}</p>
                    <p className="opacity-80">{ev.address}</p>
                  </div>
                </div>

                {ev.dresscode && (
                  <div className="flex items-center gap-2.5">
                    <Shirt
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--w-primary)" }}
                    />
                    <span>Dresscode: {ev.dresscode}</span>
                  </div>
                )}
              </div>

              {ev.schedule && ev.schedule.length > 0 && (
                <div
                  className="mt-4 pt-3 border-t space-y-1.5"
                  style={{ borderColor: "var(--w-accent)" }}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">
                    Lịch trình dự kiến
                  </p>
                  {ev.schedule.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-baseline gap-3 text-xs"
                    >
                      <span
                        className="font-mono font-semibold shrink-0"
                        style={{ color: "var(--w-primary)" }}
                      >
                        {item.time}
                      </span>
                      <span className="opacity-90">{item.title}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {ev.mapUrl && (
                  <a
                    href={ev.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
                    style={{ backgroundColor: "var(--w-primary)" }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Chỉ đường Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                <a
                  href={`/api/public/weddings/${encodeURIComponent(
                    weddingSlug
                  )}/events/${encodeURIComponent(ev.id)}/ics`}
                  onClick={(e) => {
                    if (isPreview) e.preventDefault();
                  }}
                  title="Tải file lịch .ics cho iOS / Google Calendar"
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition hover:opacity-85"
                  style={{
                    borderColor: "var(--w-primary)",
                    color: "var(--w-primary)",
                  }}
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Thêm vào lịch
                </a>
              </div>
            </div>
            </ScrollReveal>
          ))}
        </div>
      )}
    </section>
  );
}
