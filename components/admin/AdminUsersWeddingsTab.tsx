"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ExternalLink,
  Ban,
  Unlock,
  Trash2,
  Loader2,
  Shield,
} from "lucide-react";
import type { AdminUserRow, AdminWeddingRow } from "@/types/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AdminUsersWeddingsTabProps {
  currentAdminId: string;
  users: AdminUserRow[];
  weddings: AdminWeddingRow[];
  onUserUpdated: (user: AdminUserRow) => void;
  onWeddingUpdated: (wedding: AdminWeddingRow) => void;
  onWeddingDeleted: (weddingId: string) => void;
}

export function AdminUsersWeddingsTab({
  currentAdminId,
  users,
  weddings,
  onUserUpdated,
  onWeddingUpdated,
  onWeddingDeleted,
}: AdminUsersWeddingsTabProps) {
  const [search, setSearch] = useState("");
  const [subView, setSubView] = useState<"weddings" | "users">("weddings");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const q = search.trim().toLowerCase();

  const filteredWeddings = useMemo(() => {
    if (!q) return weddings;
    return weddings.filter((w) =>
      [w.slug, w.title, w.owner.email, w.owner.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [weddings, q]);

  const filteredUsers = useMemo(() => {
    if (!q) return users;
    return users.filter((u) =>
      [u.email, u.name ?? "", u.role].join(" ").toLowerCase().includes(q)
    );
  }, [users, q]);

  async function handleToggleSuspend(w: AdminWeddingRow) {
    setError("");
    let reason: string | undefined;
    if (!w.isSuspended) {
      const input = window.prompt(
        `Nhập lý do khóa/ẩn thiệp "/${w.slug}":`,
        "Nội dung vi phạm chính sách sử dụng"
      );
      if (input === null) return;
      reason = input;
    }

    setBusyId(w.id);
    try {
      const res = await fetch(`/api/admin/weddings/${w.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isSuspended: !w.isSuspended,
          suspendedReason: reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể cập nhật trạng thái khóa.");
        return;
      }
      onWeddingUpdated(data.wedding);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteWedding(w: AdminWeddingRow) {
    const ok = window.confirm(
      `Xóa vĩnh viễn thiệp "${w.title}" (/${w.slug}) của ${w.owner.email}?`
    );
    if (!ok) return;
    setBusyId(w.id);
    try {
      const res = await fetch(`/api/admin/weddings/${w.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onWeddingDeleted(w.id);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleUserRole(u: AdminUserRow) {
    if (u.id === currentAdminId) return;
    const nextRole = u.role === "ADMIN" ? "USER" : "ADMIN";
    const ok = window.confirm(
      `Đổi vai trò của ${u.email} thành ${nextRole}?`
    );
    if (!ok) return;

    setBusyId(u.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể đổi vai trò.");
        return;
      }
      onUserUpdated(data.user);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
      <div className="p-4 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 rounded-xl bg-zinc-100 p-1 w-fit">
          <button
            type="button"
            onClick={() => setSubView("weddings")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              subView === "weddings"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Thiệp cưới ({filteredWeddings.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView("users")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              subView === "users"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Người dùng ({filteredUsers.length})
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo email, slug hoặc tên thiệp..."
            className="pl-9 h-9 text-xs"
          />
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {subView === "weddings" ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Thiệp &amp; Slug</th>
                <th className="px-3 py-3">Chủ sở hữu</th>
                <th className="px-3 py-3">Trạng thái</th>
                <th className="px-3 py-3">Lượt xem / Khách</th>
                <th className="px-4 py-3 text-right">Kiểm duyệt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredWeddings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-400">
                    Không tìm thấy thiệp cưới nào.
                  </td>
                </tr>
              ) : (
                filteredWeddings.map((w) => (
                  <tr
                    key={w.id}
                    className={w.isSuspended ? "bg-red-50/40" : "hover:bg-zinc-50/70"}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-zinc-900">{w.title}</p>
                      <p className="font-mono text-[11px] text-zinc-500">
                        /{w.slug} · {w.templateName}
                      </p>
                      {w.isSuspended && w.suspendedReason && (
                        <p className="text-[11px] text-red-600 mt-0.5">
                          Lý do khóa: {w.suspendedReason}
                        </p>
                      )}
                    </td>

                    <td className="px-3 py-3">
                      <p className="font-medium text-zinc-800">
                        {w.owner.name || "—"}
                      </p>
                      <p className="text-[11px] text-zinc-500">{w.owner.email}</p>
                    </td>

                    <td className="px-3 py-3 space-y-1">
                      <div>
                        <Badge
                          variant={
                            w.status === "PUBLISHED"
                              ? "success"
                              : w.status === "DRAFT"
                                ? "warning"
                                : "muted"
                          }
                        >
                          {w.status}
                        </Badge>
                      </div>
                      {w.isSuspended && (
                        <Badge variant="default" className="bg-red-100 text-red-700 border-red-200">
                          Đang bị khóa
                        </Badge>
                      )}
                    </td>

                    <td className="px-3 py-3 text-zinc-600">
                      <p className="font-semibold text-zinc-900">
                        {w.viewCount} lượt xem
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {w.guestCount} khách mời
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`/${w.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Xem nhanh thiệp"
                        >
                          <Button type="button" variant="outline" size="sm">
                            <ExternalLink className="w-3.5 h-3.5" />
                            Xem nhanh
                          </Button>
                        </a>
                        <Button
                          type="button"
                          size="sm"
                          variant={w.isSuspended ? "secondary" : "outline"}
                          className={
                            w.isSuspended
                              ? "text-emerald-700"
                              : "text-amber-700 border-amber-200 hover:bg-amber-50"
                          }
                          disabled={busyId === w.id}
                          onClick={() => handleToggleSuspend(w)}
                        >
                          {busyId === w.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : w.isSuspended ? (
                            <Unlock className="w-3.5 h-3.5" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" />
                          )}
                          {w.isSuspended ? "Mở khóa" : "Khóa/Ẩn"}
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-red-600 hover:bg-red-50"
                          disabled={busyId === w.id}
                          onClick={() => handleDeleteWedding(w)}
                          title="Xóa thiệp"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Vai trò</th>
                <th className="px-3 py-3">Số thiệp</th>
                <th className="px-4 py-3 text-right">Phân quyền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-400">
                    Không tìm thấy người dùng nào.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3 font-semibold text-zinc-900">
                      {u.name || "Chưa đặt tên"}
                    </td>
                    <td className="px-3 py-3 text-zinc-600">{u.email}</td>
                    <td className="px-3 py-3">
                      <Badge variant={u.role === "ADMIN" ? "default" : "muted"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 font-medium text-zinc-800">
                      {u.weddingCount} thiệp
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id === currentAdminId ? (
                        <span className="text-[11px] text-zinc-400">
                          Tài khoản hiện tại
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busyId === u.id}
                          onClick={() => handleToggleUserRole(u)}
                        >
                          {busyId === u.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Shield className="w-3.5 h-3.5" />
                          )}
                          Đổi sang {u.role === "ADMIN" ? "USER" : "ADMIN"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
