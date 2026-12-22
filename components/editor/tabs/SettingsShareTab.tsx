"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
  Unlock,
  Upload,
  Trash2,
  Share2,
  Globe,
} from "lucide-react";
import type { WeddingEditorData } from "@/types/wedding";
import { slugifyVietnamese } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SettingsShareTabProps {
  wedding: WeddingEditorData;
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

export function SettingsShareTab({ wedding, onChange }: SettingsShareTabProps) {
  const [slugInput, setSlugInput] = useState(wedding.slug);
  const [slugStatus, setSlugStatus] = useState<{
    state: "unchanged" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ state: "unchanged" });

  const [newPassword, setNewPassword] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const normalized = slugifyVietnamese(slugInput);
    if (!normalized || normalized === wedding.slug) {
      setSlugStatus({ state: "unchanged" });
      return;
    }

    setSlugStatus({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/weddings/check-slug?slug=${encodeURIComponent(
            normalized
          )}&excludeId=${encodeURIComponent(wedding.id)}`
        );
        const data = await res.json();
        if (data.available) {
          setSlugStatus({ state: "available", message: "Đường dẫn khả dụng!" });
        } else {
          setSlugStatus({
            state: "unavailable",
            message: data.reason || "Đường dẫn đã tồn tại.",
          });
        }
      } catch {
        setSlugStatus({ state: "unchanged" });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [slugInput, wedding.slug, wedding.id]);

  async function handleSaveSlug() {
    if (slugStatus.state !== "available") return;
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: slugifyVietnamese(slugInput) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Không thể đổi slug." });
        return;
      }
      onChange((prev) => ({ ...prev, slug: data.slug }));
      setSlugInput(data.slug);
      setFeedback({ type: "success", text: "Đã cập nhật đường dẫn mới." });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handlePasswordAction(action: "set" | "remove") {
    if (action === "set" && newPassword.length < 4) {
      setFeedback({ type: "error", text: "Mật khẩu tối thiểu 4 ký tự." });
      return;
    }
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passwordAction: action,
          ...(action === "set" ? { password: newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Không thể cập nhật mật khẩu.",
        });
        return;
      }
      onChange((prev) => ({ ...prev, hasPassword: data.hasPassword }));
      setNewPassword("");
      setFeedback({
        type: "success",
        text:
          action === "set"
            ? "Đã bật mật khẩu bảo vệ thiệp."
            : "Đã gỡ mật khẩu bảo vệ thiệp.",
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleUploadOgImage(file: File | undefined) {
    if (!file) return;
    setUploadingOg(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "og");
      const res = await fetch("/api/uploads/image", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.files?.[0]?.url) {
        onChange((prev) => ({
          ...prev,
          ogConfig: { ...prev.ogConfig, imageUrl: data.files[0].url },
        }));
      }
    } finally {
      setUploadingOg(false);
    }
  }

  const ogTitlePreview =
    wedding.ogConfig.title ||
    `Thiệp cưới ${wedding.coupleInfo.groomShortName} & ${wedding.coupleInfo.brideShortName}`;
  const ogDescPreview =
    wedding.ogConfig.description ||
    "Trân trọng kính mời bạn đến chung vui trong ngày trọng đại của chúng mình.";
  const ogImgPreview = wedding.ogConfig.imageUrl || wedding.coupleInfo.heroImage;

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 1. Slug */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-rose-600" />
          Đường dẫn thiệp cưới (Slug)
        </h3>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center">
            <span className="inline-flex h-10 items-center rounded-l-lg border border-r-0 border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-500">
              /
            </span>
            <Input
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value.toLowerCase())}
              className="rounded-l-none font-mono text-xs"
            />
          </div>
          <Button
            type="button"
            size="sm"
            disabled={slugStatus.state !== "available" || savingSettings}
            onClick={handleSaveSlug}
          >
            Đổi link
          </Button>
        </div>

        <div className="min-h-[18px] text-xs">
          {slugStatus.state === "checking" && (
            <span className="text-zinc-500 inline-flex items-center gap-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang kiểm tra...
            </span>
          )}
          {slugStatus.state === "available" && (
            <span className="text-emerald-600 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {slugStatus.message}
            </span>
          )}
          {slugStatus.state === "unavailable" && (
            <span className="text-red-600 inline-flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" />
              {slugStatus.message}
            </span>
          )}
        </div>
      </div>

      {/* 2. Password Protection */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
            {wedding.hasPassword ? (
              <Lock className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <Unlock className="w-3.5 h-3.5 text-zinc-400" />
            )}
            Bảo vệ thiệp bằng mật khẩu
          </h3>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
              wedding.hasPassword
                ? "bg-amber-50 text-amber-700"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {wedding.hasPassword ? "Đang bật" : "Công khai"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="password"
            placeholder={
              wedding.hasPassword
                ? "Nhập mật khẩu mới để thay đổi..."
                : "Đặt mật khẩu xem thiệp (tối thiểu 4 ký tự)"
            }
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button
            type="button"
            size="sm"
            disabled={savingSettings || newPassword.length < 4}
            onClick={() => handlePasswordAction("set")}
          >
            Đặt mật khẩu
          </Button>
        </div>

        {wedding.hasPassword && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-red-600 hover:bg-red-50"
            disabled={savingSettings}
            onClick={() => handlePasswordAction("remove")}
          >
            Gỡ bỏ mật khẩu (Mở công khai)
          </Button>
        )}
      </div>

      {/* 3. Open Graph for Zalo / Messenger */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
          <Share2 className="w-3.5 h-3.5 text-rose-600" />
          Cấu hình chia sẻ Zalo &amp; Messenger (Open Graph)
        </h3>

        <div className="space-y-1.5">
          <Label>Tiêu đề hiển thị khi gửi link (OG Title)</Label>
          <Input
            value={wedding.ogConfig.title}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                ogConfig: { ...prev.ogConfig, title: e.target.value },
              }))
            }
            placeholder="Thiệp cưới Minh Khang & Ngọc Hà"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Mô tả ngắn (OG Description)</Label>
          <Textarea
            rows={2}
            value={wedding.ogConfig.description}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                ogConfig: { ...prev.ogConfig, description: e.target.value },
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label>Ảnh Thumbnail chia sẻ (Tỷ lệ 1.91:1 — 1200×630px)</Label>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer">
              {uploadingOg ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {wedding.ogConfig.imageUrl
                ? "Đổi ảnh Thumbnail Open Graph"
                : "Tải ảnh Thumbnail Open Graph"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleUploadOgImage(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {wedding.ogConfig.imageUrl && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 text-red-600 border-red-200 hover:bg-red-50"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    ogConfig: { ...prev.ogConfig, imageUrl: "" },
                  }))
                }
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa ảnh
              </Button>
            )}
          </div>
        </div>

        {/* Zalo Link Preview Simulation */}
        <div className="pt-2">
          <p className="text-[11px] font-medium text-zinc-500 mb-2">
            Mô phỏng hiển thị khi dán link vào Zalo:
          </p>
          <div className="max-w-xs rounded-xl border border-blue-200/80 bg-blue-50/40 overflow-hidden shadow-xs">
            <div className="aspect-[1.91/1] bg-zinc-200 flex items-center justify-center overflow-hidden">
              {ogImgPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ogImgPreview}
                  alt="OG Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] text-zinc-500">
                  Chưa có ảnh thumbnail
                </span>
              )}
            </div>
            <div className="p-3 bg-white">
              <p className="text-xs font-semibold text-zinc-900 line-clamp-1">
                {ogTitlePreview}
              </p>
              <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">
                {ogDescPreview}
              </p>
              <p className="text-[10px] text-blue-600 font-mono mt-1.5 truncate">
                thiepcuoi.vn/{wedding.slug}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
