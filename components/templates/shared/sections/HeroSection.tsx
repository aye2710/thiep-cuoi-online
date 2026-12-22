"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";
import type { CoupleInfo, ScrollEffectId, WeddingEventDTO } from "@/types/wedding";
import type { TemplateVariant } from "../../registry";
import { ScrollReveal } from "../ScrollReveal";
import { SaveTheDateCalendar } from "../SaveTheDateCalendar";

interface HeroSectionProps {
  couple: CoupleInfo;
  events?: WeddingEventDTO[];
  variant: TemplateVariant;
  guestLabel?: string;
  scrollEffect?: ScrollEffectId;
}

function getCountdown(targetDate: string) {
  if (!targetDate) return null;
  const target = new Date(`${targetDate}T09:00:00+07:00`).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function HeroSection({
  couple,
  events = [],
  variant,
  guestLabel,
  scrollEffect = "flip-page",
}: HeroSectionProps) {
  const [countdown, setCountdown] = useState<ReturnType<typeof getCountdown>>(null);

  const effectiveDate = couple.weddingDate || events[0]?.eventDate || "";
  const primaryVenue = events[0]
    ? `${events[0].venueName}${events[0].address ? ` · ${events[0].address}` : ""}`
    : "";

  useEffect(() => {
    setCountdown(getCountdown(effectiveDate));
    const interval = setInterval(() => {
      setCountdown(getCountdown(effectiveDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [effectiveDate]);

  const isRed = variant === "classic-red";
  const isFloral = variant === "romantic-floral";

  return (
    <section id="section-hero" className="relative">
      {/* FULL-BLEED EDITORIAL HERO WITH CURVED ARCH WHEN PHOTO EXISTS */}
      {couple.heroImage ? (
        <div className="relative w-full aspect-[3/4.2] sm:aspect-[4/4.6] overflow-hidden bg-zinc-900">
          <Image
            src={couple.heroImage}
            alt={`${couple.groomShortName || "Chú Rể"} & ${couple.brideShortName || "Cô Dâu"}`}
            fill
            sizes="(max-width: 672px) 100vw, 672px"
            priority
            className="object-cover animate-ken-burns"
          />

          {/* Soft light shimmer sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-wedding-shimmer"
          />

          {/* Cinematic dark-to-transparent gradient for crisp white editorial typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.05) 38%, rgba(0,0,0,0.62) 82%, rgba(0,0,0,0.78) 100%)",
            }}
          />

          {/* Overlaid Editorial Typography */}
          <div className="absolute inset-x-0 bottom-12 sm:bottom-14 px-6 text-center text-white z-10">
            <p className="text-[10px] uppercase tracking-[0.34em] text-white/85">
              {couple.invitationTitle || "Trân Trọng Kính Mời"}
            </p>

            {guestLabel && (
              <div className="mt-2 inline-block rounded-full border border-white/40 bg-white/15 backdrop-blur-sm px-4 py-1 text-xs font-medium text-white">
                {guestLabel}
              </div>
            )}

            <h1
              className="mt-3 text-4xl sm:text-5xl italic leading-tight drop-shadow-md"
              style={{ fontFamily: "var(--w-font-heading)" }}
            >
              {couple.groomShortName || "Chú Rể"}{" "}
              <span className="inline-block mx-1 text-2xl sm:text-3xl not-italic opacity-85">
                &amp;
              </span>{" "}
              {couple.brideShortName || "Cô Dâu"}
            </h1>

            <div className="my-3.5 h-px w-20 mx-auto bg-white/60" />

            {effectiveDate && (
              <p className="text-sm sm:text-base tracking-[0.3em] font-medium text-white/95">
                {effectiveDate.split("-").reverse().join(".")}
              </p>
            )}

            {primaryVenue && (
              <p className="mt-2 max-w-sm mx-auto text-[10px] uppercase tracking-[0.18em] text-white/80 line-clamp-2">
                {primaryVenue}
              </p>
            )}
          </div>

          {/* Signature Curved Convex Bottom Arch */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 110"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-10 sm:h-14 z-20"
          >
            <path
              d="M0,110 L0,75 Q720,-20 1440,75 L1440,110 Z"
              fill="var(--w-bg)"
            />
          </svg>
        </div>
      ) : (
        /* Graceful fallback Hero when no cover photo uploaded yet */
        <div className="px-6 pt-12 pb-8 text-center">
          {isRed && (
            <div
              className="mx-auto mb-4 w-12 h-12 rounded-full border-2 flex items-center justify-center font-serif text-xl font-bold"
              style={{
                borderColor: "var(--w-accent)",
                backgroundColor: "var(--w-primary)",
                color: "var(--w-accent)",
              }}
            >
              囍
            </div>
          )}

          {isFloral && (
            <div
              className="mb-3 text-lg tracking-[0.4em]"
              style={{ color: "var(--w-primary)" }}
            >
              ✿ ❀ ✿
            </div>
          )}

          <p
            className="text-[11px] uppercase tracking-[0.28em] font-medium"
            style={{ color: "var(--w-secondary)" }}
          >
            {couple.invitationTitle || "Trân Trọng Kính Mời"}
          </p>

          {guestLabel && (
            <div
              className="mt-3 inline-block rounded-full px-4 py-1 text-xs font-medium border"
              style={{
                borderColor: "var(--w-accent)",
                backgroundColor: "var(--w-surface)",
                color: "var(--w-primary)",
              }}
            >
              {guestLabel}
            </div>
          )}

          <h1
            className="mt-5 text-4xl sm:text-5xl leading-tight"
            style={{
              fontFamily: "var(--w-font-heading)",
              color: "var(--w-primary)",
            }}
          >
            {couple.groomShortName || "Chú Rể"}{" "}
            <span className="inline-block mx-1 text-2xl sm:text-3xl opacity-75">
              &amp;
            </span>{" "}
            {couple.brideShortName || "Cô Dâu"}
          </h1>

          {effectiveDate && (
            <p
              className="mt-3 text-xs sm:text-sm tracking-[0.25em] font-medium"
              style={{ color: "var(--w-secondary)" }}
            >
              {effectiveDate.split("-").reverse().join(" . ")}
            </p>
          )}

          <ScrollReveal effect={scrollEffect} className="mt-6 mx-auto max-w-md relative">
            <Sparkles
              className="animate-wedding-twinkle pointer-events-none absolute -top-2.5 -left-2 z-10 w-5 h-5"
              style={{ color: "var(--w-accent)" }}
            />
            <div
              className="w-full aspect-[4/3] rounded-2xl border flex flex-col items-center justify-center p-8"
              style={{
                borderColor: "var(--w-accent)",
                background:
                  "linear-gradient(135deg, var(--w-surface), color-mix(in srgb, var(--w-accent) 30%, var(--w-bg)))",
              }}
            >
              <Heart
                className="w-10 h-10 mb-2 opacity-60 animate-wedding-float"
                style={{ color: "var(--w-primary)" }}
              />
              <span className="text-xs opacity-70">
                Thêm ảnh bìa cưới ở tab Cặp đôi &amp; Gia đình để bật Hero tràn viền cắt vòm
              </span>
            </div>
          </ScrollReveal>
        </div>
      )}

      {/* Quote + Countdown */}
      {(couple.weddingQuote || countdown) && (
        <div className="px-6 pt-5 pb-4 text-center">
          {couple.weddingQuote && (
            <p className="max-w-md mx-auto text-sm italic leading-relaxed opacity-85">
              &ldquo;{couple.weddingQuote}&rdquo;
            </p>
          )}

          {countdown && (
            <div className="mt-6 grid grid-cols-4 gap-2 max-w-xs mx-auto">
              {[
                { label: "Ngày", value: countdown.days },
                { label: "Giờ", value: countdown.hours },
                { label: "Phút", value: countdown.minutes },
                { label: "Giây", value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border py-2.5 px-1 shadow-xs"
                  style={{
                    backgroundColor: "var(--w-surface)",
                    borderColor: "var(--w-accent)",
                  }}
                >
                  <p
                    className="text-lg sm:text-xl font-bold leading-none"
                    style={{
                      fontFamily: "var(--w-font-heading)",
                      color: "var(--w-primary)",
                    }}
                  >
                    {String(item.value).padStart(2, "0")}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider mt-1 opacity-70">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Save The Date Heart Calendar */}
      {effectiveDate && (
        <SaveTheDateCalendar
          primaryDate={couple.weddingDate}
          eventDates={events.map((e) => e.eventDate)}
          scrollEffect={scrollEffect}
        />
      )}
    </section>
  );
}
