"use client";

import { useState } from "react";
import { Smartphone, Monitor, MailOpen, RotateCcw, User } from "lucide-react";
import type { WeddingEditorData } from "@/types/wedding";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";

interface LivePreviewPaneProps {
  wedding: WeddingEditorData;
}

export function LivePreviewPane({ wedding }: LivePreviewPaneProps) {
  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");
  const [envelopeClosed, setEnvelopeClosed] = useState(false);
  const [showSampleGuest, setShowSampleGuest] = useState(false);

  return (
    <div className="flex flex-col h-full bg-zinc-100/90">
      {/* Preview Toolbar */}
      <div className="h-12 shrink-0 border-b border-zinc-200 bg-white px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              viewport === "mobile"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Mobile (390px)
          </button>
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              viewport === "desktop"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Desktop
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSampleGuest((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              showSampleGuest
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
            title="Chuyển xem trước giữa Link chung (Quý khách) và Link cá nhân (?g=code)"
          >
            <User className="w-3.5 h-3.5" />
            {showSampleGuest ? "Khách mẫu" : "Quý khách"}
          </button>

          {wedding.envelopeEnabled && (
            <button
              type="button"
              onClick={() => setEnvelopeClosed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              {envelopeClosed ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đóng xem trước phong bì
                </>
              ) : (
                <>
                  <MailOpen className="w-3.5 h-3.5 text-rose-600" />
                  Thử mở phong bì
                </>
              )}
            </button>
          )}
          <span className="hidden xl:inline text-[11px] text-zinc-400">
            Cập nhật trực tiếp (Real-time)
          </span>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start">
        <div
          className={`transition-all duration-300 relative bg-white shadow-xl border border-zinc-300/80 overflow-hidden ${
            viewport === "mobile"
              ? "w-[390px] max-w-full rounded-[2.25rem] ring-8 ring-zinc-900/90 min-h-[760px]"
              : "w-full max-w-4xl rounded-2xl min-h-[760px]"
          }`}
        >
          {/* Decorative notch in Mobile mode */}
          {viewport === "mobile" && (
            <div className="sticky top-0 z-40 h-5 bg-zinc-900 flex items-center justify-center">
              <span className="w-20 h-3 rounded-full bg-zinc-800" />
            </div>
          )}

          <div
            className={
              viewport === "mobile"
                ? "h-[740px] overflow-y-auto relative"
                : "min-h-[760px] relative"
            }
          >
            <TemplateRenderer
              data={{
                id: wedding.id,
                slug: wedding.slug,
                title: wedding.title,
                templateSlug: wedding.templateSlug,
                envelopeEnabled: wedding.envelopeEnabled,
                themeConfig: wedding.themeConfig,
                coupleInfo: wedding.coupleInfo,
                musicConfig: wedding.musicConfig,
                ogConfig: wedding.ogConfig,
                events: wedding.events,
                loveStories: wedding.loveStories,
                galleryImages: wedding.galleryImages,
                bankAccounts: wedding.bankAccounts,
                previewGuest: showSampleGuest
                  ? {
                      salutation: "Anh",
                      name: "Minh Quân",
                      companion: "và người thương",
                    }
                  : undefined,
              }}
              isPreview
              forceEnvelopeClosed={envelopeClosed}
              onEnvelopeOpened={() => setEnvelopeClosed(false)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
