"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Edit3, Eye } from "lucide-react";
import type { WeddingRenderData } from "@/types/wedding";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";

interface PublicWeddingClientProps {
  data: WeddingRenderData;
  isDraftOwnerPreview: boolean;
  shouldTrackOpen: boolean;
}

export function PublicWeddingClient({
  data,
  isDraftOwnerPreview,
  shouldTrackOpen,
}: PublicWeddingClientProps) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!shouldTrackOpen || !data.guestContext?.uniqueCode || trackedRef.current) {
      return;
    }
    trackedRef.current = true;

    fetch(`/api/public/weddings/${encodeURIComponent(data.slug)}/track-open`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: data.guestContext.uniqueCode }),
      keepalive: true,
    }).catch(() => undefined);
  }, [shouldTrackOpen, data.slug, data.guestContext?.uniqueCode]);

  return (
    <div className="min-h-screen w-full">
      {isDraftOwnerPreview && (
        <div className="sticky top-0 z-50 bg-amber-500 text-amber-950 px-4 py-2 text-xs font-medium flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Thiệp đang ở trạng thái <strong>Bản nháp (DRAFT)</strong> — chỉ mình bạn nhìn thấy trang này.
          </span>
          <Link
            href={`/dashboard/weddings/${data.id}/edit`}
            className="inline-flex items-center gap-1 rounded-md bg-amber-950 text-amber-50 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-900"
          >
            <Edit3 className="w-3 h-3" />
            Quay lại chỉnh sửa
          </Link>
        </div>
      )}

      <TemplateRenderer data={data} isPreview={false} />
    </div>
  );
}
