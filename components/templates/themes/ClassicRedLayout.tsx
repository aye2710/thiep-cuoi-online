"use client";

import * as React from "react";

export function ClassicRedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative mx-auto max-w-2xl min-h-full p-2.5 sm:p-5">
      <div
        className="rounded-2xl border-2 p-1.5 shadow-md"
        style={{
          borderColor: "var(--w-primary)",
          backgroundColor: "var(--w-surface)",
        }}
      >
        <div
          className="rounded-xl border relative overflow-hidden"
          style={{
            borderColor: "var(--w-accent)",
            backgroundColor: "var(--w-bg)",
          }}
        >
          {/* Decorative corner brackets */}
          <div
            className="pointer-events-none absolute top-2.5 left-2.5 w-5 h-5 border-t-2 border-l-2"
            style={{ borderColor: "var(--w-primary)" }}
          />
          <div
            className="pointer-events-none absolute top-2.5 right-2.5 w-5 h-5 border-t-2 border-r-2"
            style={{ borderColor: "var(--w-primary)" }}
          />
          <div
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-5 h-5 border-b-2 border-l-2"
            style={{ borderColor: "var(--w-primary)" }}
          />
          <div
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-5 h-5 border-b-2 border-r-2"
            style={{ borderColor: "var(--w-primary)" }}
          />

          <div
            className="py-2 text-center text-[11px] font-serif tracking-[0.3em] uppercase"
            style={{
              backgroundColor: "var(--w-primary)",
              color: "var(--w-accent)",
            }}
          >
            囍 · Trăm Năm Hạnh Phúc · 囍
          </div>

          <div className="divide-y divide-amber-900/10">{children}</div>

          <footer
            className="px-6 py-6 text-center text-xs font-serif"
            style={{
              backgroundColor: "var(--w-primary)",
              color: "#FDF6EC",
            }}
          >
            <span style={{ color: "var(--w-accent)" }}>囍</span> Hân Hạnh Được Đón Tiếp{" "}
            <span style={{ color: "var(--w-accent)" }}>囍</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
