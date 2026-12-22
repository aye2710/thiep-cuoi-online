"use client";

import { useRef, useState } from "react";
import {
  Music,
  Play,
  Pause,
  Upload,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  Landmark,
} from "lucide-react";
import type {
  BankAccountDTO,
  SystemMusicDTO,
  WeddingEditorData,
} from "@/types/wedding";
import { VIETNAM_BANKS, buildVietQrUrl } from "@/lib/vietqr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface MusicBankTabProps {
  wedding: WeddingEditorData;
  systemMusic: SystemMusicDTO[];
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

export function MusicBankTab({
  wedding,
  systemMusic,
  onChange,
}: MusicBankTabProps) {
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingTrackUrl, setPlayingTrackUrl] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [error, setError] = useState("");

  // Bank form state
  const [bankFormOpen, setBankFormOpen] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [side, setSide] = useState<"GROOM" | "BRIDE">("GROOM");
  const [bankCode, setBankCode] = useState("VCB");
  const [bankName, setBankName] = useState("Vietcombank");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [defaultMessage, setDefaultMessage] = useState("Chuc mung hanh phuc");
  const [customQrUrl, setCustomQrUrl] = useState("");
  const [uploadingQr, setUploadingQr] = useState(false);
  const [savingBank, setSavingBank] = useState(false);

  const m = wedding.musicConfig;

  function togglePreviewTrack(url: string) {
    const audio = previewAudioRef.current;
    if (!audio) return;
    if (playingTrackUrl === url) {
      audio.pause();
      setPlayingTrackUrl(null);
    } else {
      audio.src = url;
      audio
        .play()
        .then(() => setPlayingTrackUrl(url))
        .catch(() => setPlayingTrackUrl(null));
    }
  }

  async function handleUploadMp3(file: File | undefined) {
    if (!file) return;
    setUploadingAudio(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/uploads/audio", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải tệp MP3.");
        return;
      }
      onChange((prev) => ({
        ...prev,
        musicConfig: {
          ...prev.musicConfig,
          enabled: true,
          source: "custom",
          systemMusicId: null,
          url: data.url,
          title: data.title,
        },
      }));
    } finally {
      setUploadingAudio(false);
    }
  }

  function openNewBank(defaultSide: "GROOM" | "BRIDE") {
    setEditingBankId(null);
    setSide(defaultSide);
    setBankCode("VCB");
    setBankName("Vietcombank");
    setAccountNumber("");
    setAccountName("");
    setDefaultMessage("Chuc mung hanh phuc");
    setCustomQrUrl("");
    setBankFormOpen(true);
  }

  function openEditBank(b: BankAccountDTO) {
    setEditingBankId(b.id);
    setSide(b.side);
    setBankCode(b.bankCode);
    setBankName(b.bankName);
    setAccountNumber(b.accountNumber);
    setAccountName(b.accountName);
    setDefaultMessage(b.defaultMessage || "");
    setCustomQrUrl(b.customQrUrl || "");
    setBankFormOpen(true);
  }

  async function handleUploadCustomQr(file: File | undefined) {
    if (!file) return;
    setUploadingQr(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "qr");
      const res = await fetch("/api/uploads/image", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.files?.[0]?.url) {
        setCustomQrUrl(data.files[0].url);
      }
    } finally {
      setUploadingQr(false);
    }
  }

  async function handleSaveBank(e: React.FormEvent) {
    e.preventDefault();
    setSavingBank(true);
    setError("");
    try {
      const url = editingBankId
        ? `/api/weddings/${wedding.id}/banks/${editingBankId}`
        : `/api/weddings/${wedding.id}/banks`;
      const res = await fetch(url, {
        method: editingBankId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          side,
          bankCode,
          bankName,
          accountNumber,
          accountName,
          defaultMessage: defaultMessage || null,
          customQrUrl: customQrUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu tài khoản.");
        return;
      }
      const saved: BankAccountDTO = data.bank;
      onChange((prev) => ({
        ...prev,
        bankAccounts: editingBankId
          ? prev.bankAccounts.map((b) => (b.id === saved.id ? saved : b))
          : [...prev.bankAccounts, saved],
      }));
      setBankFormOpen(false);
    } finally {
      setSavingBank(false);
    }
  }

  async function handleDeleteBank(bankId: string) {
    if (!window.confirm("Xóa tài khoản mừng cưới này?")) return;
    const res = await fetch(`/api/weddings/${wedding.id}/banks/${bankId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onChange((prev) => ({
        ...prev,
        bankAccounts: prev.bankAccounts.filter((b) => b.id !== bankId),
      }));
    }
  }

  const liveQrPreview =
    customQrUrl.trim() ||
    buildVietQrUrl({
      bankCode,
      accountNumber,
      accountName,
      addInfo: defaultMessage,
      template: "compact2",
    });

  return (
    <div className="space-y-6">
      <audio
        ref={previewAudioRef}
        onEnded={() => setPlayingTrackUrl(null)}
        className="hidden"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* 1. Music Section */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-rose-600" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                Nhạc nền thiệp cưới
              </h3>
              <p className="text-[11px] text-zinc-500">
                Tự phát sau khi khách chạm mở phong bì (tương thích iOS &amp; Zalo)
              </p>
            </div>
          </div>
          <Switch
            checked={m.enabled}
            onCheckedChange={(enabled) =>
              onChange((prev) => ({
                ...prev,
                musicConfig: { ...prev.musicConfig, enabled },
              }))
            }
          />
        </div>

        {m.enabled && (
          <div className="space-y-3 pt-2 border-t border-zinc-100">
            <div className="space-y-1.5">
              <Label>Kho nhạc hệ thống</Label>
              {systemMusic.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  Chưa có nhạc hệ thống. Bạn có thể tải tệp MP3 riêng bên dưới.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {systemMusic.map((track) => {
                    const selected =
                      m.source === "system" && m.url === track.url;
                    const playing = playingTrackUrl === track.url;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                          selected
                            ? "border-rose-500 bg-rose-50/50"
                            : "border-zinc-200 bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              musicConfig: {
                                ...prev.musicConfig,
                                enabled: true,
                                source: "system",
                                systemMusicId: track.id,
                                url: track.url,
                                title: track.title,
                              },
                            }))
                          }
                          className="flex-1 text-left cursor-pointer"
                        >
                          <p className="font-medium text-zinc-900">
                            {track.title}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {track.artist || "Nhạc cưới"}
                            {track.category ? ` · ${track.category}` : ""}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePreviewTrack(track.url)}
                          className="rounded-full p-1.5 border border-zinc-200 hover:bg-zinc-100 cursor-pointer"
                          title={playing ? "Dừng nghe thử" : "Nghe thử"}
                        >
                          {playing ? (
                            <Pause className="w-3.5 h-3.5 text-rose-600" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-zinc-700" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-zinc-800">
                  Hoặc tải nhạc MP3 của riêng bạn
                </p>
                {m.source === "custom" && m.title && (
                  <p className="text-[11px] text-emerald-600 mt-0.5">
                    Đang dùng: {m.title}
                  </p>
                )}
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer">
                {uploadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Tải file MP3
                <input
                  type="file"
                  accept="audio/mpeg,.mp3"
                  className="hidden"
                  onChange={(e) => handleUploadMp3(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* 2. Bank Accounts / VietQR */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-rose-600" />
              Hộp mừng cưới (VietQR)
            </h3>
            <p className="text-xs text-zinc-500">
              Tách biệt Nhà trai &amp; Nhà gái, tự động sinh mã VietQR chuẩn.
            </p>
          </div>
          {!bankFormOpen && (
            <Button size="sm" onClick={() => openNewBank("GROOM")}>
              <Plus className="w-3.5 h-3.5" />
              Thêm tài khoản
            </Button>
          )}
        </div>

        {bankFormOpen && (
          <form
            onSubmit={handleSaveBank}
            className="rounded-xl border border-rose-200 bg-rose-50/30 p-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-2">
              {(["GROOM", "BRIDE"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                    side === s
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-zinc-200 bg-white text-zinc-700"
                  }`}
                >
                  {s === "GROOM" ? "Nhà Trai" : "Nhà Gái"}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label>Ngân hàng *</Label>
              <select
                value={bankCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setBankCode(code);
                  const found = VIETNAM_BANKS.find((b) => b.code === code);
                  if (found) setBankName(found.shortName);
                }}
                className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
              >
                {VIETNAM_BANKS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.shortName} ({b.code}) — {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Số tài khoản *</Label>
                <Input
                  required
                  placeholder="0123456789"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Chủ tài khoản *</Label>
                <Input
                  required
                  placeholder="NGUYEN MINH KHANG"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Nội dung chuyển khoản gợi ý</Label>
              <Input
                placeholder="Chuc mung hanh phuc"
                value={defaultMessage}
                onChange={(e) => setDefaultMessage(e.target.value)}
              />
            </div>

            {/* Live VietQR preview */}
            {liveQrPreview && (
              <div className="rounded-xl border border-zinc-200 bg-white p-3 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={liveQrPreview}
                  alt="VietQR Preview"
                  className="w-24 h-24 rounded-lg object-contain border border-zinc-100"
                />
                <div className="text-xs space-y-1.5">
                  <p className="font-semibold text-zinc-800">
                    Xem trước mã VietQR tự động
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Hoặc tải lên ảnh QR cá nhân nếu muốn thay thế:
                  </p>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium hover:bg-zinc-100 cursor-pointer">
                      {uploadingQr ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      Tải QR riêng
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadCustomQr(e.target.files?.[0])
                        }
                      />
                    </label>
                    {customQrUrl && (
                      <button
                        type="button"
                        onClick={() => setCustomQrUrl("")}
                        className="text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        Dùng VietQR tự động
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setBankFormOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" size="sm" disabled={savingBank}>
                {savingBank && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingBankId ? "Cập nhật" : "Lưu tài khoản"}
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {wedding.bankAccounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-xl border border-zinc-200 bg-white p-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    acc.customQrUrl ||
                    buildVietQrUrl({
                      bankCode: acc.bankCode,
                      accountNumber: acc.accountNumber,
                      accountName: acc.accountName,
                      addInfo: acc.defaultMessage || undefined,
                    })
                  }
                  alt="QR"
                  className="w-12 h-12 rounded-lg border border-zinc-100 object-contain shrink-0"
                />
                <div className="min-w-0 text-xs">
                  <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 mb-0.5">
                    {acc.side === "GROOM" ? "Nhà Trai" : "Nhà Gái"}
                  </span>
                  <p className="font-semibold text-zinc-900 truncate">
                    {acc.bankName} · {acc.accountNumber}
                  </p>
                  <p className="text-zinc-500 truncate">{acc.accountName}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => openEditBank(acc)}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-600 hover:bg-red-50"
                  onClick={() => handleDeleteBank(acc.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
