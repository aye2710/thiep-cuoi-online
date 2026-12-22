"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import type { ScrollEffectId } from "@/types/wedding";

interface ScrollRevealProps {
  effect: ScrollEffectId;
  direction?: "center" | "left" | "right";
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Hiệu ứng xuất hiện khi cuộn trang (Lật trang 3D / Xoay nhẹ / Nở rộ).
 * Hoạt động mượt trong cả Public Page (window scroll) lẫn Live Preview (phone frame scroll).
 * An toàn 100% Hydration (SSR render nội dung bình thường, kích hoạt hiệu ứng mượt trên client).
 */
export function ScrollReveal({
  effect,
  direction = "center",
  delayMs = 0,
  className = "",
  children,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(effect === "none");
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (effect === "none") {
      setVisible(true);
      setArmed(false);
      return;
    }

    const el = ref.current;
    if (!el) return;

    // Khi đổi kiểu hiệu ứng trong Editor, cho chạy lại trạng thái quan sát
    setArmed(true);
    setVisible(false);

    // Tìm khung scroll cha gần nhất (nếu đang trong Live Preview phone frame)
    let scrollRoot: Element | null = null;
    let parent = el.parentElement;
    while (parent) {
      const style = window.getComputedStyle(parent);
      if (style.overflowY === "auto" || style.overflowY === "scroll") {
        scrollRoot = parent;
        break;
      }
      parent = parent.parentElement;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        root: scrollRoot,
        threshold: 0.08,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [effect]);

  if (effect === "none" || !armed) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  let hiddenClass = "wedding-reveal-flip-hidden";
  if (effect === "flip-page") {
    hiddenClass =
      direction === "left"
        ? "wedding-reveal-flip-left-hidden"
        : direction === "right"
          ? "wedding-reveal-flip-right-hidden"
          : "wedding-reveal-flip-hidden";
  } else if (effect === "swirl-in") {
    hiddenClass =
      direction === "right"
        ? "wedding-reveal-swirl-right-hidden"
        : "wedding-reveal-swirl-hidden";
  } else if (effect === "bloom-up") {
    hiddenClass = "wedding-reveal-bloom-hidden";
  }

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : "0ms",
      }}
      className={`wedding-reveal-base ${
        visible ? "wedding-reveal-visible" : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}
