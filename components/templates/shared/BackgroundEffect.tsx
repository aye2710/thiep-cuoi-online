"use client";

import type { BackgroundEffectId } from "@/types/wedding";

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7 + 2) % 95}%`,
  duration: `${7.5 + (i % 6) * 1.9}s`,
  delay: `${(i % 10) * -1.15}s`,
  size: 11 + (i % 4) * 4,
  sway: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`,
  opacity: i % 3 === 0 ? 0.45 : i % 3 === 1 ? 0.72 : 0.9,
  blur: i % 5 === 0 ? "blur-[1px]" : "",
}));

function ParticleSvg({
  effect,
  size,
}: {
  effect: Exclude<BackgroundEffectId, "none">;
  size: number;
}) {
  if (effect === "petals") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2C15.5 5 19 9.5 17 15C15.6 18.8 13.5 21 12 22C10.5 21 8.4 18.8 7 15C5 9.5 8.5 5 12 2Z"
          fill="var(--w-accent)"
          fillOpacity="0.9"
        />
        <path
          d="M12 4C13.5 8 14 14 12 20"
          stroke="var(--w-primary)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (effect === "hearts") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="var(--w-primary)"
        />
      </svg>
    );
  }

  if (effect === "sparkles") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
          fill="var(--w-accent)"
        />
      </svg>
    );
  }

  // snow
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="5" fill="#FFFFFF" fillOpacity="0.95" />
      <circle cx="12" cy="12" r="9" fill="var(--w-accent)" fillOpacity="0.35" />
    </svg>
  );
}

export function BackgroundEffect({
  effect,
  isPreview = false,
}: {
  effect: BackgroundEffectId;
  isPreview?: boolean;
}) {
  if (effect === "none") return null;

  const particlesLayer = PARTICLES.map((p) => (
    <span
      key={p.id}
      className={`animate-wedding-fall absolute -top-8 select-none drop-shadow-xs ${p.blur}`}
      style={
        {
          left: p.left,
          "--fall-duration": p.duration,
          "--fall-delay": p.delay,
          "--sway-x": p.sway,
          "--p-opacity": p.opacity,
        } as React.CSSProperties
      }
    >
      <ParticleSvg effect={effect} size={p.size} />
    </span>
  ));

  if (isPreview) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 left-0 w-full h-0 overflow-visible z-20"
      >
        <div className="relative w-full h-[760px] overflow-hidden">
          {particlesLayer}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-20"
    >
      {particlesLayer}
    </div>
  );
}
