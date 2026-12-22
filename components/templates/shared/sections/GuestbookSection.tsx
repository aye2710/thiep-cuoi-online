"use client";

import { useState } from "react";
import { Loader2, Send, Smile, Sparkles } from "lucide-react";
import type { PublicGuestbookEntry } from "@/types/wedding";
import { formatDateTimeVn } from "@/lib/utils";

const WISH_SUGGESTIONS = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm đón tin vui nhé! 💕",
  "Chúc mừng hạnh phúc cô dâu & chú rể, mãi yêu thương như ngày đầu!",
  "Chúc đôi uyên ương đầu bạc răng long, vạn sự như ý!",
  "Happy Wedding! Mong hai bạn luôn bình an và rạng rỡ bên nhau.",
  "Chúc tổ ấm mới luôn ngập tràn tiếng cười và yêu thương! 🥂",
  "Trăm năm tình viên mãn, bạc đầu nghĩa phu thê!",
];

const WEDDING_EMOJIS = [
  "❤️", "💕", "💖", "💗", "💞", "🤍", "💍", "💐", "🥂", "🍾",
  "👰", "🤵", "💑", "🎉", "🎊", "✨", "🌟", "🌸", "🌹", "🌷",
  "💌", "🎁", "🕊️", "🎀", "🎂", "🥰", "😍", "🥳", "🫶", "🙏",
];

const SAMPLE_PREVIEW_WISHES: PublicGuestbookEntry[] = [
  {
    id: "preview-1",
    guestName: "Anh Tuấn & Gia đình",
    message: "Chúc hai em trăm năm hạnh phúc, sớm đón tin vui nhé! 💕",
    createdAt: "2026-11-10T09:00:00.000Z",
  },
  {
    id: "preview-2",
    guestName: "Nhóm bạn Đại học",
    message: "Mãi yêu thương và đồng hành bên nhau như ngày đầu nha! 🥂",
    createdAt: "2026-11-11T14:30:00.000Z",
  },
];

interface GuestbookSectionProps {
  weddingSlug: string;
  defaultGuestName?: string;
  initialEntries?: PublicGuestbookEntry[];
  initialHasMore?: boolean;
  initialTotal?: number;
  wishSuggestions?: string[];
  isPreview?: boolean;
}

