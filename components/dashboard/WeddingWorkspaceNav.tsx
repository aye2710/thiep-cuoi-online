"use client";

import Link from "next/link";
import { ArrowLeft, Edit3, Users, MessageSquareHeart } from "lucide-react";

interface WeddingWorkspaceNavProps {
  weddingId: string;
  weddingTitle: string;
  weddingSlug: string;
  active: "edit" | "guests" | "guestbook";
  rightSlot?: React.ReactNode;
}

export function WeddingWorkspaceNav({
  weddingId,
  weddingTitle,
  weddingSlug,
  active,
  rightSlot,
}: WeddingWorkspaceNavProps) {
  const items = [
    {
      id: "edit" as const,
      label: "Thiết kế thiệp",
      href: `/dashboard/weddings/${weddingId}/edit`,
      icon: Edit3,
    },
    {
      id: "guests" as const,
      label: "Khách mời & RSVP",
      href: `/dashboard/weddings/${weddingId}/guests`,
      icon: Users,
    },
    {
      id: "guestbook" as const,
      label: "Sổ lưu bút",
      href: `/dashboard/weddings/${weddingId}/guestbook`,
      icon: MessageSquareHeart,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-zinc-900 truncate">
              {weddingTitle}
            </h1>
            <p className="text-[11px] text-zinc-500 font-mono truncate">
              /{weddingSlug}
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
    </header>
  );
}
