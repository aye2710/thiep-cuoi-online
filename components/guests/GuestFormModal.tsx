"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import type {
  GuestDTO,
  RsvpStatusDTO,
  WeddingEventSummaryDTO,
} from "@/types/crm";
import {
  COMPANION_SUGGESTIONS,
  SALUTATION_SUGGESTIONS,
} from "@/lib/zalo-template";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface GuestFormModalProps {
  weddingId: string;
  guest: GuestDTO | null;
  events: WeddingEventSummaryDTO[];
  onClose: () => void;
  onSaved: (guest: GuestDTO, isEdit: boolean) => void;
}

export function GuestFormModal({
  weddingId,
  guest,
  events,
  onClose,
  onSaved,
}: GuestFormModalProps) {
  const isEdit = Boolean(guest);
  const [salutation, setSalutation] = useState(guest?.salutation ?? "Anh");
  const [name, setName] = useState(guest?.name ?? "");
  const [companion, setCompanion] = useState(guest?.companion ?? "");
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatusDTO>(
    guest?.rsvpStatus ?? "PENDING"
  );
  const [attendingCount, setAttendingCount] = useState<number>(
    guest?.attendingCount ?? 1
  );
  const [attendingEventIds, setAttendingEventIds] = useState<string[]>(
    guest?.attendingEventIds ?? []
  );
  const [note, setNote] = useState(guest?.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleEvent(eid: string) {
    setAttendingEventIds((prev) =>
      prev.includes(eid) ? prev.filter((id) => id !== eid) : [...prev, eid]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = guest
        ? `/api/weddings/${weddingId}/guests/${guest.id}`
        : `/api/weddings/${weddingId}/guests`;
      const res = await fetch(url, {
        method: guest ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salutation,
          name,
          companion: companion || null,
          rsvpStatus,
          attendingCount: rsvpStatus === "ATTENDING" ? Math.max(1, attendingCount) : 0,
          attendingEventIds,
          note: note || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu khách mời.");
        setSaving(false);
        return;
      }
      onSaved(data.guest, isEdit);
      onClose();
    } catch {
      setError("Lỗi kết nối khi lưu khách mời.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              {isEdit ? "Chỉnh sửa thông tin khách" : "Thêm khách mời mới"}
            </h2>
            <p className="text-xs text-zinc-500">
              Chuẩn xưng hô Việt Nam: Danh xưng + Tên + Đi kèm
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Salutation */}
          <div className="space-y-1.5">
            <Label>Danh xưng *</Label>
            <Input
              required
              value={salutation}
              onChange={(e) => setSalutation(e.target.value)}
              placeholder="VD: Anh, Chị, Bác, Chú, Bạn..."
            />
            <div className="flex flex-wrap gap-1 pt-0.5">
              {SALUTATION_SUGGESTIONS.slice(0, 9).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSalutation(s)}
                  className={`rounded-full px-2 py-0.5 text-[11px] border cursor-pointer ${
                    salutation === s
                      ? "border-rose-500 bg-rose-50 text-rose-700 font-medium"
                      : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label>Tên khách mời *</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Nguyễn Minh Quân"
            />
          </div>

          {/* Companion */}
          <div className="space-y-1.5">
            <Label>Đi kèm (tùy chọn)</Label>
            <Input
              value={companion}
              onChange={(e) => setCompanion(e.target.value)}
              placeholder="VD: cùng gia đình / và người thương"
            />
            <div className="flex flex-wrap gap-1 pt-0.5">
              {COMPANION_SUGGESTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCompanion(c)}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                >
                  + {c}
                </button>
              ))}
            </div>
          </div>

          {/* Preview full greeting */}
          <div className="rounded-xl bg-rose-50/70 border border-rose-100 px-3 py-2 text-xs text-rose-900">
            Hiển thị trên thiệp:{" "}
            <strong>
              Kính mời {[salutation, name || "...", companion].filter(Boolean).join(" ")}
            </strong>
          </div>

          {/* Manual RSVP override */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5 space-y-3">
            <p className="text-xs font-semibold text-zinc-800">
              Cập nhật hộ phản hồi RSVP (nếu khách báo qua điện thoại)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Trạng thái RSVP</Label>
                <select
                  value={rsvpStatus}
                  onChange={(e) => setRsvpStatus(e.target.value as RsvpStatusDTO)}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900"
                >
                  <option value="PENDING">Chưa phản hồi</option>
                  <option value="ATTENDING">Sẽ tham dự</option>
                  <option value="MAYBE">Cân nhắc</option>
                  <option value="DECLINED">Không tham dự</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Số người tham dự</Label>
                <Input
                  type="number"
                  min={1}
                  max={30}
                  disabled={rsvpStatus !== "ATTENDING"}
                  value={attendingCount}
                  onChange={(e) =>
                    setAttendingCount(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="h-9"
                />
              </div>
            </div>

            {rsvpStatus === "ATTENDING" && events.length > 0 && (
              <div className="space-y-1.5">
                <Label>Sự kiện tham dự</Label>
                <div className="flex flex-wrap gap-2">
                  {events.map((ev) => (
                    <label
                      key={ev.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={attendingEventIds.includes(ev.id)}
                        onChange={() => toggleEvent(ev.id)}
                        className="rounded border-zinc-300 text-rose-600"
                      />
                      <span>{ev.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Ghi chú</Label>
            <Textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Ăn chay, đi cùng bé nhỏ, ngồi bàn đại học..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEdit ? "Lưu thay đổi" : "Thêm khách mời"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
