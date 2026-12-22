"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Layers,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import type {
  AdminMusicRow,
  AdminStatsDTO,
  AdminTemplateRow,
  AdminUserRow,
  AdminWeddingRow,
  AdminWishRow,
} from "@/types/admin";
import { AdminOverviewStats } from "./AdminOverviewStats";
import { AdminUsersWeddingsTab } from "./AdminUsersWeddingsTab";
import { AdminResourcesTab } from "./AdminResourcesTab";
import { AdminMediaCleanupTab } from "./AdminMediaCleanupTab";

interface AdminPortalClientProps {
  currentAdminId: string;
  initialStats: AdminStatsDTO;
  initialUsers: AdminUserRow[];
  initialWeddings: AdminWeddingRow[];
  initialTemplates: AdminTemplateRow[];
  initialMusic: AdminMusicRow[];
  initialWishes: AdminWishRow[];
}

export function AdminPortalClient({
  currentAdminId,
  initialStats,
  initialUsers,
  initialWeddings,
  initialTemplates,
  initialMusic,
  initialWishes,
}: AdminPortalClientProps) {
  const [activeTab, setActiveTab] = useState<
    "users-weddings" | "resources" | "cleanup"
  >("users-weddings");

  const [stats, setStats] = useState<AdminStatsDTO>(initialStats);
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [weddings, setWeddings] = useState<AdminWeddingRow[]>(initialWeddings);
  const [templates, setTemplates] =
    useState<AdminTemplateRow[]>(initialTemplates);
  const [music, setMusic] = useState<AdminMusicRow[]>(initialMusic);
  const [wishes, setWishes] = useState<AdminWishRow[]>(initialWishes);

  function handleWeddingUpdated(updated: AdminWeddingRow) {
    setWeddings((prev) => {
      const next = prev.map((w) => (w.id === updated.id ? updated : w));
      const suspendedCount = next.filter((w) => w.isSuspended).length;
      setStats((s) => ({ ...s, suspendedWeddings: suspendedCount }));
      return next;
    });
  }

  function handleWeddingDeleted(weddingId: string) {
    setWeddings((prev) => prev.filter((w) => w.id !== weddingId));
    setStats((s) => ({ ...s, totalWeddings: Math.max(0, s.totalWeddings - 1) }));
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <h1 className="text-sm font-bold text-zinc-900">
                Super Admin Portal
              </h1>
              <p className="text-[11px] text-zinc-500">
                Vận hành hệ thống Thiệp Cưới Online
              </p>
            </div>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Về Dashboard User
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 1. Dashboard Stats */}
        <AdminOverviewStats stats={stats} />

        {/* 2. Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-3">
          {[
            {
              id: "users-weddings" as const,
              label: "Quản lý User & Thiệp",
              icon: Users,
            },
            {
              id: "resources" as const,
              label: "Kho tài nguyên (Templates / Nhạc / Câu chúc)",
              icon: Layers,
            },
            {
              id: "cleanup" as const,
              label: "Dọn rác Media (Orphan Cleanup)",
              icon: Trash2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 3. Active Panel */}
        {activeTab === "users-weddings" && (
          <AdminUsersWeddingsTab
            currentAdminId={currentAdminId}
            users={users}
            weddings={weddings}
            onUserUpdated={(u) =>
              setUsers((prev) => prev.map((row) => (row.id === u.id ? u : row)))
            }
            onWeddingUpdated={handleWeddingUpdated}
            onWeddingDeleted={handleWeddingDeleted}
          />
        )}

        {activeTab === "resources" && (
          <AdminResourcesTab
            templates={templates}
            music={music}
            wishes={wishes}
            onTemplatesChange={setTemplates}
            onMusicChange={setMusic}
            onWishesChange={setWishes}
          />
        )}

        {activeTab === "cleanup" && (
          <AdminMediaCleanupTab
            onCleaned={(totalFiles, totalBytes) =>
              setStats((prev) => ({
                ...prev,
                totalMediaFiles: totalFiles,
                totalMediaBytes: totalBytes,
              }))
            }
          />
        )}
      </main>
    </div>
  );
}
