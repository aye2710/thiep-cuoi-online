"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Copy,
  Check,
  Edit3,
  Trash2,
  Loader2,
  UserPlus,
  Upload,
  Download,
} from "lucide-react";
import type { GuestDTO, GuestStatusDTO, RsvpStatusDTO } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface GuestTableProps {
  weddingId: string;
  slug: string;
  baseUrl: string;
  guests: GuestDTO[];
  onAddClick: () => void;
  onImportClick: () => void;
  onEditClick: (guest: GuestDTO) => void;
  onGuestUpdated: (guest: GuestDTO) => void;
  onGuestDeleted: (guestId: string) => void;
}

const SEND_STATUS_META: Record<
  GuestStatusDTO,
  { label: string; variant: "muted" | "default" | "warning" | "success" }
> = {
  NOT_SENT: { label: "Chưa gửi", variant: "muted" },
  SENT: { label: "Đã gửi", variant: "default" },
  OPENED: { label: "Đã mở", variant: "warning" },
  RESPONDED: { label: "Đã phản hồi", variant: "success" },
};

export function GuestTable({
  weddingId,
  slug,
  baseUrl,
  guests,
  onAddClick,
  onImportClick,
  onEditClick,
  onGuestUpdated,
  onGuestDeleted,
}: GuestTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rsvpFilter, setRsvpFilter] = useState("ALL");

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests.filter((g) => {
      if (statusFilter !== "ALL" && g.status !== statusFilter) return false;
      if (rsvpFilter !== "ALL" && g.rsvpStatus !== rsvpFilter) return false;
      if (q) {
        const hay = [
          g.salutation,
          g.name,
          g.companion ?? "",
          g.uniqueCode,
          g.note ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [guests, search, statusFilter, rsvpFilter]);

  async function handleCopyLink(guest: GuestDTO) {
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const personalLink = `${cleanBase}/${slug}?g=${guest.uniqueCode}`;

    try {
      await navigator.clipboard.writeText(personalLink);
      setCopiedId(guest.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt("Sao chép link thiệp cá nhân:", personalLink);
    }

    // Tự động chuyển trạng thái từ NOT_SENT -> SENT
    if (guest.status === "NOT_SENT") {
      try {
        const res = await fetch(`/api/weddings/${weddingId}/guests/${guest.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "SENT" }),
        });
        if (res.ok) {
          const data = await res.json();
          onGuestUpdated(data.guest);
        }
      } catch {
        // ignore network hiccup on auto-status
      }
    }
  }

  async function handleInlineRsvpChange(
    guest: GuestDTO,
    patch: { rsvpStatus?: RsvpStatusDTO; attendingCount?: number }
  ) {
    setUpdatingId(guest.id);
    try {
      const nextRsvp = patch.rsvpStatus ?? guest.rsvpStatus;
      const nextCount =
        patch.attendingCount !== undefined
          ? patch.attendingCount
          : nextRsvp === "ATTENDING"
            ? Math.max(1, guest.attendingCount || 1)
            : 0;

      const res = await fetch(`/api/weddings/${weddingId}/guests/${guest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rsvpStatus: nextRsvp,
          attendingCount: nextCount,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onGuestUpdated(data.guest);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(guest: GuestDTO) {
    const ok = window.confirm(
      `Xóa khách mời "${guest.salutation} ${guest.name}"?`
    );
    if (!ok) return;
    setDeletingId(guest.id);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/guests/${guest.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onGuestDeleted(guest.id);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-zinc-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Danh sách khách mời ({filtered.length}/{guests.length})
            </h2>
            <p className="text-xs text-zinc-500">
              Bấm &ldquo;Copy link thiệp&rdquo; để sao chép đường dẫn cá nhân cho từng khách và tự đánh dấu Đã gửi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={onAddClick}>
              <UserPlus className="w-3.5 h-3.5" />
              Thêm khách
            </Button>
            <Button size="sm" variant="outline" onClick={onImportClick}>
              <Upload className="w-3.5 h-3.5" />
              Import Excel
            </Button>
            <a href={`/api/weddings/${weddingId}/guests/export`}>
              <Button size="sm" variant="outline" type="button">
                <Download className="w-3.5 h-3.5" />
                Export Excel
              </Button>
            </a>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, mã khách, ghi chú..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800"
          >
            <option value="ALL">Mọi trạng thái gửi</option>
            <option value="NOT_SENT">Chưa gửi</option>
            <option value="SENT">Đã gửi</option>
            <option value="OPENED">Đã mở thiệp</option>
            <option value="RESPONDED">Đã phản hồi</option>
          </select>

          <select
            value={rsvpFilter}
            onChange={(e) => setRsvpFilter(e.target.value)}
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800"
          >
            <option value="ALL">Mọi trạng thái RSVP</option>
            <option value="PENDING">Chưa phản hồi</option>
            <option value="ATTENDING">Sẽ tham dự</option>
            <option value="MAYBE">Cân nhắc</option>
            <option value="DECLINED">Không tham dự</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center text-xs text-zinc-500">
          {guests.length === 0
            ? 'Chưa có khách mời nào. Hãy bấm "Thêm khách" hoặc "Import Excel" để bắt đầu.'
            : "Không tìm thấy khách mời phù hợp với bộ lọc hiện tại."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Khách mời &amp; Mã</th>
                <th className="px-3 py-3">Trạng thái</th>
                <th className="px-3 py-3">Cập nhật hộ RSVP</th>
                <th className="px-3 py-3">Số người</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((g) => {
                const statusMeta = SEND_STATUS_META[g.status];
                const isCopied = copiedId === g.id;
                const isUpdating = updatingId === g.id;

                return (
                  <tr key={g.id} className="hover:bg-zinc-50/70 transition">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-zinc-900">
                        <span className="text-rose-600">{g.salutation}</span>{" "}
                        {g.name}
                        {g.companion && (
                          <span className="font-normal text-zinc-500">
                            {" "}
                            {g.companion}
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-400">
                        <span className="font-mono bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded">
                          ?g={g.uniqueCode}
                        </span>
                        {g.note && (
                          <span className="truncate max-w-[240px]" title={g.note}>
                            · {g.note}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                    </td>

                    {/* Inline RSVP update */}
                    <td className="px-3 py-3">
                      <select
                        disabled={isUpdating}
                        value={g.rsvpStatus}
                        onChange={(e) =>
                          handleInlineRsvpChange(g, {
                            rsvpStatus: e.target.value as RsvpStatusDTO,
                          })
                        }
                        className={`h-8 rounded-lg border px-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/30 ${
                          g.rsvpStatus === "ATTENDING"
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : g.rsvpStatus === "DECLINED"
                              ? "border-red-200 bg-red-50 text-red-700"
                              : g.rsvpStatus === "MAYBE"
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : "border-zinc-200 bg-white text-zinc-600"
                        }`}
                      >
                        <option value="PENDING">Chưa phản hồi</option>
                        <option value="ATTENDING">Sẽ tham dự</option>
                        <option value="MAYBE">Cân nhắc</option>
                        <option value="DECLINED">Không tham dự</option>
                      </select>
                    </td>

                    {/* Inline attendingCount */}
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        disabled={isUpdating || g.rsvpStatus !== "ATTENDING"}
                        value={g.rsvpStatus === "ATTENDING" ? g.attendingCount : 0}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10);
                          if (!Number.isNaN(n) && n >= 1 && n <= 30) {
                            handleInlineRsvpChange(g, { attendingCount: n });
                          }
                        }}
                        className="w-16 h-8 rounded-lg border border-zinc-200 bg-white px-2 text-center text-xs font-semibold text-zinc-900 disabled:bg-zinc-50 disabled:text-zinc-400"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={isCopied ? "secondary" : "default"}
                          className="h-8 px-2.5 text-xs"
                          onClick={() => handleCopyLink(g)}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Đã copy!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy link thiệp
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onEditClick(g)}
                          title="Chỉnh sửa chi tiết"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:bg-red-50"
                          disabled={deletingId === g.id}
                          onClick={() => handleDelete(g)}
                          title="Xóa khách"
                        >
                          {deletingId === g.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
