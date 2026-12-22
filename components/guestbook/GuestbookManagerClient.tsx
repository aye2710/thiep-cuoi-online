"use client";

import { useMemo, useState } from "react";
import {
  MessageSquareHeart,
  Check,
  EyeOff,
  Trash2,
  Download,
  Search,
  ShieldCheck,
  Loader2,
  Clock,
} from "lucide-react";
import type { GuestbookEntryDTO, GuestbookStatusDTO } from "@/types/crm";
import { WeddingWorkspaceNav } from "@/components/dashboard/WeddingWorkspaceNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface GuestbookManagerClientProps {
  wedding: {
    id: string;
    title: string;
    slug: string;
    guestbookModeration: boolean;
  };
  initialEntries: GuestbookEntryDTO[];
}

const STATUS_BADGE: Record<
  GuestbookStatusDTO,
  { label: string; variant: "success" | "warning" | "muted" }
> = {
  APPROVED: { label: "Đang hiển thị", variant: "success" },
  PENDING: { label: "Chờ duyệt", variant: "warning" },
  HIDDEN: { label: "Đã ẩn", variant: "muted" },
};

export function GuestbookManagerClient({
  wedding,
  initialEntries,
}: GuestbookManagerClientProps) {
  const [entries, setEntries] = useState<GuestbookEntryDTO[]>(initialEntries);
  const [moderationEnabled, setModerationEnabled] = useState(
    wedding.guestbookModeration
  );
  const [savingModeration, setSavingModeration] = useState(false);

  const [statusFilter, setStatusFilter] = useState<"ALL" | GuestbookStatusDTO>(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  const counts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let hidden = 0;
    for (const e of entries) {
      if (e.status === "APPROVED") approved++;
      else if (e.status === "PENDING") pending++;
      else hidden++;
    }
    return { total: entries.length, approved, pending, hidden };
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (q) {
        const text = `${e.guestName} ${e.message}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [entries, statusFilter, search]);

  async function handleToggleModeration(checked: boolean) {
    setModerationEnabled(checked);
    setSavingModeration(true);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/crm-settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestbookModeration: checked }),
      });
      if (res.ok) {
        showToast(
          checked
            ? "Đã bật chế độ chờ duyệt lời chúc mới."
            : "Đã tắt chế độ chờ duyệt (lời chúc hiển thị ngay)."
        );
      } else {
        setModerationEnabled(!checked);
      }
    } finally {
      setSavingModeration(false);
    }
  }

  async function handleChangeStatus(
    entryId: string,
    status: GuestbookStatusDTO
  ) {
    setBusyId(entryId);
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/guestbook/${entryId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        setEntries((prev) =>
          prev.map((e) => (e.id === entryId ? data.entry : e))
        );
        showToast(
          status === "APPROVED" ? "Đã duyệt hiển thị lời chúc." : "Đã ẩn lời chúc."
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(entry: GuestbookEntryDTO) {
    const ok = window.confirm(
      `Xóa vĩnh viễn lời chúc của "${entry.guestName}"?`
    );
    if (!ok) return;
    setBusyId(entry.id);
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/guestbook/${entry.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setEntries((prev) => prev.filter((e) => e.id !== entry.id));
        showToast("Đã xóa lời chúc.");
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-16">
      <WeddingWorkspaceNav
        weddingId={wedding.id}
        weddingTitle={wedding.title}
        weddingSlug={wedding.slug}
        active="guestbook"
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Moderation Switch Card */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                Chế độ chờ duyệt lời chúc (Moderation)
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 max-w-xl">
                Khi bật, mọi lời chúc mới khách gửi trên thiệp sẽ vào trạng thái{" "}
                <strong>Chờ duyệt</strong> và chỉ hiển thị công khai sau khi bạn bấm Duyệt.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-zinc-600">
              {moderationEnabled ? "Đang bật chờ duyệt" : "Hiển thị tự động"}
            </span>
            <Switch
              checked={moderationEnabled}
              disabled={savingModeration}
              onCheckedChange={handleToggleModeration}
            />
          </div>
        </div>

        {/* Filter & Export Bar */}
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: `Tất cả (${counts.total})` },
                  { id: "PENDING", label: `Chờ duyệt (${counts.pending})` },
                  { id: "APPROVED", label: `Đang hiển thị (${counts.approved})` },
                  { id: "HIDDEN", label: `Đã ẩn (${counts.hidden})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-rose-600 text-white"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-56">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên hoặc lời chúc..."
                  className="pl-9 h-9 text-xs"
                />
              </div>
              <a href={`/api/weddings/${wedding.id}/guestbook/export`}>
                <Button type="button" variant="outline" size="sm">
                  <Download className="w-3.5 h-3.5" />
                  Xuất Excel
                </Button>
              </a>
            </div>
          </div>

          {/* Entries List */}
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <MessageSquareHeart className="w-9 h-9 text-zinc-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-zinc-700">
                {entries.length === 0
                  ? "Chưa có lời chúc nào được gửi tới thiệp của bạn"
                  : "Không có lời chúc nào khớp với bộ lọc hiện tại"}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Lời chúc từ khách mời trên trang thiệp công khai sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {filtered.map((entry) => {
                const badge = STATUS_BADGE[entry.status];
                const isBusy = busyId === entry.id;

                return (
                  <div
                    key={entry.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-zinc-50/60 transition"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900">
                          {entry.guestName}
                        </span>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <span className="text-[11px] text-zinc-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Intl.DateTimeFormat("vi-VN", {
                            dateStyle: "short",
                            timeStyle: "short",
                          }).format(new Date(entry.createdAt))}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                        {entry.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {entry.status !== "APPROVED" && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleChangeStatus(entry.id, "APPROVED")}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          Duyệt
                        </Button>
                      )}

                      {entry.status !== "HIDDEN" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleChangeStatus(entry.id, "HIDDEN")}
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Ẩn
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-red-600 hover:bg-red-50"
                        disabled={isBusy}
                        onClick={() => handleDelete(entry)}
                        title="Xóa lời chúc"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
