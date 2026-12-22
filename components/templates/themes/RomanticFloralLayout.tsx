"use client";

import * as React from "react";

export function RomanticFloralLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative mx-auto max-w-2xl min-h-full p-2.5 sm:p-5">
      <div
        className="rounded-[2rem] border shadow-sm relative overflow-hidden"
        style={{
          borderColor: "var(--w-accent)",
          backgroundColor: "var(--w-bg)",
        }}
      >
        {/* Top floral SVG accent */}
        <div className="pointer-events-none flex justify-center pt-5 opacity-70">
          <svg
            width="160"
            height="28"
            viewBox="0 0 160 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 14C35 4 55 4 80 14C105 4 125 4 150 14"
              stroke="var(--w-primary)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="80" cy="14" r="4.5" fill="var(--w-accent)" />
            <circle cx="62" cy="10" r="2.5" fill="var(--w-secondary)" />
            <circle cx="98" cy="10" r="2.5" fill="var(--w-secondary)" />
          </svg>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
