"use client";

import * as React from "react";

export function ModernMinimalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative mx-auto max-w-2xl min-h-full">
      <div
        className="mx-3 my-3 sm:mx-6 sm:my-6 rounded-2xl border overflow-hidden"
        style={{
          borderColor: "var(--w-accent)",
          backgroundColor: "var(--w-bg)",
        }}
      >
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: "var(--w-primary)" }}
        />
        <div>{children}</div>
      </div>
    </div>
  );
}
