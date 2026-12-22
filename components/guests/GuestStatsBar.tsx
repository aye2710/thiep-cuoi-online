"use client";

import { useMemo, useState } from "react";
import {
  Users,
  Send,
  MailOpen,
  UserCheck,
  UtensilsCrossed,
  Calendar,
} from "lucide-react";
import type { GuestDTO, WeddingEventSummaryDTO } from "@/types/crm";

interface GuestStatsBarProps {
  guests: GuestDTO[];
  events: WeddingEventSummaryDTO[];
}

export function GuestStatsBar({ guests, events }: GuestStatsBarProps) {
  const [seatsPerTable, setSeatsPerTable] = useState<number>(6);

  const stats = useMemo(() => {
    const total = guests.length;
    let sentCount = 0;
    let openedCount = 0;
    let attendingGuests = 0;
    let attendingPeople = 0;
    let declinedCount = 0;
    let maybeCount = 0;

    const perEventPeople = new Map<string, number>();
    const perEventInvites = new Map<string, number>();
    for (const ev of events) {
      perEventPeople.set(ev.id, 0);
      perEventInvites.set(ev.id, 0);
    }

    for (const g of guests) {
      if (g.status !== "NOT_SENT") sentCount++;
      if (g.status === "OPENED" || g.status === "RESPONDED") openedCount++;

      if (g.rsvpStatus === "ATTENDING") {
        attendingGuests++;
        const count = Math.max(1, g.attendingCount || 1);
        attendingPeople += count;

        let targetEventIds: string[] = [];
        if (g.attendingEventIds && g.attendingEventIds.length > 0) {
          targetEventIds = g.attendingEventIds;
        } else if (
          g.group?.visibleEventIds &&
          g.group.visibleEventIds.length > 0
        ) {
          targetEventIds = g.group.visibleEventIds;
        } else if (events.length > 0) {
          targetEventIds = [events[0].id];
        }

        for (const eid of targetEventIds) {
          if (perEventPeople.has(eid)) {
            perEventPeople.set(eid, (perEventPeople.get(eid) ?? 0) + count);
            perEventInvites.set(eid, (perEventInvites.get(eid) ?? 0) + 1);
          }
        }
      } else if (g.rsvpStatus === "DECLINED") {
        declinedCount++;
      } else if (g.rsvpStatus === "MAYBE") {
        maybeCount++;
      }
    }

    return {
      total,
      sentCount,
      openedCount,
      attendingGuests,
      attendingPeople,
      declinedCount,
      maybeCount,
      perEventPeople,
      perEventInvites,
    };
  }, [guests, events]);

  const safeSeats = Math.max(1, seatsPerTable || 6);

  return (
    <div className="space-y-4">
      {/* Top 4 KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Tổng khách mời</span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">{stats.total}</p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Chưa gửi: {Math.max(0, stats.total - stats.sentCount)}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Đã gửi thiệp</span>
            <Send className="w-4 h-4 text-sky-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {stats.sentCount}
          </p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {stats.total > 0
              ? `${Math.round((stats.sentCount / stats.total) * 100)}% danh sách`
              : "0% danh sách"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Đã mở thiệp</span>
            <MailOpen className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {stats.openedCount}
          </p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Cân nhắc: {stats.maybeCount} · Từ chối: {stats.declinedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
            <span>Tổng người chốt đi</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-800">
            {stats.attendingPeople}{" "}
            <span className="text-sm font-medium text-emerald-700">người</span>
          </p>
          <p className="text-[11px] text-emerald-700/80 mt-0.5">
            Từ {stats.attendingGuests} khách xác nhận tham dự
          </p>
        </div>
      </div>

      {/* Event Breakdown & Table (Mâm cỗ) Estimator */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-rose-600" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                Ước tính số người &amp; số mâm cỗ theo từng sự kiện
              </h3>
              <p className="text-[11px] text-zinc-500">
                Tự động phân bổ theo sự kiện khách chọn (hoặc theo nhóm mời nếu chưa chọn riêng).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-zinc-600">Số người/mâm:</span>
            {[6, 10].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSeatsPerTable(preset)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition cursor-pointer ${
                  seatsPerTable === preset
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                {preset}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={30}
              value={seatsPerTable}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!Number.isNaN(v) && v >= 1 && v <= 30) {
                  setSeatsPerTable(v);
                }
              }}
              aria-label="Số người mỗi mâm"
              className="w-16 h-7 rounded-lg border border-zinc-200 px-2 text-xs text-center font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
            />
          </div>
        </div>

        {events.length === 0 ? (
          <p className="pt-3 text-xs text-zinc-500">
            Chưa có sự kiện nào trong thiệp. Hãy thêm sự kiện ở mục Thiết kế thiệp.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3">
            {events.map((ev) => {
              const people = stats.perEventPeople.get(ev.id) ?? 0;
              const invites = stats.perEventInvites.get(ev.id) ?? 0;
              const tables = people > 0 ? Math.ceil(people / safeSeats) : 0;

              return (
                <div
                  key={ev.id}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 truncate flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {ev.eventDate} · {invites} lượt chốt
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-zinc-900">
                      {people}{" "}
                      <span className="text-[11px] font-normal text-zinc-500">
                        người
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-rose-600">
                      ≈ {tables} mâm
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
