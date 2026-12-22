"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Heart,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
  LogOut,
  ShieldCheck,
  Calendar,
  Images,
  Users,
  MessageSquareHeart,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { slugifyVietnamese } from "@/lib/utils";

type WeddingStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

interface DashboardWedding {
  id: string;
  slug: string;
  title: string;
  status: WeddingStatus;
  plan: string;
  updatedAt: string;
  template: {
    id: string;
    name: string;
    slug: string;
  };
  _count: {
    events: number;
    guests: number;
    guestbookEntries: number;
    galleryImages: number;
  };
}

interface DashboardClientProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  initialWeddings: DashboardWedding[];
  templates: Array<{
    id: string;
    slug: string;
    name: string;
    category: string | null;
  }>;
}

const STATUS_META: Record<
  WeddingStatus,
  { label: string; variant: "warning" | "success" | "muted" }
> = {
  DRAFT: { label: "Bản nháp", variant: "warning" },
  PUBLISHED: { label: "Đang phát hành", variant: "success" },
  ARCHIVED: { label: "Đã lưu trữ", variant: "muted" },
};

export function DashboardClient({
  user,
  initialWeddings,
  templates,
}: DashboardClientProps) {
  const router = useRouter();
  const [weddings, setWeddings] = useState<DashboardWedding[]>(initialWeddings);
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [groomName, setGroomName] = useState("");
  const [brideName, setBrideName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");

  const [slugState, setSlugState] = useState<{
    status: "idle" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ status: "idle" });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Auto-generate slug from title unless manually edited
  useEffect(() => {
    if (!slugTouched && title.trim()) {
      setSlug(slugifyVietnamese(title));
    }
  }, [title, slugTouched]);

  // Real-time debounced slug availability check
  useEffect(() => {
    if (!createOpen) return;
    const normalized = slugifyVietnamese(slug);
    if (!normalized) {
      setSlugState({ status: "idle" });
      return;
    }

    setSlugState({ status: "checking" });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/weddings/check-slug?slug=${encodeURIComponent(normalized)}`
        );
        const data = await res.json();
        if (data.available) {
          setSlugState({
            status: "available",
            message: "Đường dẫn khả dụng!",
          });
        } else {
          setSlugState({
            status: "unavailable",
            message: data.reason || "Đường dẫn đã tồn tại.",
          });
        }
      } catch {
        setSlugState({ status: "idle" });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [slug, createOpen]);

  async function handleCreateWedding(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    if (slugState.status === "unavailable") {
      setCreateError("Vui lòng chọn đường dẫn (slug) khác.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slugifyVietnamese(slug),
          groomName: groomName || undefined,
          brideName: brideName || undefined,
          templateId: templateId || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Không thể tạo thiệp mới.");
        setCreating(false);
        return;
      }

      setWeddings((prev) => [data.wedding, ...prev]);
      setCreateOpen(false);
      setTitle("");
      setGroomName("");
      setBrideName("");
      setSlug("");
      setSlugTouched(false);
      setCreating(false);
      router.push(`/dashboard/weddings/${data.wedding.id}/edit`);
    } catch {
      setCreateError("Có lỗi xảy ra khi tạo thiệp.");
      setCreating(false);
    }
  }

  async function handleStatusChange(weddingId: string, newStatus: WeddingStatus) {
    setStatusUpdatingId(weddingId);
    try {
      const res = await fetch(`/api/weddings/${weddingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setWeddings((prev) =>
          prev.map((w) =>
            w.id === weddingId
              ? { ...w, status: newStatus, updatedAt: new Date().toISOString() }
              : w
          )
        );
      }
    } finally {
      setStatusUpdatingId(null);
    }
  }

  async function handleDeleteWedding(wedding: DashboardWedding) {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa thiệp "${wedding.title}" (/${wedding.slug})? Toàn bộ sự kiện, ảnh cưới và danh sách khách mời sẽ bị xóa vĩnh viễn.`
    );
    if (!confirmed) return;

    setDeletingId(wedding.id);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setWeddings((prev) => prev.filter((w) => w.id !== wedding.id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </span>
            <span className="font-semibold text-zinc-900">Thiệp Cưới Online</span>
          </Link>

          <div className="flex items-center gap-3">
            {user.role === "ADMIN" && (
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <ShieldCheck className="w-4 h-4 text-rose-600" />
                  Admin
                </Button>
              </Link>
            )}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-zinc-900 leading-none">
                {user.name}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">{user.email}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">
              Thiệp cưới của tôi
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Tạo, thiết kế trực quan và quản lý trạng thái phát hành các thiệp cưới của bạn.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Tạo thiệp mới
          </Button>
        </div>

        {weddings.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-white p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900">
              Bạn chưa có thiệp cưới nào
            </h2>
            <p className="text-sm text-zinc-500 max-w-md mx-auto mt-1.5">
              Bắt đầu tạo thiệp cưới điện tử đầu tiên ngay hôm nay — miễn phí toàn bộ tính năng, đổi mẫu giao diện linh hoạt.
            </p>
            <Button className="mt-6" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Tạo thiệp cưới đầu tiên
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {weddings.map((w) => {
              const meta = STATUS_META[w.status];
              return (
                <div
                  key={w.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      <span className="text-xs text-zinc-400">
                        {w.template.name}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-semibold text-zinc-900 line-clamp-1">
                      {w.title}
                    </h3>
                    <p className="text-xs text-zinc-500 font-mono mt-0.5 truncate">
                      /{w.slug}
                    </p>

                    <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-zinc-100 text-center">
                      <div className="rounded-lg bg-zinc-50 p-2">
                        <Calendar className="w-3.5 h-3.5 mx-auto text-zinc-400" />
                        <p className="text-xs font-semibold text-zinc-800 mt-1">
                          {w._count.events}
                        </p>
                        <p className="text-[10px] text-zinc-500">Sự kiện</p>
                      </div>
                      <div className="rounded-lg bg-zinc-50 p-2">
                        <Images className="w-3.5 h-3.5 mx-auto text-zinc-400" />
                        <p className="text-xs font-semibold text-zinc-800 mt-1">
                          {w._count.galleryImages}
                        </p>
                        <p className="text-[10px] text-zinc-500">Ảnh</p>
                      </div>
                      <div className="rounded-lg bg-zinc-50 p-2">
                        <Users className="w-3.5 h-3.5 mx-auto text-zinc-400" />
                        <p className="text-xs font-semibold text-zinc-800 mt-1">
                          {w._count.guests}
                        </p>
                        <p className="text-[10px] text-zinc-500">Khách</p>
                      </div>
                      <div className="rounded-lg bg-zinc-50 p-2">
                        <MessageSquareHeart className="w-3.5 h-3.5 mx-auto text-zinc-400" />
                        <p className="text-xs font-semibold text-zinc-800 mt-1">
                          {w._count.guestbookEntries}
                        </p>
                        <p className="text-[10px] text-zinc-500">Lời chúc</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-100 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs text-zinc-500">Trạng thái:</label>
                      <select
                        value={w.status}
                        disabled={statusUpdatingId === w.id}
                        onChange={(e) =>
                          handleStatusChange(w.id, e.target.value as WeddingStatus)
                        }
                        className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                      >
                        <option value="DRAFT">Bản nháp (Draft)</option>
                        <option value="PUBLISHED">Phát hành (Published)</option>
                        <option value="ARCHIVED">Lưu trữ (Archived)</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/weddings/${w.id}/edit`}
                        className="flex-1"
                      >
                        <Button className="w-full" size="sm">
                          <Edit3 className="w-3.5 h-3.5" />
                          Thiết kế
                        </Button>
                      </Link>
                      <Link
                        href={`/dashboard/weddings/${w.id}/guests`}
                        title="Quản lý khách mời & RSVP"
                      >
                        <Button variant="outline" size="sm" className="px-2.5">
                          <Users className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Khách</span>
                        </Button>
                      </Link>
                      <Link
                        href={`/dashboard/weddings/${w.id}/guestbook`}
                        title="Kiểm duyệt sổ lưu bút"
                      >
                        <Button variant="outline" size="icon" className="h-8 w-8">
                          <MessageSquareHeart className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      {w.status === "PUBLISHED" && (
                        <Link
                          href={`/${w.slug}`}
                          target="_blank"
                          title="Xem trang công khai"
                        >
                          <Button variant="outline" size="icon" className="h-8 w-8">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:border-red-200"
                        disabled={deletingId === w.id}
                        onClick={() => handleDeleteWedding(w)}
                        title="Xóa thiệp"
                      >
                        {deletingId === w.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Wedding Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">
                  Tạo thiệp cưới mới
                </h2>
                <p className="text-xs text-zinc-500">
                  Bạn có thể thay đổi toàn bộ thông tin & mẫu giao diện bất cứ lúc nào.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateWedding} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="w-title">Tên thiệp cưới *</Label>
                <Input
                  id="w-title"
                  required
                  placeholder="VD: Đám cưới Minh Khang & Ngọc Hà"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="w-groom">Tên Chú rể</Label>
                  <Input
                    id="w-groom"
                    placeholder="Nguyễn Minh Khang"
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="w-bride">Tên Cô dâu</Label>
                  <Input
                    id="w-bride"
                    placeholder="Lê Ngọc Hà"
                    value={brideName}
                    onChange={(e) => setBrideName(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="w-slug">Đường dẫn thiệp (Slug) *</Label>
                <div className="flex items-center">
                  <span className="inline-flex h-10 items-center rounded-l-lg border border-r-0 border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-500">
                    thiepcuoi.vn/
                  </span>
                  <Input
                    id="w-slug"
                    required
                    placeholder="minh-khang-ngoc-ha"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value.toLowerCase());
                    }}
                    className="rounded-l-none font-mono text-xs"
                  />
                </div>
                <div className="min-h-[18px] flex items-center gap-1.5 text-xs">
                  {slugState.status === "checking" && (
                    <span className="text-zinc-500 flex items-center gap-1">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Đang kiểm tra đường dẫn...
                    </span>
                  )}
                  {slugState.status === "available" && (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {slugState.message}
                    </span>
                  )}
                  {slugState.status === "unavailable" && (
                    <span className="text-red-600 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      {slugState.message}
                    </span>
                  )}
                </div>
              </div>

              {templates.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Chọn mẫu giao diện khởi tạo</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {templates.map((tpl) => {
                      const active = templateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setTemplateId(tpl.id)}
                          className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                            active
                              ? "border-rose-600 bg-rose-50/70 ring-1 ring-rose-600"
                              : "border-zinc-200 hover:border-zinc-300 bg-white"
                          }`}
                        >
                          <p className="text-xs font-semibold text-zinc-900 line-clamp-1">
                            {tpl.name}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {tpl.category || "Cơ bản"}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={
                    creating ||
                    slugState.status === "checking" ||
                    slugState.status === "unavailable"
                  }
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  Tạo & Mở trình chỉnh sửa
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
