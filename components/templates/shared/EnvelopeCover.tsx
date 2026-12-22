"use client";

import { useState } from "react";
import { Pointer } from "lucide-react";
import type { CoupleInfo } from "@/types/wedding";
import type { TemplateVariant } from "../registry";

interface EnvelopeCoverProps {
  variant: TemplateVariant;
  couple: CoupleInfo;
  guestLabel?: string;
  isPreview?: boolean;
  onTriggerAudio: () => void;
  onOpened: () => void;
}

export function EnvelopeCover({
  variant,
  couple,
  guestLabel,
  isPreview = false,
  onTriggerAudio,
  onOpened,
}: EnvelopeCoverProps) {
  const [opening, setOpening] = useState(false);

  const isRed = variant === "classic-red";

  function handleClickOpen() {
    if (opening) return;
    // Kích hoạt nhạc đồng bộ ngay trong user gesture (Safari iOS / Zalo WebView)
    onTriggerAudio();
    setOpening(true);
    setTimeout(() => {
      onOpened();
    }, 720);
  }

  const envelopeMain = isRed ? "#8D1820" : "var(--w-primary)";
  const envelopeFlap = isRed ? "#A31E27" : "color-mix(in srgb, var(--w-primary) 88%, #ffffff)";
  const envelopeDark = isRed ? "#6E1017" : "color-mix(in srgb, var(--w-primary) 82%, #000000)";

  return (
    <div
      className={`${
        isPreview ? "absolute" : "fixed"
      } inset-0 z-40 flex flex-col items-center justify-center px-6 py-10 text-center transition-all duration-700 ease-out ${
        opening ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
      style={{
        backgroundColor: "var(--w-bg)",
        color: "var(--w-text)",
      }}
    >
      {/* Top Greeting */}
      <div className="mb-7 space-y-1.5">
        <p
          className="text-[11px] uppercase tracking-[0.32em] font-semibold"
          style={{ color: "var(--w-primary)" }}
        >
          {couple.invitationTitle || "Trân Trọng Kính Mời"}
        </p>

        {guestLabel && (
          <p
            className="text-3xl sm:text-4xl leading-tight"
            style={{
              fontFamily: "var(--font-great-vibes), var(--w-font-heading), cursive",
              color: "var(--w-text)",
            }}
          >
            {guestLabel}
          </p>
        )}
      </div>

      {/* Tactile Wax-Sealed Envelope */}
      <button
        type="button"
        onClick={handleClickOpen}
        aria-label="Chạm để mở thiệp cưới"
        className="group relative w-full max-w-[300px] aspect-[1.48/1] focus:outline-none cursor-pointer"
        style={{ perspective: "1000px" }}
      >
        {/* Envelope Shadow Base */}
        <div
          className={`relative w-full h-full rounded-xl shadow-[0_22px_50px_-12px_rgba(0,0,0,0.35)] overflow-hidden transition-transform duration-500 ${
            opening ? "scale-95 translate-y-3" : "group-hover:scale-[1.02]"
          }`}
          style={{ backgroundColor: envelopeMain }}
        >
          {/* Subtle paper grain overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.4) 0.5px, transparent 0.5px)",
              backgroundSize: "6px 6px",
            }}
          />

          {/* Bottom & Side Envelope Folds */}
          <svg
            viewBox="0 0 300 200"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Left fold */}
            <polygon points="0,0 150,108 0,200" fill={envelopeDark} opacity="0.45" />
            {/* Right fold */}
            <polygon points="300,0 150,108 300,200" fill={envelopeDark} opacity="0.32" />
            {/* Bottom fold */}
            <polygon points="0,200 150,96 300,200" fill={envelopeMain} />
            <polyline
              points="0,200 150,96 300,200"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
          </svg>

          {/* Animated Top Flap */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%] origin-top transition-transform duration-700 ease-out"
            style={{
              transform: opening ? "rotateX(-165deg)" : "rotateX(0deg)",
              filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.22))",
            }}
          >
            <svg
              viewBox="0 0 300 116"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <polygon points="0,0 300,0 150,112" fill={envelopeFlap} />
              <polyline
                points="0,0 150,112 300,0"
                fill="none"
                stroke="rgba(255,235,205,0.28)"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Champagne-Gold Embossed Wax Seal */}
          <div
            className={`absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-500 ${
              opening ? "opacity-0 scale-125" : "opacity-100 scale-100"
            }`}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.35)] border-2"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, #F4DFB0 0%, #D4AF63 52%, #A67E35 100%)",
                borderColor: "#F9ECC9",
              }}
            >
              <div className="w-11 h-11 rounded-full border border-amber-900/25 flex items-center justify-center">
                {isRed ? (
                  <span className="font-serif text-lg font-bold text-amber-950/80">
                    囍
                  </span>
                ) : (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-amber-950/75"
                  >
                    <path
                      d="M12 20V5M12 5C9.5 6.5 8 8.5 8 11C10 10.5 11.3 9.2 12 7.5M12 9C14.5 10 16 12 16 14.5C14 14 12.7 12.8 12 11.2M12 13C9.5 14 8 15.8 8 18C10 17.5 11.3 16.5 12 15"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>

            {/* Animated pointer indicator */}
            <div className="animate-tap-pulse absolute -bottom-3 -right-3 w-7 h-7 rounded-full bg-white text-zinc-800 shadow-md flex items-center justify-center">
              <Pointer className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </button>

      {/* Couple Names & Date Below Envelope */}
      <div className="mt-8 space-y-1.5">
        <h2
          className="text-xl sm:text-2xl uppercase tracking-[0.18em] font-medium"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-text)",
          }}
        >
          {couple.brideShortName || "Cô Dâu"}{" "}
          <span
            className="italic font-normal lowercase mx-1"
            style={{ color: "var(--w-primary)" }}
          >
            &amp;
          </span>{" "}
          {couple.groomShortName || "Chú Rể"}
        </h2>

        {couple.weddingDate && (
          <p className="text-xs tracking-[0.28em] opacity-70">
            {couple.weddingDate.split("-").reverse().join(".")}
          </p>
        )}

        <p
          className="pt-2 text-[11px] uppercase tracking-[0.2em] opacity-60"
          style={{ color: "var(--w-primary)" }}
        >
          Chạm vào dấu sáp để mở thiệp &amp; bật nhạc
        </p>
      </div>
    </div>
  );
}
