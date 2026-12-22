"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Loader2,
  Check,
  Palette,
  Users,
  Calendar,
  Images,
  Music,
  Settings,
  Eye,
  Edit3,
} from "lucide-react";
import type {
  SystemMusicDTO,
  TemplateDTO,
  WeddingEditorData,
} from "@/types/wedding";
import { Button } from "@/components/ui/button";
import { LivePreviewPane } from "./LivePreviewPane";
import { ThemeLayoutTab } from "./tabs/ThemeLayoutTab";
import { CoupleFamilyTab } from "./tabs/CoupleFamilyTab";
import { EventsTab } from "./tabs/EventsTab";
import { StoryGalleryTab } from "./tabs/StoryGalleryTab";
import { MusicBankTab } from "./tabs/MusicBankTab";
import { SettingsShareTab } from "./tabs/SettingsShareTab";

type EditorTabId =
  | "theme"
  | "couple"
  | "events"
  | "media"
  | "music-bank"
  | "settings";

const TABS: Array<{
  id: EditorTabId;
  label: string;
  shortLabel: string;
  icon: typeof Palette;
}> = [
  { id: "theme", label: "Giao diện & Bố cục", shortLabel: "Giao diện", icon: Palette },
  { id: "couple", label: "Cặp đôi & Gia đình", shortLabel: "Cặp đôi", icon: Users },
  { id: "events", label: "Sự kiện", shortLabel: "Sự kiện", icon: Calendar },
  { id: "media", label: "Câu chuyện & Album", shortLabel: "Album", icon: Images },
  { id: "music-bank", label: "Nhạc & Mừng cưới", shortLabel: "Nhạc & QR", icon: Music },
  { id: "settings", label: "Cài đặt & Chia sẻ", shortLabel: "Cài đặt", icon: Settings },
];

interface WeddingEditorShellProps {
  initialWedding: WeddingEditorData;
  templates: TemplateDTO[];
  systemMusic: SystemMusicDTO[];
}

export function WeddingEditorShell({
  initialWedding,
  templates,
  systemMusic,
}: WeddingEditorShellProps) {
  const [wedding, setWedding] = useState<WeddingEditorData>(initialWedding);
  const [activeTab, setActiveTab] = useState<EditorTabId>("theme");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleChange = useCallback(
    (updater: (prev: WeddingEditorData) => WeddingEditorData) => {
      setWedding((prev) => updater(prev));
      setDirty(true);
      setSaveNotice(null);
      setSaveError(null);
    },
    []
  );

  async function handleSaveAll() {
    setSaving(true);
    setSaveError(null);
    setSaveNotice(null);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: wedding.title,
          status: wedding.status,
          templateId: wedding.templateId,
          envelopeEnabled: wedding.envelopeEnabled,
          themeConfig: wedding.themeConfig,
          coupleInfo: wedding.coupleInfo,
          musicConfig: wedding.musicConfig,
          ogConfig: wedding.ogConfig,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Không thể lưu thay đổi.");
        return;
      }
      setDirty(false);
      setSaveNotice("Đã lưu tất cả thay đổi!");
      setTimeout(() => setSaveNotice(null), 2500);
    } catch {
      setSaveError("Lỗi kết nối khi lưu thiệp.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-50 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 shrink-0 border-b border-zinc-200 bg-white px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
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
              {wedding.title}
            </h1>
            <p className="text-[11px] text-zinc-500 font-mono truncate">
              /{wedding.slug}
            </p>
          </div>
          <nav className="hidden xl:flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 ml-2">
            <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-rose-700 shadow-xs">
              Thiết kế
            </span>
            <Link
              href={`/dashboard/weddings/${wedding.id}/guests`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              Khách mời
            </Link>
            <Link
              href={`/dashboard/weddings/${wedding.id}/guestbook`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              Sổ lưu bút
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Edit/Preview switch */}
          <div className="flex lg:hidden items-center rounded-lg bg-zinc-100 p-0.5">
            <button
              type="button"
              onClick={() => setMobileView("edit")}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                mobileView === "edit"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 inline mr-1" />
              Sửa
            </button>
            <button
              type="button"
              onClick={() => setMobileView("preview")}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                mobileView === "preview"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500"
              }`}
            >
              <Eye className="w-3.5 h-3.5 inline mr-1" />
              Xem
            </button>
          </div>

          <select
            value={wedding.status}
            onChange={(e) =>
              handleChange((prev) => ({
                ...prev,
                status: e.target.value as WeddingEditorData["status"],
              }))
            }
            className="hidden sm:block h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
          >
            <option value="DRAFT">Bản nháp (Draft)</option>
            <option value="PUBLISHED">Phát hành (Published)</option>
            <option value="ARCHIVED">Lưu trữ (Archived)</option>
          </select>

          {saveNotice && (
            <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <Check className="w-3.5 h-3.5" />
              {saveNotice}
            </span>
          )}
          {saveError && (
            <span className="hidden md:inline text-xs text-red-600 font-medium">
              {saveError}
            </span>
          )}

          <Button size="sm" onClick={handleSaveAll} disabled={saving}>
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {dirty ? "Lưu thay đổi *" : "Lưu"}
          </Button>
        </div>
      </header>

      {/* Main 2-Column Split */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel: Tabs + Form */}
        <aside
          className={`w-full lg:w-[520px] xl:w-[560px] shrink-0 border-r border-zinc-200 bg-zinc-50 flex flex-col min-h-0 ${
            mobileView === "preview" ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Tab Bar */}
          <div className="shrink-0 border-b border-zinc-200 bg-white px-2 py-2 overflow-x-auto">
            <div className="grid grid-cols-6 gap-1 min-w-[460px]">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[11px] font-medium transition cursor-pointer ${
                      active
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-full">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {activeTab === "theme" && (
              <ThemeLayoutTab
                wedding={wedding}
                templates={templates}
                onChange={handleChange}
              />
            )}
            {activeTab === "couple" && (
              <CoupleFamilyTab wedding={wedding} onChange={handleChange} />
            )}
            {activeTab === "events" && (
              <EventsTab wedding={wedding} onChange={handleChange} />
            )}
            {activeTab === "media" && (
              <StoryGalleryTab wedding={wedding} onChange={handleChange} />
            )}
            {activeTab === "music-bank" && (
              <MusicBankTab
                wedding={wedding}
                systemMusic={systemMusic}
                onChange={handleChange}
              />
            )}
            {activeTab === "settings" && (
              <SettingsShareTab wedding={wedding} onChange={handleChange} />
            )}
          </div>
        </aside>

        {/* Right Panel: Real-time Live Preview */}
        <section
          className={`flex-1 min-w-0 min-h-0 ${
            mobileView === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <LivePreviewPane wedding={wedding} />
        </section>
      </div>
    </div>
  );
}