export function GuestbookSection({
  weddingSlug,
  defaultGuestName = "",
  initialEntries,
  initialHasMore = false,
  initialTotal = 0,
  wishSuggestions,
  isPreview = false,
}: GuestbookSectionProps) {
  const activeSuggestions =
    wishSuggestions && wishSuggestions.length > 0
      ? wishSuggestions
      : WISH_SUGGESTIONS;

  const [entries, setEntries] = useState<PublicGuestbookEntry[]>(
    isPreview ? SAMPLE_PREVIEW_WISHES : initialEntries ?? []
  );
  const [hasMore, setHasMore] = useState(isPreview ? false : initialHasMore);
  const [total, setTotal] = useState(
    isPreview ? SAMPLE_PREVIEW_WISHES.length : initialTotal
  );
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const [name, setName] = useState(defaultGuestName);
  const [message, setMessage] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successNote, setSuccessNote] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessNote("");

    if (!name.trim() || !message.trim()) {
      setError("Vui lòng nhập tên và lời chúc của bạn.");
      return;
    }

    if (isPreview) {
      setEntries((prev) => [
        {
          id: String(Date.now()),
          guestName: name.trim(),
          message: message.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setMessage("");
      setEmojiOpen(false);
      setSuccessNote("Đã thêm lời chúc thử nghiệm!");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/public/weddings/${encodeURIComponent(weddingSlug)}/guestbook`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guestName: name.trim(),
            message: message.trim(),
            website: honeypot,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi lời chúc lúc này.");
        setSubmitting(false);
        return;
      }

      if (data.pending) {
        setSuccessNote(
          "Cảm ơn bạn! Lời chúc đã được gửi và sẽ hiển thị ngay sau khi cô dâu chú rể duyệt."
        );
      } else if (data.entry) {
        setEntries((prev) => [data.entry, ...prev]);
        setTotal((t) => t + 1);
        setSuccessNote("Cảm ơn bạn đã gửi lời chúc tốt đẹp! ❤️");
      }
      setMessage("");
      setEmojiOpen(false);
    } catch {
      setError("Lỗi kết nối. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLoadMore() {
    if (isPreview || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(
        `/api/public/weddings/${encodeURIComponent(
          weddingSlug
        )}/guestbook?page=${nextPage}&limit=10`
      );
      if (res.ok) {
        const data = await res.json();
        setEntries((prev) => {
          const existingIds = new Set(prev.map((e) => e.id));
          const incoming = (data.entries as PublicGuestbookEntry[]).filter(
            (e) => !existingIds.has(e.id)
          );
          return [...prev, ...incoming];
        });
        setPage(nextPage);
        setHasMore(Boolean(data.hasMore));
        setTotal(data.total ?? total);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="px-6 py-12">
      <div className="text-center mb-7">
        <p
          className="text-[11px] uppercase tracking-[0.28em]"
          style={{ color: "var(--w-secondary)" }}
        >
          Sổ Lưu Bút
        </p>
        <h2
          className="mt-1 text-3xl"
          style={{
            fontFamily: "var(--w-font-heading)",
            color: "var(--w-primary)",
          }}
        >
          Những Lời Chúc Tốt Đẹp
        </h2>
        {total > 0 && (
          <p className="text-xs opacity-70 mt-1">
            {total} lời chúc yêu thương đã được gửi tới cặp đôi
          </p>
        )}
      </div>

      <div className="max-w-md mx-auto space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 text-xs"
          style={{
            backgroundColor: "var(--w-surface)",
            borderColor: "var(--w-accent)",
          }}
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
              {error}
            </div>
          )}
          {successNote && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700">
              {successNote}
            </div>
          )}

          {/* Honeypot chống bot */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-9999px",
              width: "1px",
              height: "1px",
              overflow: "hidden",
            }}
          >
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên của bạn"
            className="w-full rounded-xl border px-3.5 py-2.5 bg-transparent focus:outline-none"
            style={{ borderColor: "var(--w-accent)" }}
          />

          {/* Textarea with inline Emoji Picker button */}
          <div className="relative">
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Viết lời chúc tốt đẹp gửi tới cô dâu & chú rể..."
              className="w-full rounded-xl border px-3.5 py-2.5 pr-10 bg-transparent focus:outline-none"
              style={{ borderColor: "var(--w-accent)" }}
            />
            <button
              type="button"
              onClick={() => setEmojiOpen((prev) => !prev)}
              aria-label="Chèn biểu tượng cảm xúc"
              title="Chèn emoji cưới"
              className="absolute right-2.5 bottom-3 rounded-full p-1.5 opacity-70 hover:opacity-100 transition cursor-pointer"
              style={{ color: "var(--w-primary)" }}
            >
              <Smile className="w-4 h-4" />
            </button>
          </div>

          {/* 30-Emoji Wedding Tray */}
          {emojiOpen && (
            <div
              className="rounded-xl border p-2.5 grid grid-cols-10 gap-1"
              style={{
                backgroundColor: "var(--w-bg)",
                borderColor: "var(--w-accent)",
              }}
            >
              {WEDDING_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setMessage((prev) => `${prev}${em}`)}
                  className="h-7 w-7 rounded-md hover:bg-black/5 flex items-center justify-center text-base transition hover:scale-110 cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {/* Quick-fill wish suggestion chips */}
          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider opacity-65 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Gợi ý lời chúc nhanh:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeSuggestions.map((wish, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(wish)}
                  className="rounded-full border px-2.5 py-1 text-[11px] text-left transition hover:opacity-80 cursor-pointer"
                  style={{
                    borderColor: "var(--w-accent)",
                    backgroundColor: "var(--w-bg)",
                  }}
                >
                  {wish.length > 36 ? `${wish.slice(0, 36)}…` : wish}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-semibold text-white transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: "var(--w-primary)" }}
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Gửi lời chúc {isPreview ? "(Thử nghiệm)" : ""}
          </button>
        </form>

        {/* Entries list with overlapping circular quotation mark badge */}
        {entries.length === 0 ? (
          <p className="text-center text-xs opacity-65 py-4">
            Hãy là người đầu tiên gửi lời chúc phúc tới cặp đôi nhé!
          </p>
        ) : (
          <div className="space-y-4 pt-1">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="relative rounded-2xl border p-4 pt-5 text-xs shadow-xs"
                style={{
                  backgroundColor: "var(--w-surface)",
                  borderColor: "var(--w-accent)",
                }}
              >
                {/* Signature overlapping crimson quotation badge */}
                <span
                  aria-hidden="true"
                  className="absolute -top-3 left-4 w-7 h-7 rounded-full flex items-center justify-center font-serif text-lg font-bold text-white shadow-sm leading-none"
                  style={{ backgroundColor: "var(--w-primary)" }}
                >
                  &ldquo;
                </span>

                <p className="italic opacity-90 leading-relaxed whitespace-pre-line">
                  {entry.message}
                </p>

                <div
                  className="mt-3 pt-2.5 border-t flex items-center justify-between gap-2"
                  style={{ borderColor: "color-mix(in srgb, var(--w-accent) 45%, transparent)" }}
                >
                  <span
                    className="font-semibold"
                    style={{ color: "var(--w-primary)" }}
                  >
                    {entry.guestName}
                  </span>
                  <span className="text-[10px] opacity-55 shrink-0">
                    {formatDateTimeVn(entry.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="text-center pt-1">
            <button
              type="button"
              disabled={loadingMore}
              onClick={handleLoadMore}
              className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-wider transition hover:opacity-85 disabled:opacity-50 cursor-pointer"
              style={{
                borderColor: "var(--w-primary)",
                color: "var(--w-primary)",
              }}
            >
              {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Xem thêm lời chúc
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
