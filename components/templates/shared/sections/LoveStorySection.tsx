"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import type { LoveStoryDTO, ScrollEffectId } from "@/types/wedding";
import { ScrollReveal } from "../ScrollReveal";

export function LoveStorySection({
  stories,
  scrollEffect = "flip-page",
}: {
  stories: LoveStoryDTO[];
  scrollEffect?: ScrollEffectId;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  // An toàn khi chủ thiệp xóa bớt mốc trong Editor
  useEffect(() => {
    if (stories.length > 0 && activeIndex >= stories.length) {
      setActiveIndex(stories.length - 1);
    }
  }, [stories.length, activeIndex]);

  const safeIndex =
    stories.length > 0 ? Math.min(activeIndex, stories.length - 1) : 0;
  const current = stories[safeIndex];

  function goPrev() {
    if (stories.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + stories.length) % stories.length);
  }

  function goNext() {
    if (stories.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % stories.length);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    touchDeltaX.current =
      (e.touches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
  }

  function handleTouchEnd() {
    if (Math.abs(touchDeltaX.current) > 40) {
      if (touchDeltaX.current < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  }

  return (
    <section className="px-5 py-10">
      <div className="text-center mb-5">
        <p
          className="text-[11px] uppercase tracking-[0.25em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Chuyện Tình Yêu
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Hành Trình Yêu Thương
        </h2>
      </div>

      {stories.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-6 text-center text-xs opacity-65"
          style={{ borderColor: "var(--w-accent)" }}
        >
          Chưa có mốc câu chuyện nào. Thêm tại tab Câu chuyện &amp; Album ảnh.
        </div>
      ) : (
        <div className="max-w-md mx-auto space-y-3.5">
          {/* Thanh chọn mốc thời gian nằm ngang */}
          {stories.length > 1 && (
            <div className="relative flex items-center gap-1.5 overflow-x-auto pb-1 justify-start sm:justify-center">
              {stories.map((st, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition cursor-pointer"
                    style={{
                      borderColor: isActive
                        ? "var(--w-primary)"
                        : "var(--w-accent)",
                      backgroundColor: isActive
                        ? "var(--w-primary)"
                        : "var(--w-surface)",
                      color: isActive ? "#FFFFFF" : "var(--w-text)",
                    }}
                  >
                    {isActive && <Heart className="w-2.5 h-2.5 fill-current" />}
                    <span>{st.dateLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Story Card gọn đẹp hỗ trợ vuốt ngang + hiệu ứng lật trang khi chuyển mốc */}
          {current && (
            <ScrollReveal effect={scrollEffect}>
              <div
                key={current.id}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="animate-story-flip rounded-2xl border overflow-hidden shadow-xs select-none"
                style={{
                  backgroundColor: "var(--w-surface)",
                  borderColor: "var(--w-accent)",
                }}
              >
              {current.imageUrl && (
                <div className="relative w-full h-44 sm:h-52 overflow-hidden bg-black/5">
                  <Image
                    src={current.imageUrl}
                    alt={current.title}
                    fill
                    sizes="(max-width: 640px) 90vw, 448px"
                    loading="lazy"
                    className="object-cover"
                  />
                  <span
                    className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur-sm"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.92)",
                      color: "var(--w-primary)",
                    }}
                  >
                    {current.dateLabel}
                  </span>
                </div>
              )}

              <div className="p-4">
                {!current.imageUrl && (
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold mb-1.5"
                    style={{
                      backgroundColor: "var(--w-bg)",
                      color: "var(--w-primary)",
                    }}
                  >
                    {current.dateLabel}
                  </span>
                )}

                <h3
                  className="text-base font-semibold leading-snug"
                  style={{ color: "var(--w-primary)" }}
                >
                  {current.title}
                </h3>

                {current.description && (
                  <p className="mt-1.5 text-xs leading-relaxed opacity-85 whitespace-pre-line">
                    {current.description}
                  </p>
                )}

                {/* Thanh điều hướng Prev / Dots / Next */}
                {stories.length > 1 && (
                  <div
                    className="mt-4 pt-3 border-t flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--w-accent)" }}
                  >
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Mốc trước"
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 cursor-pointer"
                      style={{
                        borderColor: "var(--w-accent)",
                        color: "var(--w-primary)",
                      }}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Trước
                    </button>

                    <div className="flex items-center gap-1.5">
                      {stories.map((st, idx) => (
                        <button
                          key={st.id}
                          type="button"
                          aria-label={`Mốc ${idx + 1}`}
                          onClick={() => setActiveIndex(idx)}
                          className="h-1.5 rounded-full transition-all cursor-pointer"
                          style={{
                            width: idx === safeIndex ? "18px" : "6px",
                            backgroundColor:
                              idx === safeIndex
                                ? "var(--w-primary)"
                                : "var(--w-accent)",
                          }}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Mốc tiếp theo"
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 cursor-pointer"
                      style={{
                        borderColor: "var(--w-accent)",
                        color: "var(--w-primary)",
                      }}
                    >
                      Tiếp
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            </ScrollReveal>
          )}
        </div>
      )}
    </section>
  );
}
