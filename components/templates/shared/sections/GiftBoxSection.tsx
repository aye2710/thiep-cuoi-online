"use client";

import { useState } from "react";
import type { BankAccountDTO, CoupleInfo, ScrollEffectId } from "@/types/wedding";
import { VietQrCard } from "../VietQrCard";
import { ScrollReveal } from "../ScrollReveal";

export function GiftBoxSection({
  accounts,
  couple,
  scrollEffect = "flip-page",
}: {
  accounts: BankAccountDTO[];
  couple?: CoupleInfo;
  scrollEffect?: ScrollEffectId;
}) {
  const [boxOpen, setBoxOpen] = useState(false);

  return (
    <section id="section-giftBox" className="px-6 py-12">
      <ScrollReveal effect={scrollEffect} className="text-center mb-6">
        <p
          className="text-[11px] uppercase tracking-[0.28em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Mừng Cưới
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Hộp Mừng Cưới
        </h2>
        <p className="mt-2 text-xs opacity-75 max-w-md mx-auto leading-relaxed">
          Sự hiện diện của quý khách là niềm vinh hạnh lớn nhất. Nếu ở xa không thể
          tham dự, bạn có thể gửi quà mừng hạnh phúc tới cô dâu &amp; chú rể.
        </p>
      </ScrollReveal>

      {accounts.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-6 text-center text-xs opacity-65 max-w-sm mx-auto"
          style={{ borderColor: "var(--w-accent)" }}
        >
          Chưa có tài khoản mừng cưới. Thiết lập tại tab Nhạc nền &amp; Mừng cưới.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Glowing Pop-Open Gift Box Trigger */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setBoxOpen((prev) => !prev)}
              className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
            >
              {/* Soft radial glow halo */}
              <div
                aria-hidden="true"
                className="w-28 h-28 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,255,255,0.95) 0%, color-mix(in srgb, var(--w-accent) 25%, transparent) 62%, transparent 74%)",
                }}
              >
                {/* Animated SVG Gift Box whose lid physically pops open */}
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  style={{ color: "var(--w-primary)" }}
                >
                  {/* Animated Lid + Ribbon Bow */}
                  <g
                    className="transition-all duration-500 ease-out"
                    style={{
                      transformOrigin: "14px 26px",
                      transform: boxOpen
                        ? "translateY(-8px) rotate(-18deg)"
                        : "translateY(0) rotate(0deg)",
                    }}
                  >
                    <rect
                      x="10"
                      y="18"
                      width="44"
                      height="10"
                      rx="3"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      fill="var(--w-surface)"
                    />
                    <path
                      d="M32 18C27 10 18 10 18 15C18 18 24 18 32 18Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="var(--w-accent)"
                      fillOpacity="0.35"
                    />
                    <path
                      d="M32 18C37 10 46 10 46 15C46 18 40 18 32 18Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="var(--w-accent)"
                      fillOpacity="0.35"
                    />
                  </g>

                  {/* Gift Box Body */}
                  <rect
                    x="14"
                    y="28"
                    width="36"
                    height="26"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    fill="var(--w-surface)"
                  />
                  {/* Vertical Ribbon */}
                  <line
                    x1="32"
                    y1="28"
                    x2="32"
                    y2="54"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                </svg>
              </div>

              <span
                className="mt-1 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-md transition group-hover:opacity-90"
                style={{ backgroundColor: "var(--w-primary)" }}
              >
                🎁 {boxOpen ? "Đóng hộp quà" : "Chạm để mở hộp mừng cưới"}
              </span>
            </button>
          </div>

          {/* Expanded Flip-to-QR Bank Cards */}
          {boxOpen && (
            <div
              className={`grid gap-4 pt-2 animate-story-flip ${
                accounts.length > 1
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "max-w-xs mx-auto"
              }`}
            >
              {accounts.map((acc) => (
                <VietQrCard
                  key={acc.id}
                  account={acc}
                  avatarUrl={
                    acc.side === "GROOM"
                      ? couple?.groomAvatar
                      : couple?.brideAvatar
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
