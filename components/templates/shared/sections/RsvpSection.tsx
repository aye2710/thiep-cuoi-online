"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Lock, Send } from "lucide-react";
import type { PublicGuestContext, WeddingEventDTO } from "@/types/wedding";

interface RsvpSectionProps {
  weddingSlug: string;
  weddingStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  events: WeddingEventDTO[];
  guestContext?: PublicGuestContext | null;
  isPreview?: boolean;
}

export function RsvpSection({
  weddingSlug,
  weddingStatus = "PUBLISHED",
  events,
  guestContext,
  isPreview = false,
}: RsvpSectionProps) {
  const isArchived = weddingStatus === "ARCHIVED" && !isPreview;
  const alreadyResponded = Boolean(
    guestContext && guestContext.rsvpStatus !== "PENDING"
  );

  const initialName = guestContext
    ? [guestContext.salutation, guestContext.name].filter(Boolean).join(" ")
    : "";

  const [choice, setChoice] = useState<"ATTENDING" | "DECLINED" | "MAYBE">(
    guestContext && guestContext.rsvpStatus !== "PENDING"
      ? guestContext.rsvpStatus
      : "ATTENDING"
  );
  const [guestName, setGuestName] = useState(initialName);
  const [attendingCount, setAttendingCount] = useState<number>(
    guestContext?.attendingCount && guestContext.attendingCount > 0
      ? guestContext.attendingCount
      : 1
  );
  const [selectedEvents, setSelectedEvents] = useState<string[]>(
    guestContext?.attendingEventIds && guestContext.attendingEventIds.length > 0
      ? guestContext.attendingEventIds
      : events.map((e) => e.id)
  );
  const [note, setNote] = useState(guestContext?.note ?? "");
  const [honeypot, setHoneypot] = useState("");

  const [submitted, setSubmitted] = useState(alreadyResponded);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggleEvent(eventId: string) {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isPreview) {
      setSubmitted(true);
      return;
    }

    if (!guestName.trim()) {
      setError("Vui lòng nhập họ và tên của bạn.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/public/weddings/${encodeURIComponent(weddingSlug)}/rsvp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: guestContext?.uniqueCode ?? null,
            salutation: guestContext?.salutation ?? "Quý khách",
            guestName: guestContext?.name || guestName.trim(),
            rsvpStatus: choice,
            attendingCount: choice === "ATTENDING" ? attendingCount : 0,
            attendingEventIds: choice === "ATTENDING" ? selectedEvents : [],
            note: note.trim() || null,
            website: honeypot,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi xác nhận lúc này.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Lỗi kết nối. Vui lòng thử lại sau giây lát.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="px-6 py-12">
      <div className="text-center mb-6">
        <p
          className="text-[11px] uppercase tracking-[0.25em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Xác Nhận Tham Dự
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Bạn Sẽ Đến Chung Vui Chứ?
        </h2>
      </div>

      <div
        className="rounded-2xl border p-5 shadow-xs max-w-md mx-auto"
        style={{
          backgroundColor: "var(--w-surface)",
          borderColor: "var(--w-accent)",
        }}
      >
        {isArchived ? (
          <div className="py-6 text-center space-y-2">
            <Lock
              className="w-8 h-8 mx-auto opacity-60"
              style={{ color: "var(--w-primary)" }}
            />
            <p className="text-sm font-semibold">
              Cổng xác nhận tham dự đã đóng
            </p>
            <p className="text-xs opacity-75">
              Cảm ơn bạn đã quan tâm và chúc phúc cho lễ cưới của chúng mình!
            </p>
          </div>
        ) : submitted ? (
          <div className="py-6 text-center space-y-2">
            <CheckCircle2
              className="w-10 h-10 mx-auto"
              style={{ color: "var(--w-primary)" }}
            />
            <p className="font-semibold text-sm">
              {choice === "ATTENDING"
                ? `Cảm ơn ${guestName || "bạn"} đã xác nhận tham dự (${attendingCount} người)!`
                : choice === "MAYBE"
                  ? "Cảm ơn bạn đã phản hồi — mong sớm gặp bạn trong ngày vui!"
                  : "Cảm ơn bạn đã báo tin — rất mong có dịp gặp lại bạn sớm!"}
            </p>
            {isPreview && (
              <p className="text-[11px] opacity-70">
                (Chế độ xem trước — phản hồi thật sẽ được lưu trên trang công khai)
              </p>
            )}
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-2 inline-block text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
              style={{ color: "var(--w-primary)" }}
            >
              Thay đổi kế hoạch? Cập nhật lại phản hồi
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {error}
              </div>
            )}

            {/* Honeypot hidden field */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "ATTENDING" as const, label: "Sẽ tham dự" },
                { id: "MAYBE" as const, label: "Cân nhắc" },
                { id: "DECLINED" as const, label: "Rất tiếc bận" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChoice(opt.id)}
                  className="rounded-lg border py-2.5 px-2 font-medium transition cursor-pointer"
                  style={{
                    borderColor:
                      choice === opt.id ? "var(--w-primary)" : "var(--w-accent)",
                    backgroundColor:
                      choice === opt.id ? "var(--w-primary)" : "transparent",
                    color: choice === opt.id ? "#FFFFFF" : "var(--w-text)",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[11px] opacity-75 mb-1">
                Họ và tên của bạn *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                readOnly={Boolean(guestContext)}
                placeholder="Nhập họ tên của bạn"
                className="w-full rounded-lg border px-3 py-2 bg-transparent focus:outline-none disabled:opacity-70"
                style={{ borderColor: "var(--w-accent)" }}
              />
            </div>

            {choice === "ATTENDING" && (
              <>
                <div>
                  <label className="block text-[11px] opacity-75 mb-1">
                    Số lượng người tham dự (tính cả bạn)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={attendingCount}
                    onChange={(e) =>
                      setAttendingCount(
                        Math.max(1, parseInt(e.target.value, 10) || 1)
                      )
                    }
                    className="w-full rounded-lg border px-3 py-2 bg-transparent focus:outline-none"
                    style={{ borderColor: "var(--w-accent)" }}
                  />
                </div>

                {events.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] opacity-75">
                      Sự kiện bạn sẽ tham dự:
                    </label>
                    <div className="space-y-1.5">
                      {events.map((ev) => (
                        <label
                          key={ev.id}
                          className="flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer"
                          style={{ borderColor: "var(--w-accent)" }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedEvents.includes(ev.id)}
                            onChange={() => toggleEvent(ev.id)}
                            className="rounded"
                          />
                          <span className="font-medium">{ev.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-[11px] opacity-75 mb-1">
                Ghi chú thêm (tùy chọn)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Ăn chay, đi cùng bé nhỏ..."
                className="w-full rounded-lg border px-3 py-2 bg-transparent focus:outline-none"
                style={{ borderColor: "var(--w-accent)" }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-2.5 font-semibold text-white transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "var(--w-primary)" }}
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {alreadyResponded ? "Cập nhật xác nhận" : "Gửi xác nhận tham dự"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
