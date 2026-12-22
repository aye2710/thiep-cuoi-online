"use client";

import * as React from "react";
import type { WeddingThemeConfig } from "@/types/wedding";
import { FONT_PAIR_OPTIONS } from "./registry";

export function ThemeStyleProvider({
  theme,
  children,
  className,
}: {
  theme: WeddingThemeConfig;
  children: React.ReactNode;
  className?: string;
}) {
  const fontOpt =
    FONT_PAIR_OPTIONS.find((f) => f.id === theme.fontPair) ??
    FONT_PAIR_OPTIONS[0];

  const cssVars = {
    "--w-primary": theme.palette.primary,
    "--w-secondary": theme.palette.secondary,
    "--w-bg": theme.palette.background,
    "--w-surface": theme.palette.surface,
    "--w-text": theme.palette.text,
    "--w-accent": theme.palette.accent,
    "--w-font-heading": fontOpt.headingFont,
    "--w-font-body": fontOpt.bodyFont,
  } as React.CSSProperties;

  return (
    <div
      style={{
        ...cssVars,
        backgroundColor: "var(--w-bg)",
        color: "var(--w-text)",
        fontFamily: "var(--w-font-body)",
      }}
      className={className}
    >
      {children}
    </div>
  );
}
