"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Save,
  Loader2,
  MessageCircle,
  Link2,
  RotateCcw,
} from "lucide-react";
import {
  DEFAULT_ZALO_INVITE_TEMPLATE,
  renderInviteMessage,
} from "@/lib/zalo-template";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ZaloInviteComposerProps {
  weddingId: string;
  slug: string;
  baseUrl: string;
  template: string;
  onTemplateChange: (next: string) => void;
}

const VARIABLES = [
  { token: "{danh_xung}", label: "Danh xưng" },
  { token: "{ten}", label: "Tên khách" },
  { token: "{di_kem}", label: "Đi kèm" },
  { token: "{link}", label: "Link thiệp" },
];

export function ZaloInviteComposer({
  weddingId,
  slug,
  baseUrl,
  template,
  onTemplateChange,
}: ZaloInviteComposerProps) {
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedPublicLink, setCopiedPublicLink] = useState(false);
  const [copiedGroupMsg, setCopiedGroupMsg] = useState(false);

  const cleanBase = baseUrl.replace(/\/+$/, "");
  const publicUrl = `${cleanBase}/${slug}`;

  function insertVariable(token: string) {
    onTemplateChange(`${template}${template.endsWith(" ") || !template ? "" : " "}${token}`);
  }

  async function handleSaveTemplate() {
    setSaving(true);
    setSavedNotice(false);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/crm-settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteMessageTemplate: template }),
      });
      if (res.ok) {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy(text: string, which: "link" | "groupMsg") {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "link") {
        setCopiedPublicLink(true);
        setTimeout(() => setCopiedPublicLink(false), 1800);
      } else {
        setCopiedGroupMsg(true);
        setTimeout(() => setCopiedGroupMsg(false), 1800);
      }
    } catch {
      // ignore clipboard errors
    }
  }

  const sampleRendered = renderInviteMessage(template, {
    salutation: "Anh",
    name: "Minh Quân",
    companion: "và người thương",
    link: `${publicUrl}?g=A7K9P2`,
  });

  const groupMessage = renderInviteMessage(template, {
    salutation: "mọi người",
    name: "",
    companion: "",
    link: publicUrl,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Left 2 cols: Zalo Message Template Editor */}
      <div className="lg:col-span-2 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-sky-600" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                Mẫu tin nhắn mời nhanh qua Zalo
              </h3>
              <p className="text-[11px] text-zinc-500">
                Dùng biến tự động để cá nhân hóa khi bấm &ldquo;Copy lời mời&rdquo; cho từng khách.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onTemplateChange(DEFAULT_ZALO_INVITE_TEMPLATE)}
              title="Khôi phục mẫu mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mặc định
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveTemplate}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : savedNotice ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {savedNotice ? "Đã lưu mẫu" : "Lưu mẫu"}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-500 mr-1">Chèn biến:</span>
          {VARIABLES.map((v) => (
            <button
              key={v.token}
              type="button"
              onClick={() => insertVariable(v.token)}
              className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-mono font-medium text-sky-700 hover:bg-sky-100 transition cursor-pointer"
            >
              {v.token}{" "}
              <span className="font-sans text-sky-600/80">({v.label})</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Textarea
            rows={4}
            value={template}
            onChange={(e) => onTemplateChange(e.target.value)}
            placeholder={DEFAULT_ZALO_INVITE_TEMPLATE}
            className="text-xs leading-relaxed"
          />
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Xem trước tin nhắn Zalo
            </p>
            <p className="text-xs text-zinc-800 whitespace-pre-line leading-relaxed">
              {sampleRendered}
            </p>
          </div>
        </div>
      </div>

      {/* Right col: Shared Public Link for Group Chat */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-rose-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              Link chung cho Group Chat
            </h3>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
            Dùng khi bạn muốn gửi thiệp vào nhóm Zalo công ty, lớp học hoặc họ hàng mà không gắn tên cá nhân.
          </p>

          <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-700 break-all">
            {publicUrl}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => handleCopy(publicUrl, "link")}
          >
            {copiedPublicLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Đã sao chép Link chung
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Link chung
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => handleCopy(groupMessage, "groupMsg")}
          >
            {copiedGroupMsg ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Đã sao chép tin nhắn Group
              </>
            ) : (
              <>
                <MessageCircle className="w-3.5 h-3.5" />
                Copy lời mời + Link chung
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
