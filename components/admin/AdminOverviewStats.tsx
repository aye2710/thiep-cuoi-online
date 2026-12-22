"use client";

import { Users, Heart, Eye, HardDrive } from "lucide-react";
import type { AdminStatsDTO } from "@/types/admin";
import { formatBytes } from "@/lib/utils";

export function AdminOverviewStats({ stats }: { stats: AdminStatsDTO }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
          <span>Tổng người dùng</span>
          <Users className="w-4 h-4 text-indigo-500" />
        </div>
        <p className="mt-2 text-2xl font-bold text-zinc-900">
          {stats.totalUsers}
        </p>
        <p className="text-[11px] text-zinc-500 mt-1">
          Tài khoản đã đăng ký hệ thống
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
          <span>Thiệp cưới theo trạng thái</span>
          <Heart className="w-4 h-4 text-rose-500" />
        </div>
        <p className="mt-2 text-2xl font-bold text-zinc-900">
          {stats.totalWeddings}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700 font-medium">
            Public: {stats.weddingsByStatus.PUBLISHED}
          </span>
          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700 font-medium">
            Draft: {stats.weddingsByStatus.DRAFT}
          </span>
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-600 font-medium">
            Archived: {stats.weddingsByStatus.ARCHIVED}
          </span>
          {stats.suspendedWeddings > 0 && (
            <span className="rounded bg-red-50 px-1.5 py-0.5 text-red-700 font-medium">
              Khóa: {stats.suspendedWeddings}
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
          <span>Tổng lượt xem thiệp</span>
          <Eye className="w-4 h-4 text-sky-500" />
        </div>
        <p className="mt-2 text-2xl font-bold text-zinc-900">
          {stats.totalViews.toLocaleString("en-US")}
        </p>
        <p className="text-[11px] text-zinc-500 mt-1">
          Lượt khách truy cập trang công khai
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
          <span>Dung lượng Media</span>
          <HardDrive className="w-4 h-4 text-emerald-600" />
        </div>
        <p className="mt-2 text-2xl font-bold text-zinc-900">
          {formatBytes(stats.totalMediaBytes)}
        </p>
        <p className="text-[11px] text-zinc-500 mt-1">
          {stats.totalMediaFiles} tệp ({stats.storageMode === "s3" ? "S3 / R2" : "Local Dev"})
        </p>
      </div>
    </div>
  );
}
