"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { GalleryImageDTO, ScrollEffectId } from "@/types/wedding";
import { ScrollReveal } from "../ScrollReveal";

export function GallerySection({
  images,
  quote,
  scrollEffect = "flip-page",
}: {
  images: GalleryImageDTO[];
  quote?: string;
  scrollEffect?: ScrollEffectId;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const hasLightbox = activeIndex !== null && images[activeIndex] !== undefined;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || images.length === 0) return null;
      return (prev - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || images.length === 0) return null;
      return (prev + 1) % images.length;
    });
  }, [images.length]);

  useEffect(() => {
    if (!hasLightbox) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasLightbox, goPrev, goNext]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const x = e.touches[0]?.clientX ?? touchStartX.current;
    touchDeltaX.current = x - touchStartX.current;
  }

  function handleTouchEnd() {
    if (Math.abs(touchDeltaX.current) > 45) {
      if (touchDeltaX.current < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  }

  const currentImg = activeIndex !== null ? images[activeIndex] : null;

  // Chọn 2 ảnh nổi bật cho khung Polaroid nghiêng trên nền mờ
  const polaroidPair =
    images.length >= 6
      ? [
          { img: images[4], index: 4 },
          { img: images[5], index: 5 },
        ]
      : images.length >= 2
        ? [
            { img: images[0], index: 0 },
            { img: images[1], index: 1 },
          ]
        : [];

  const gridTopImages =
    images.length >= 6
      ? images.slice(0, 4).map((img, i) => ({ img, index: i }))
      : images.length >= 3
        ? images.slice(2).map((img, i) => ({ img, index: i + 2 }))
        : images.length === 1
          ? [{ img: images[0], index: 0 }]
          : [];

  const extraImages =
    images.length > 6
      ? images.slice(6, 12).map((img, i) => ({ img, index: i + 6 }))
      : [];

  const polaroidQuote =
    quote?.trim() ||
    "Hạnh phúc là khi mỗi sáng thức dậy, người đầu tiên mình muốn gặp vẫn là nhau.";

  return (
    <section id="section-gallery" className="px-5 py-12">
      <ScrollReveal effect={scrollEffect} className="text-center mb-7">
        <p
          className="text-[11px] uppercase tracking-[0.28em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Khoảnh Khắc Hạnh Phúc
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Album Ảnh Cưới
        </h2>
      </ScrollReveal>

      {images.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-6 text-center text-xs opacity-65"
          style={{ borderColor: "var(--w-accent)" }}
        >
          Chưa có ảnh trong album. Tải ảnh lên ở tab Câu chuyện &amp; Album ảnh.
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Lưới tạp chí 2 cột bo tròn */}
          {gridTopImages.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5">
              {gridTopImages.map(({ img, index }) => (
                <ScrollReveal
                  key={img.id}
                  effect={scrollEffect}
                  direction={index % 2 === 0 ? "left" : "right"}
                  delayMs={(index % 4) * 70}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="group relative w-full aspect-[3/4] overflow-hidden rounded-2xl border focus:outline-none cursor-pointer shadow-xs transition-transform duration-300 hover:scale-[1.02]"
                    style={{ borderColor: "var(--w-accent)" }}
                  >
                    <Image
                      src={img.thumbnailUrl || img.url}
                      alt={img.caption || `Ảnh cưới ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 46vw, 280px"
                      loading="lazy"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                    {img.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2.5 text-left text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                        {img.caption}
                      </div>
                    )}
                  </button>
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* 2. Khung Polaroid nghiêng đặt trên nền mờ + thẻ trích dẫn kính mờ */}
          {polaroidPair.length === 2 && (
            <ScrollReveal effect={scrollEffect}>
              <div className="relative rounded-3xl overflow-hidden py-7 px-4 shadow-md">
                {/* Blurred backdrop photo */}
                <Image
                  src={polaroidPair[0].img.thumbnailUrl || polaroidPair[0].img.url}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="100vw"
                  loading="lazy"
                  className="object-cover scale-110 blur-md brightness-75"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-45"
                  style={{ backgroundColor: "var(--w-primary)" }}
                />

                {/* Tilted Polaroids side by side */}
                <div className="relative z-10 grid grid-cols-2 gap-3 max-w-md mx-auto">
                  {polaroidPair.map(({ img, index }, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`bg-white p-2 pb-5 rounded-md shadow-xl transition-transform duration-300 hover:scale-105 hover:rotate-0 cursor-pointer ${
                        i === 0 ? "-rotate-3" : "rotate-3 mt-3"
                      }`}
                    >
                      <div className="relative w-full aspect-[4/5] overflow-hidden bg-zinc-100">
                        <Image
                          src={img.thumbnailUrl || img.url}
                          alt={img.caption || `Khoảnh khắc ${index + 1}`}
                          fill
                          sizes="(max-width: 640px) 40vw, 200px"
                          loading="lazy"
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-2 text-[10px] text-zinc-500 italic truncate text-center">
                        {img.caption || (i === 0 ? "Forever Love" : "Always Us")}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Frosted glassmorphic quote card */}
                <div className="relative z-10 mt-5 max-w-sm mx-auto rounded-2xl border border-white/35 bg-white/20 backdrop-blur-md px-4 py-3.5 text-center text-white shadow-sm">
                  <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-white/90">
                    Cùng Nhau Đi Tiếp
                  </p>
                  <p
                    className="mt-1.5 text-xs sm:text-sm italic leading-relaxed text-white/95"
                    style={{ fontFamily: "var(--w-font-heading)" }}
                  >
                    &ldquo;{polaroidQuote}&rdquo;
                  </p>
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* 3. Ảnh bổ sung (nếu có > 6 ảnh) */}
          {extraImages.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {extraImages.map(({ img, index }) => (
                <ScrollReveal
                  key={img.id}
                  effect={scrollEffect}
                  delayMs={(index % 3) * 60}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="group relative w-full aspect-square overflow-hidden rounded-xl border focus:outline-none cursor-pointer"
                    style={{ borderColor: "var(--w-accent)" }}
                  >
                    <Image
                      src={img.thumbnailUrl || img.url}
                      alt={img.caption || `Ảnh cưới ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 30vw, 180px"
                      loading="lazy"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  </button>
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Nút XEM TẤT CẢ mở Lightbox toàn màn hình */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm transition hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: "var(--w-primary)" }}
            >
              <Images className="w-3.5 h-3.5" />
              Xem tất cả ({images.length})
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Swipeable Lightbox */}
      {hasLightbox && currentImg && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 select-none"
          onClick={() => setActiveIndex(null)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white/90 text-xs">
            <span className="rounded-full bg-white/15 px-3 py-1 font-mono">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Đóng xem ảnh"
              className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Ảnh trước"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30 transition cursor-pointer z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Ảnh tiếp theo"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30 transition cursor-pointer z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-4xl h-[75vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-full">
              <Image
                src={currentImg.url}
                alt={currentImg.caption || `Ảnh cưới ${activeIndex + 1}`}
                fill
                sizes="100vw"
                priority
                className="object-contain"
              />
            </div>
          </div>

          <div
            className="mt-3 text-center max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {currentImg.caption && (
              <p className="text-sm text-white/95">{currentImg.caption}</p>
            )}
            {images.length > 1 && (
              <p className="text-[11px] text-white/50 mt-1">
                Vuốt trái / phải để chuyển ảnh
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
