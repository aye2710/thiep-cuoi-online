"use client";

import { useEffect, useState } from "react";
import type { GuestDTO, WeddingEventSummaryDTO } from "@/types/crm";
import { WeddingWorkspaceNav } from "@/components/dashboard/WeddingWorkspaceNav";
import { GuestStatsBar } from "./GuestStatsBar";
import { GuestTable } from "./GuestTable";
import { GuestFormModal } from "./GuestFormModal";
import { GuestImportModal } from "./GuestImportModal";

interface GuestsWorkspaceClientProps {
  wedding: {
    id: string;
    title: string;
    slug: string;
  };
  events: WeddingEventSummaryDTO[];
  initialGuests: GuestDTO[];
  defaultBaseUrl: string;
}

export function GuestsWorkspaceClient({
  wedding,
  events,
  initialGuests,
  defaultBaseUrl,
}: GuestsWorkspaceClientProps) {
  const [guests, setGuests] = useState<GuestDTO[]>(initialGuests);
  const [baseUrl, setBaseUrl] = useState(defaultBaseUrl);

  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestDTO | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setBaseUrl(window.location.origin);
    }
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleGuestSaved(saved: GuestDTO, isEdit: boolean) {
    setGuests((prev) =>
      isEdit ? prev.map((g) => (g.id === saved.id ? saved : g)) : [saved, ...prev]
    );
    showToast(isEdit ? "Đã cập nhật thông tin khách." : "Đã thêm khách mời mới.");
  }

  function handleGuestUpdated(updated: GuestDTO) {
    setGuests((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  }

  function handleGuestDeleted(guestId: string) {
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
    showToast("Đã xóa khách mời.");
  }

  function handleImported(newGuests: GuestDTO[]) {
    setGuests((prev) => [...newGuests, ...prev]);
    showToast(`Đã import thành công ${newGuests.length} khách mời!`);
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-16">
      <WeddingWorkspaceNav
        weddingId={wedding.id}
        weddingTitle={wedding.title}
        weddingSlug={wedding.slug}
        active="guests"
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 1. Stats Bar & Table Estimator */}
        <GuestStatsBar guests={guests} events={events} />

        {/* 2. Guests Table */}
        <GuestTable
          weddingId={wedding.id}
          slug={wedding.slug}
          baseUrl={baseUrl}
          guests={guests}
          onAddClick={() => {
            setEditingGuest(null);
            setGuestModalOpen(true);
          }}
          onImportClick={() => setImportModalOpen(true)}
          onEditClick={(g) => {
            setEditingGuest(g);
            setGuestModalOpen(true);
          }}
          onGuestUpdated={handleGuestUpdated}
          onGuestDeleted={handleGuestDeleted}
        />
      </main>

      {guestModalOpen && (
        <GuestFormModal
          weddingId={wedding.id}
          guest={editingGuest}
          events={events}
          onClose={() => setGuestModalOpen(false)}
          onSaved={handleGuestSaved}
        />
      )}

      {importModalOpen && (
        <GuestImportModal
          weddingId={wedding.id}
          onClose={() => setImportModalOpen(false)}
          onImported={handleImported}
        />
      )}
    </div>
  );
}
