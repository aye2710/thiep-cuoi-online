"use client";

import { useRef, useState } from "react";
import {
  LayoutTemplate,
  Music,
  MessageSquareHeart,
  Plus,
  Trash2,
  Upload,
  Play,
  Pause,
  Loader2,
} from "lucide-react";
import type {
  AdminMusicRow,
  AdminTemplateRow,
  AdminWishRow,
} from "@/types/admin";
import { slugifyVietnamese } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

interface AdminResourcesTabProps {
  templates: AdminTemplateRow[];
  music: AdminMusicRow[];
  wishes: AdminWishRow[];
  onTemplatesChange: (updater: (prev: AdminTemplateRow[]) => AdminTemplateRow[]) => void;
  onMusicChange: (updater: (prev: AdminMusicRow[]) => AdminMusicRow[]) => void;
  onWishesChange: (updater: (prev: AdminWishRow[]) => AdminWishRow[]) => void;
}

export function AdminResourcesTab({
  templates,
  music,
  wishes,
  onTemplatesChange,
  onMusicChange,
  onWishesChange,
}: AdminResourcesTabProps) {
  const [subTab, setSubTab] = useState<"templates" | "music" | "wishes">("templates");
  const [error, setError] = useState("");

  // Template create form
  const [tplName, setTplName] = useState("");
  const [tplSlug, setTplSlug] = useState("");
  const [tplCategory, setTplCategory] = useState("Hiện đại");
  const [tplDesc, setTplDesc] = useState("");
  const [tplThumb, setTplThumb] = useState("");
  const [tplUploading, setTplUploading] = useState(false);
  const [tplSaving, setTplSaving] = useState(false);

  // Music create form
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [musicTitle, setMusicTitle] = useState("");
  const [musicArtist, setMusicArtist] = useState("");
  const [musicCategory, setMusicCategory] = useState("Lãng mạn");
  const [musicUrl, setMusicUrl] = useState("");
  const [musicUploading, setMusicUploading] = useState(false);
  const [musicSaving, setMusicSaving] = useState(false);

  // Wish create form
  const [wishContent, setWishContent] = useState("");
  const [wishCategory, setWishCategory] = useState("Thân mật");
  const [wishSaving, setWishSaving] = useState(false);

  function toggleAudio(url: string) {
    const a = audioRef.current;
    if (!a) return;
    if (playingUrl === url) {
      a.pause();
      setPlayingUrl(null);
    } else {
      a.src = url;
      a.play()
        .then(() => setPlayingUrl(url))
        .catch(() => setPlayingUrl(null));
    }
  }

  async function handleUploadThumb(file: File | undefined) {
    if (!file) return;
    setTplUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "templates");
      const res = await fetch("/api/uploads/image", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.files?.[0]?.url) {
        setTplThumb(data.files[0].url);
      }
    } finally {
      setTplUploading(false);
    }
  }

  async function handleCreateTemplate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setTplSaving(true);
    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tplName,
          slug: tplSlug || slugifyVietnamese(tplName),
          category: tplCategory,
          description: tplDesc,
          thumbnailUrl: tplThumb || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể thêm mẫu giao diện.");
        return;
      }
      onTemplatesChange((prev) => [...prev, data.template]);
      setTplName("");
      setTplSlug("");
      setTplDesc("");
      setTplThumb("");
    } finally {
      setTplSaving(false);
    }
  }

  async function handleToggleTemplateActive(tpl: AdminTemplateRow, isActive: boolean) {
    const res = await fetch(`/api/admin/templates/${tpl.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      onTemplatesChange((prev) =>
        prev.map((t) => (t.id === tpl.id ? data.template : t))
      );
    }
  }

  async function handleDeleteTemplate(tpl: AdminTemplateRow) {
    if (!window.confirm(`Xóa mẫu "${tpl.name}"?`)) return;
    setError("");
    const res = await fetch(`/api/admin/templates/${tpl.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Không thể xóa mẫu này.");
      return;
    }
    onTemplatesChange((prev) => prev.filter((t) => t.id !== tpl.id));
  }

  async function handleUploadMusicFile(file: File | undefined) {
    if (!file) return;
    setMusicUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/uploads/audio", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.url) {
        setMusicUrl(data.url);
        if (!musicTitle) setMusicTitle(data.title || "");
      }
    } finally {
      setMusicUploading(false);
    }
  }

  async function handleCreateMusic(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMusicSaving(true);
    try {
      const res = await fetch("/api/admin/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: musicTitle,
          artist: musicArtist || null,
          category: musicCategory || null,
          url: musicUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể thêm nhạc.");
        return;
      }
      onMusicChange((prev) => [data.track, ...prev]);
      setMusicTitle("");
      setMusicArtist("");
      setMusicUrl("");
    } finally {
      setMusicSaving(false);
    }
  }

  async function handleToggleMusicActive(track: AdminMusicRow, isActive: boolean) {
    const res = await fetch(`/api/admin/music/${track.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      onMusicChange((prev) =>
        prev.map((m) => (m.id === track.id ? data.track : m))
      );
    }
  }

  async function handleDeleteMusic(track: AdminMusicRow) {
    if (!window.confirm(`Xóa bài nhạc "${track.title}"?`)) return;
    const res = await fetch(`/api/admin/music/${track.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onMusicChange((prev) => prev.filter((m) => m.id !== track.id));
    }
  }

  async function handleCreateWish(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setWishSaving(true);
    try {
      const res = await fetch("/api/admin/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: wishContent,
          category: wishCategory || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể thêm câu chúc mẫu.");
        return;
      }
      onWishesChange((prev) => [data.wish, ...prev]);
      setWishContent("");
    } finally {
      setWishSaving(false);
    }
  }

  async function handleToggleWishActive(w: AdminWishRow, isActive: boolean) {
    const res = await fetch(`/api/admin/wishes/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      onWishesChange((prev) => prev.map((i) => (i.id === w.id ? data.wish : i)));
    }
  }

  async function handleDeleteWish(w: AdminWishRow) {
    if (!window.confirm("Xóa câu chúc mẫu này?")) return;
    const res = await fetch(`/api/admin/wishes/${w.id}`, { method: "DELETE" });
    if (res.ok) {
      onWishesChange((prev) => prev.filter((i) => i.id !== w.id));
    }
  }

  return (
    <div className="space-y-4">
      <audio
        ref={audioRef}
        onEnded={() => setPlayingUrl(null)}
        className="hidden"
      />

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-zinc-200/70 p-1 w-fit">
        <button
          type="button"
          onClick={() => setSubTab("templates")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            subTab === "templates"
              ? "bg-white text-zinc-900 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          Templates ({templates.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("music")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            subTab === "music"
              ? "bg-white text-zinc-900 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <Music className="w-3.5 h-3.5" />
          Kho nhạc nền ({music.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("wishes")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            subTab === "wishes"
              ? "bg-white text-zinc-900 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <MessageSquareHeart className="w-3.5 h-3.5" />
          Câu chúc mẫu ({wishes.length})
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* 1. TEMPLATES */}
      {subTab === "templates" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form
            onSubmit={handleCreateTemplate}
            className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 h-fit"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Thêm mẫu giao diện mới
            </h3>
            <div className="space-y-1">
              <Label>Tên mẫu *</Label>
              <Input
                required
                value={tplName}
                onChange={(e) => {
                  setTplName(e.target.value);
                  if (!tplSlug) setTplSlug(slugifyVietnamese(e.target.value));
                }}
                placeholder="VD: Luxury Gold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Slug *</Label>
                <Input
                  required
                  value={tplSlug}
                  onChange={(e) => setTplSlug(e.target.value.toLowerCase())}
                  placeholder="luxury-gold"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label>Phân loại</Label>
                <Input
                  value={tplCategory}
                  onChange={(e) => setTplCategory(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Mô tả ngắn</Label>
              <Textarea
                rows={2}
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Ảnh preview</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={tplThumb}
                  onChange={(e) => setTplThumb(e.target.value)}
                  placeholder="/uploads/..."
                  className="text-xs"
                />
                <label className="inline-flex h-10 items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-medium hover:bg-zinc-100 cursor-pointer shrink-0">
                  {tplUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Tải ảnh
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadThumb(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <Button type="submit" size="sm" className="w-full" disabled={tplSaving}>
              {tplSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Thêm Template
            </Button>
          </form>

          <div className="lg:col-span-2 space-y-2.5">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-900">
                    {tpl.name}{" "}
                    <span className="font-mono text-[11px] font-normal text-zinc-400">
                      ({tpl.slug})
                    </span>
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                    {tpl.description || "Không có mô tả"}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Phân loại: {tpl.category || "—"} · Đang dùng bởi{" "}
                    <strong>{tpl.usageCount}</strong> thiệp
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2 text-xs text-zinc-600">
                    <span>{tpl.isActive ? "Đang bật" : "Đã ẩn"}</span>
                    <Switch
                      checked={tpl.isActive}
                      onCheckedChange={(v) => handleToggleTemplateActive(tpl, v)}
                    />
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-red-600 hover:bg-red-50"
                    onClick={() => handleDeleteTemplate(tpl)}
                    title="Xóa mẫu"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SYSTEM MUSIC */}
      {subTab === "music" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form
            onSubmit={handleCreateMusic}
            className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 h-fit"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Thêm nhạc nền mặc định
            </h3>
            <div className="space-y-1">
              <Label>Tên bài hát *</Label>
              <Input
                required
                value={musicTitle}
                onChange={(e) => setMusicTitle(e.target.value)}
                placeholder="VD: Beautiful In White (Piano)"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Nghệ sĩ</Label>
                <Input
                  value={musicArtist}
                  onChange={(e) => setMusicArtist(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Thể loại</Label>
                <Input
                  value={musicCategory}
                  onChange={(e) => setMusicCategory(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>File MP3 hoặc URL *</Label>
              <div className="flex items-center gap-2">
                <Input
                  required
                  value={musicUrl}
                  onChange={(e) => setMusicUrl(e.target.value)}
                  placeholder="https://... hoặc tải MP3"
                  className="text-xs"
                />
                <label className="inline-flex h-10 items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-medium hover:bg-zinc-100 cursor-pointer shrink-0">
                  {musicUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  MP3
                  <input
                    type="file"
                    accept="audio/mpeg,.mp3"
                    className="hidden"
                    onChange={(e) => handleUploadMusicFile(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <Button type="submit" size="sm" className="w-full" disabled={musicSaving}>
              {musicSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Thêm bài nhạc
            </Button>
          </form>

          <div className="lg:col-span-2 space-y-2.5">
            {music.map((track) => (
              <div
                key={track.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleAudio(track.url)}
                    className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 shrink-0 cursor-pointer"
                  >
                    {playingUrl === track.url ? (
                      <Pause className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Play className="w-4 h-4 text-zinc-700" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {track.artist || "—"} · {track.category || "Chung"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Switch
                    checked={track.isActive}
                    onCheckedChange={(v) => handleToggleMusicActive(track, v)}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-red-600 hover:bg-red-50"
                    onClick={() => handleDeleteMusic(track)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. SYSTEM WISHES */}
      {subTab === "wishes" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form
            onSubmit={handleCreateWish}
            className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 h-fit"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Thêm câu chúc gợi ý
            </h3>
            <div className="space-y-1">
              <Label>Phân loại</Label>
              <Input
                value={wishCategory}
                onChange={(e) => setWishCategory(e.target.value)}
                placeholder="VD: Thân mật, Truyền thống, Bạn bè..."
              />
            </div>
            <div className="space-y-1">
              <Label>Nội dung câu chúc *</Label>
              <Textarea
                required
                rows={3}
                value={wishContent}
                onChange={(e) => setWishContent(e.target.value)}
                placeholder="Chúc hai bạn trăm năm hạnh phúc..."
              />
            </div>
            <Button type="submit" size="sm" className="w-full" disabled={wishSaving}>
              {wishSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Thêm câu chúc mẫu
            </Button>
          </form>

          <div className="lg:col-span-2 space-y-2.5">
            {wishes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
                Chưa có câu chúc tùy chỉnh trong DB (hệ thống đang dùng 6 câu chúc mặc định). Thêm câu chúc ở bên trái để tùy biến.
              </div>
            ) : (
              wishes.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 mb-1">
                      {w.category || "Chung"}
                    </span>
                    <p className="text-sm text-zinc-800">{w.content}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Switch
                      checked={w.isActive}
                      onCheckedChange={(v) => handleToggleWishActive(w, v)}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteWish(w)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
