"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2, Lock } from "lucide-react";

interface PasswordGateProps {
  slug: string;
  coupleLabel: string;
  primaryColor?: string;
  backgroundColor?: string;
  accentColor?: string;
}

export function PasswordGate({
  slug,
  coupleLabel,
  primaryColor = "#9B1C24",
  backgroundColor = "#FAF8F5",
  accentColor = "#C6A984",
}: PasswordGateProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/public/weddings/${encodeURIComponent(slug)}/unlock`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Mật khẩu không đúng.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{ backgroundColor }}
    >
      <div
        className="w-full max-w-sm rounded-2xl border bg-white p-7 text-center shadow-lg"
        style={{ borderColor: accentColor }}
      >
        <div
          className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center text-white"
          style={{ backgroundColor: primaryColor }}
        >
          <Lock className="w-5 h-5" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-400">
          Thiệp Cưới Riêng Tư
        </p>
        <h1
          className="mt-2 text-2xl font-serif font-semibold"
          style={{ color: primaryColor }}
        >
          {coupleLabel}
        </h1>
        <p className="mt-2 text-xs text-zinc-500">
          Vui lòng nhập mật khẩu do cô dâu chú rể cung cấp để mở thiệp mời.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu xem thiệp..."
            className="w-full h-11 rounded-xl border border-zinc-200 px-3.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-rose-500/30"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Heart className="w-4 h-4 fill-current" />
            )}
            Mở thiệp cưới
          </button>
        </form>
      </div>
    </div>
  );
}
