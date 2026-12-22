"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { CoupleInfo, SectionConfig, SectionKey } from "@/types/wedding";

interface WeddingNavHeaderProps {
  couple: CoupleInfo;
  enabledSections: SectionConfig[];
  isPreview?: boolean;
}

const NAV_LABELS: Partial<Record<SectionKey, string>> = {
  couple: "Cặp đôi",
  loveStory: "Câu chuyện",
  events: "Lịch trình",
  gallery: "Album",
  giftBox: "Mừng cưới",
  rsvp: "Tham dự",
  guestbook: "Lời chúc",
};

function getInitial(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1];
  return (last?.[0] || fallback).toUpperCase();
}

export function WeddingNavHeader({
  couple,
  enabledSections,
  isPreview = false,
}: WeddingNavHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const groomInit = getInitial(
    couple.groomShortName || couple.groomName,
    "G"
  );
  const brideInit = getInitial(
    couple.brideShortName || couple.brideName,
    "B"
  );

  const navItems = enabledSections
    .filter((s) => s.id !== "hero" && NAV_LABELS[s.id])
    .slice(0, 5)
    .map((s) => ({
      id: s.id,
      label: NAV_LABELS[s.id]!,
    }));

  function scrollToSection(id: SectionKey) {
    setMenuOpen(false);
    const el = document.getElementById(`section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <nav
        className={`${
          isPreview ? "sticky" : "sticky"
        } top-0 z-30 w-full border-b backdrop-blur-md transition-colors`}
        style={{
          backgroundColor: "color-mix(in srgb, var(--w-surface) 88%, transparent)",
          borderColor: "color-mix(in srgb, var(--w-accent) 45%, transparent)",
        }}
      >
        <div className="max-w-2xl mx-auto px-4 h-12 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="text-base font-medium tracking-widest cursor-pointer"
            style={{
              fontFamily: "var(--w-font-heading)",
              color: "var(--w-primary)",
            }}
          >
            {groomInit} <span className="italic opacity-70">&amp;</span>{" "}
            {brideInit}
          </button>

          {/* Desktop quick links */}
          <div className="hidden sm:flex items-center gap-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-[11px] uppercase tracking-[0.14em] font-medium opacity-75 hover:opacity-100 transition cursor-pointer"
                style={{ color: "var(--w-text)" }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Mở menu điều hướng"
            className="sm:hidden p-1.5 rounded-lg opacity-80 hover:opacity-100 cursor-pointer"
            style={{ color: "var(--w-primary)" }}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile dropdown drawer */}
        {menuOpen && (
          <div
            className="sm:hidden border-t px-4 py-4 space-y-2 text-center shadow-lg"
            style={{
              backgroundColor: "var(--w-surface)",
              borderColor: "var(--w-accent)",
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full py-2 text-base transition hover:opacity-75 cursor-pointer"
                style={{
                  fontFamily: "var(--w-font-heading)",
                  color: "var(--w-primary)",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}
