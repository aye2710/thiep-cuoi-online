"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import type { CoupleInfo, GalleryImageDTO, ScrollEffectId } from "@/types/wedding";
import { ScrollReveal } from "./ScrollReveal";

export function ThankYouFooter({
  couple,
  galleryImages,
  scrollEffect = "flip-page",
}: {
  couple: CoupleInfo;
  galleryImages: GalleryImageDTO[];
  scrollEffect?: ScrollEffectId;
}) {
  const closingImage =
    galleryImages[galleryImages.length - 1]?.url ||
    couple.heroImage ||
    couple.brideAvatar ||
    "";

  const pairNames = `${couple.brideShortName || "Cô Dâu"} & ${
    couple.groomShortName || "Chú Rể"
  }`;

  return (
    <ScrollReveal effect={scrollEffect} className="px-6 py-12 text-center">
      {closingImage && (
        <div
          className="relative mx-auto w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 shadow-lg mb-6"
          style={{ borderColor: "var(--w-accent)" }}
        >
          <Image
            src={closingImage}
            alt={pairNames}
            fill
            sizes="176px"
            loading="lazy"
            className="object-cover"
          />
        </div>
      )}

      <p
        className="text-xs font-semibold uppercase tracking-[0.35em]"
        style={{ color: "var(--w-primary)" }}
      >
        Thank You
      </p>

      <p
        className="mt-3 max-w-sm mx-auto text-lg sm:text-xl italic leading-relaxed"
        style={{
          fontFamily: "var(--w-font-heading)",
          color: "var(--w-text)",
        }}
      >
        {pairNames} chân thành cảm ơn và rất mong được đón tiếp bạn trong ngày vui!
      </p>

      <div
        className="mt-4 flex items-center justify-center gap-1.5"
        style={{ color: "var(--w-primary)" }}
      >
        <Heart className="w-3.5 h-3.5 fill-current opacity-70" />
        <Heart className="w-4 h-4 fill-current" />
        <Heart className="w-3.5 h-3.5 fill-current opacity-70" />
      </div>

      <p className="mt-5 text-[11px] opacity-55">
        Sự hiện diện của bạn là niềm hạnh phúc lớn nhất của gia đình chúng mình.
      </p>
    </ScrollReveal>
  );
}
