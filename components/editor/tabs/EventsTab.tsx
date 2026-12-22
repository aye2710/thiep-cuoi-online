"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Edit3,
  Loader2,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
} from "lucide-react";
import type {
  ScheduleItem,
  WeddingEditorData,
  WeddingEventDTO,
} from "@/types/wedding";
import { solarToLunarVi } from "@/lib/lunar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EventsTabProps {
  wedding: WeddingEditorData;
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

interface EventFormState {
  id?: string;
  title: string;
  eventDate: string;
  lunarDate: string;
  startTime: string;
  endTime: string;
  venueName: string;
  address: string;
  mapUrl: string;
  dresscode: string;
  schedule: ScheduleItem[];
}

function emptyEventForm(): EventFormState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    title: "",
    eventDate: today,
    lunarDate: solarToLunarVi(today),
    startTime: "11:00",
    endTime: "14:00",
    venueName: "",
    address: "",
    mapUrl: "",
    dresscode: "",
    schedule: [],
  };
}

export function EventsTab({ wedding, onChange }: EventsTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyEventForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function openNew() {
    setError("");
    setForm(emptyEventForm());
    setFormOpen(true);
  }

  function openEdit(ev: WeddingEventDTO) {
    setError("");
    setForm({
      id: ev.id,
      title: ev.title,
      eventDate: ev.eventDate,
      lunarDate: ev.lunarDate || solarToLunarVi(ev.eventDate),
      startTime: ev.startTime || "",
      endTime: ev.endTime || "",
      venueName: ev.venueName,
      address: ev.address,
      mapUrl: ev.mapUrl || "",
      dresscode: ev.dresscode || "",
      schedule: ev.schedule || [],
    });
    setFormOpen(true);
  }

  function handleDateChange(newDate: string) {
    const autoLunar = solarToLunarVi(newDate);
    setForm((prev) => ({
      ...prev,
      eventDate: newDate,
      lunarDate: autoLunar,
    }));
  }

  function addScheduleRow() {
    setForm((prev) => ({
      ...prev,
      schedule: [
        ...prev.schedule,
        { id: `sc-${Date.now()}`, time: "11:00", title: "" },
      ],
    }));
  }

  function updateScheduleRow(
    idx: number,
    key: "time" | "title",
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item, i) =>
        i === idx ? { ...item, [key]: value } : item
      ),
    }));
  }

  function removeScheduleRow(idx: number) {
    setForm((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((_, i) => i !== idx),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      title: form.title,
      eventDate: form.eventDate,
      lunarDate: form.lunarDate || null,
      startTime: form.startTime || null,
      endTime: form.endTime || null,
      venueName: form.venueName,
      address: form.address,
      mapUrl: form.mapUrl || null,
      dresscode: form.dresscode || null,
      schedule: form.schedule.filter((s) => s.time.trim() || s.title.trim()),
    };

    try {
      const url = form.id
        ? `/api/weddings/${wedding.id}/events/${form.id}`
        : `/api/weddings/${wedding.id}/events`;
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu sự kiện.");
        setSaving(false);
        return;
      }

      const saved: WeddingEventDTO = data.event;
      onChange((prev) => ({
        ...prev,
        events: form.id
          ? prev.events.map((ev) => (ev.id === saved.id ? saved : ev))
          : [...prev.events, saved],
      }));
      setFormOpen(false);
    } catch {
      setError("Lỗi kết nối khi lưu sự kiện.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(eventId: string) {
    if (!window.confirm("Bạn muốn xóa sự kiện này?")) return;
    setDeletingId(eventId);
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/events/${eventId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        onChange((prev) => ({
          ...prev,
          events: prev.events.filter((ev) => ev.id !== eventId),
        }));
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">
            Danh sách sự kiện ({wedding.events.length})
          </h3>
          <p className="text-xs text-zinc-500">
            Hỗ trợ Lễ Ăn Hỏi, Vu Quy, Thành Hôn, Báo Hỷ... tự động đổi ngày Âm lịch.
          </p>
        </div>
        {!formOpen && (
          <Button size="sm" onClick={openNew}>
            <Plus className="w-3.5 h-3.5" />
            Thêm sự kiện
          </Button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-rose-200 bg-rose-50/30 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">
              {form.id ? "Chỉnh sửa sự kiện" : "Thêm sự kiện mới"}
            </h4>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs text-zinc-500 hover:text-zinc-900"
            >
              Đóng
            </button>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Tên sự kiện *</Label>
            <Input
              required
              placeholder="VD: Lễ Vu Quy / Tiệc Thành Hôn Nhà Trai"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Ngày dương lịch *</Label>
              <Input
                type="date"
                required
                value={form.eventDate}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Ngày âm lịch (tự động)
              </Label>
              <Input
                value={form.lunarDate}
                onChange={(e) => setForm({ ...form, lunarDate: e.target.value })}
                placeholder="Tự động tính từ ngày dương"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Giờ bắt đầu</Label>
              <Input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Giờ kết thúc</Label>
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Tên địa điểm / Nhà hàng *</Label>
            <Input
              required
              placeholder="VD: Trung Tâm Tiệc Cưới Trống Đồng Palace"
              value={form.venueName}
              onChange={(e) => setForm({ ...form, venueName: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Địa chỉ chi tiết *</Label>
            <Input
              required
              placeholder="VD: 489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Link Google Maps</Label>
              <Input
                type="url"
                placeholder="https://maps.app.goo.gl/..."
                value={form.mapUrl}
                onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Dresscode</Label>
              <Input
                placeholder="VD: Trắng, Be, Pastel"
                value={form.dresscode}
                onChange={(e) => setForm({ ...form, dresscode: e.target.value })}
              />
            </div>
          </div>

          {/* Schedule timeline */}
          <div className="space-y-2 pt-2 border-t border-rose-200/70">
            <div className="flex items-center justify-between">
              <Label>Lịch trình trong ngày</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addScheduleRow}
              >
                <Plus className="w-3 h-3" />
                Thêm mốc giờ
              </Button>
            </div>
            {form.schedule.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <Input
                  value={item.time}
                  onChange={(e) => updateScheduleRow(idx, "time", e.target.value)}
                  placeholder="10:30"
                  className="w-24 shrink-0"
                />
                <Input
                  value={item.title}
                  onChange={(e) =>
                    updateScheduleRow(idx, "title", e.target.value)
                  }
                  placeholder="Đón khách & chụp ảnh"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-red-500 shrink-0"
                  onClick={() => removeScheduleRow(idx)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              {form.id ? "Cập nhật sự kiện" : "Lưu sự kiện"}
            </Button>
          </div>
        </form>
      )}

      {/* Events List */}
      <div className="space-y-2.5">
        {wedding.events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-xl border border-zinc-200 bg-white p-3.5 flex items-start justify-between gap-3"
          >
            <div className="space-y-1 text-xs min-w-0">
              <p className="font-semibold text-sm text-zinc-900">{ev.title}</p>
              <p className="text-zinc-600 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>
                  {ev.eventDate}
                  {ev.lunarDate ? ` · ${ev.lunarDate}` : ""}
                </span>
              </p>
              {(ev.startTime || ev.endTime) && (
                <p className="text-zinc-600 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  {ev.startTime}
                  {ev.endTime ? ` - ${ev.endTime}` : ""}
                </p>
              )}
              <p className="text-zinc-600 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                <span className="truncate">
                  {ev.venueName} — {ev.address}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => openEdit(ev)}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-600 hover:bg-red-50"
                disabled={deletingId === ev.id}
                onClick={() => handleDelete(ev.id)}
              >
                {deletingId === ev.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
