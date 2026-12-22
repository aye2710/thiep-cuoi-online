"use client";

import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";
import type { CoupleInfo, ScrollEffectId } from "@/types/wedding";
import type { TemplateVariant } from "../../registry";
import { ScrollReveal } from "../ScrollReveal";

export function CoupleSection({
  couple,
  variant,
  scrollEffect = "flip-page",
}: {
  couple: CoupleInfo;
  variant: TemplateVariant;
  scrollEffect?: ScrollEffectId;
}) {
  const isFloral = variant === "romantic-floral";
  const hasParentsInfo = Boolean(
    couple.groomFather ||
      couple.groomMother ||
      couple.groomAddress ||
      couple.brideFather ||
      couple.brideMother ||
      couple.brideAddress
  );

  return (
    <section className="px-6 py-12">
      <ScrollReveal effect={scrollEffect} className="text-center mb-8">
        <p
          className="text-[11px] uppercase tracking-[0.25em]"
          style={{ color: "var(--w-secondary)" }}
        >
          {hasParentsInfo ? "Gia Đình Hai Bên" : "Nhân Vật Chính"}
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Chú Rể &amp; Cô Dâu
        </h2>
      </ScrollReveal>

      {/* Parents card — chỉ hiển thị khi đã nhập thông tin gia đình */}
      {hasParentsInfo && (
        <ScrollReveal effect={scrollEffect} delayMs={60}>
          <div
            className="grid grid-cols-2 gap-4 rounded-2xl border p-4 mb-8 text-center text-xs shadow-xs"
            style={{
              backgroundColor: "var(--w-surface)",
              borderColor: "var(--w-accent)",
            }}
          >
            <div className="space-y-1">
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--w-primary)" }}
              >
                Nhà Trai
              </p>
              {couple.groomFather && (
                <p className="font-medium">{couple.groomFather}</p>
              )}
              {couple.groomMother && (
                <p className="font-medium">{couple.groomMother}</p>
              )}
              {couple.groomAddress && (
                <p className="text-[11px] opacity-70 pt-0.5">
                  {couple.groomAddress}
                </p>
              )}
            </div>

            <div
              className="space-y-1 border-l pl-3"
              style={{ borderColor: "var(--w-accent)" }}
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--w-primary)" }}
              >
                Nhà Gái
              </p>
              {couple.brideFather && (
                <p className="font-medium">{couple.brideFather}</p>
              )}
              {couple.brideMother && (
                <p className="font-medium">{couple.brideMother}</p>
              )}
              {couple.brideAddress && (
                <p className="text-[11px] opacity-70 pt-0.5">
                  {couple.brideAddress}
                </p>
              )}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Couple Profiles with Rotating Ornamental Halo + Opposite 3D Flip/Swirl */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          {
            role: "Chú Rể",
            rank: couple.groomRank,
            name: couple.groomName || couple.groomShortName || "Chú Rể",
            bio: couple.groomBio,
            avatar: couple.groomAvatar,
            direction: "left" as const,
            delayMs: 80,
            reverseHalo: false,
          },
          {
            role: "Cô Dâu",
            rank: couple.brideRank,
            name: couple.brideName || couple.brideShortName || "Cô Dâu",
            bio: couple.brideBio,
            avatar: couple.brideAvatar,
            direction: "right" as const,
            delayMs: 180,
            reverseHalo: true,
          },
        ].map((person) => (
          <ScrollReveal
            key={person.role}
            effect={scrollEffect}
            direction={person.direction}
            delayMs={person.delayMs}
          >
            <div
              className="rounded-2xl border p-5 text-center shadow-xs relative overflow-hidden group transition-transform duration-300 hover:-translate-y-1"
              style={{
                backgroundColor: "var(--w-surface)",
                borderColor: "var(--w-accent)",
              }}
            >
              {/* Avatar with rotating double halo ring & twinkling sparkles */}
              <div className="relative mx-auto w-32 h-32 mb-4 flex items-center justify-center">
                {/* Outer rotating dashed halo */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full border border-dashed opacity-70 ${
                    person.reverseHalo
                      ? "animate-halo-spin-reverse"
                      : "animate-halo-spin"
                  }`}
                  style={{ borderColor: "var(--w-primary)" }}
                />
                {/* Inner soft glowing ring */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-1.5 rounded-full border opacity-55 ${
                    person.reverseHalo
                      ? "animate-halo-spin"
                      : "animate-halo-spin-reverse"
                  }`}
                  style={{ borderColor: "var(--w-accent)" }}
                />

                {/* Twinkling sparkles around portrait */}
                <Sparkles
                  className="animate-wedding-twinkle pointer-events-none absolute top-1 right-1 w-4 h-4 z-10"
                  style={{ color: "var(--w-accent)" }}
                />
                <Sparkles
                  className="animate-wedding-twinkle pointer-events-none absolute bottom-1.5 left-1 w-3.5 h-3.5 z-10"
                  style={{ color: "var(--w-primary)", animationDelay: "1.4s" }}
                />

                <div
                  className={`relative w-26 h-26 overflow-hidden border-2 flex items-center justify-center shadow-md ${
                    isFloral ? "rounded-full" : "rounded-full"
                  }`}
                  style={{
                    borderColor: "var(--w-accent)",
                    backgroundColor: "var(--w-bg)",
                  }}
                >
                  {person.avatar ? (
                    <Image
                      src={person.avatar}
                      alt={person.name}
                      fill
                      sizes="112px"
                      loading="lazy"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <Heart
                      className="w-8 h-8 opacity-40 animate-wedding-float"
                      style={{ color: "var(--w-primary)" }}
                    />
                  )}
                </div>
              </div>

              <p
                className="text-[11px] uppercase tracking-widest"
                style={{ color: "var(--w-secondary)" }}
              >
                {person.role}
                {person.rank ? ` · ${person.rank}` : ""}
              </p>
              <h3
                className="mt-1 text-2xl"
                style={{
                  fontFamily: "var(--w-font-heading)",
                  color: "var(--w-primary)",
                }}
              >
                {person.name}
              </h3>
              {person.bio && (
                <p className="mt-2.5 text-xs leading-relaxed opacity-80">
                  {person.bio}
                </p>
              )}
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
