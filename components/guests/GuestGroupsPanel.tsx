"use client";

import { useState } from "react";
import {
  FolderKanban,
  Plus,
  Edit3,
  Trash2,
  Loader2,
  Calendar,
  Landmark,
} from "lucide-react";
import type { GuestGroupDTO, WeddingEventSummaryDTO } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface GuestGroupsPanelProps {
  weddingId: string;
  groups: GuestGroupDTO[];
  events: WeddingEventSummaryDTO[];
  onGroupsChange: (updater: (prev: GuestGroupDTO[]) => GuestGroupDTO[]) => void;
  onGroupDeleted: (groupId: string) => void;
}

export function GuestGroupsPanel({
  weddingId,
  groups,
  events,
  onGroupsChange,
  onGroupDeleted,
}: GuestGroupsPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [visibleEventIds, setVisibleEventIds] = useState<string[]>([]);
  const [visibleBankSides, setVisibleBankSides] = useState<("GROOM" | "BRIDE")[]>([
    "GROOM",
    "BRIDE",
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const eventMap = new Map(events.map((e) => [e.id, e.title]));

  function openNew() {
    setError("");
    setEditingId(null);
    setName("");
    setVisibleEventIds(events.map((e) => e.id));
    setVisibleBankSides(["GROOM", "BRIDE"]);
    setFormOpen(true);
  }

  function openEdit(g: GuestGroupDTO) {
    setError("");
    setEditingId(g.id);
    setName(g.name);
    setVisibleEventIds(g.visibleEventIds);
    setVisibleBankSides(g.visibleBankSides);
    setFormOpen(true);
  }

  function toggleEventId(eid: string) {
    setVisibleEventIds((prev) =>
      prev.includes(eid) ? prev.filter((id) => id !== eid) : [...prev, eid]
    );
  }

  function toggleBankSide(side: "GROOM" | "BRIDE") {
    setVisibleBankSides((prev) =>
      prev.includes(side) ? prev.filter((s) => s !== side) : [...prev, side]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = editingId
        ? `/api/weddings/${weddingId}/guest-groups/${editingId}`
        : `/api/weddings/${weddingId}/guest-groups`;
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, visibleEventIds, visibleBankSides }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu nhóm khách.");
        return;
      }
      const saved: GuestGroupDTO = data.group;
      onGroupsChange((prev) =>
        editingId
          ? prev.map((g) => (g.id === saved.id ? saved : g))
          : [...prev, saved]
      );
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(g: GuestGroupDTO) {
    const ok = window.confirm(
      `Xóa nhóm "${g.name}"? Các khách thuộc nhóm này sẽ không bị xóa mà chuyển sang "Chưa phân nhóm".`
    );
    if (!ok) return;

    const res = await fetch(`/api/weddings/${weddingId}/guest-groups/${g.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onGroupsChange((prev) => prev.filter((item) => item.id !== g.id));
      onGroupDeleted(g.id);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-rose-600" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              Nhóm khách &amp; Phân luồng hiển thị ({groups.length})
            </h3>
            <p className="text-[11px] text-zinc-500">
              Cấu hình mỗi nhóm khách được xem những sự kiện nào và thấy QR mừng cưới Nhà trai / Nhà gái.
            </p>
          </div>
        </div>
        {!formOpen && (
          <Button size="sm" variant="outline" onClick={openNew}>
            <Plus className="w-3.5 h-3.5" />
            Tạo nhóm khách
          </Button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-rose-700 uppercase">
              {editingId ? "Chỉnh sửa nhóm khách" : "Tạo nhóm khách mới"}
            </p>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs text-zinc-500 hover:text-zinc-900"
            >
              Đóng
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Tên nhóm khách *</Label>
            <Input
              required
              placeholder="VD: Bạn Cô dâu, Họ hàng Nhà trai, Đồng nghiệp..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Events checkboxes */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-500" />
                Sự kiện nhóm này được nhìn thấy
              </Label>
              {events.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  Chưa có sự kiện nào trên thiệp.
                </p>
              ) : (
                <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-white p-2.5">
                  {events.map((ev) => (
                    <label
                      key={ev.id}
                      className="flex items-center gap-2 text-xs text-zinc-800 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleEventIds.includes(ev.id)}
                        onChange={() => toggleEventId(ev.id)}
                        className="rounded border-zinc-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="truncate">
                        {ev.title}{" "}
                        <span className="text-zinc-400">({ev.eventDate})</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Bank QR sides checkboxes */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-rose-500" />
                Hộp mừng cưới (QR) được hiển thị
              </Label>
              <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-white p-2.5">
                <label className="flex items-center gap-2 text-xs text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visibleBankSides.includes("GROOM")}
                    onChange={() => toggleBankSide("GROOM")}
                    className="rounded border-zinc-300 text-rose-600 focus:ring-rose-500"
                  />
                  <span>Tài khoản / QR Nhà Trai</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visibleBankSides.includes("BRIDE")}
                    onChange={() => toggleBankSide("BRIDE")}
                    className="rounded border-zinc-300 text-rose-600 focus:ring-rose-500"
                  />
                  <span>Tài khoản / QR Nhà Gái</span>
                </label>
                <p className="text-[11px] text-zinc-400 pt-1">
                  Bỏ chọn cả 2 nếu muốn ẩn hộp mừng cưới với nhóm này.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {editingId ? "Cập nhật nhóm" : "Lưu nhóm"}
            </Button>
          </div>
        </form>
      )}

      {groups.length === 0 ? (
        <p className="text-xs text-zinc-500">
          Chưa có nhóm khách nào. Tạo nhóm (VD: &ldquo;Nhà trai&rdquo;, &ldquo;Nhà gái&rdquo;, &ldquo;Bạn đại học&rdquo;) để tránh gửi nhầm lịch tiệc hoặc mã QR.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {groups.map((g) => {
            const eventNames = g.visibleEventIds
              .map((eid) => eventMap.get(eid))
              .filter(Boolean);

            const bankLabel =
              g.visibleBankSides.length === 2
                ? "QR Cả hai bên"
                : g.visibleBankSides.includes("GROOM")
                  ? "Chỉ QR Nhà Trai"
                  : g.visibleBankSides.includes("BRIDE")
                    ? "Chỉ QR Nhà Gái"
                    : "Ẩn QR mừng cưới";

            return (
              <div
                key={g.id}
                className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {g.name}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {g._count?.guests ?? 0} khách trong nhóm
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => openEdit(g)}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(g)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Badge variant="outline" className="text-[10px]">
                    {bankLabel}
                  </Badge>
                  {eventNames.length > 0 ? (
                    eventNames.map((title) => (
                      <Badge
                        key={title}
                        variant="default"
                        className="text-[10px] max-w-[160px] truncate"
                      >
                        {title}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="muted" className="text-[10px]">
                      Chưa chọn sự kiện
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
