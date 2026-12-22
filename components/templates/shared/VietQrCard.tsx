"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, Download, Heart, QrCode, RotateCcw } from "lucide-react";
import type { BankAccountDTO } from "@/types/wedding";
import { buildVietQrUrl } from "@/lib/vietqr";

export function VietQrCard({
  account,
  avatarUrl,
}: {
  account: BankAccountDTO;
  avatarUrl?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const customQr = account.customQrUrl?.trim() || "";
  const qrSrc =
    customQr ||
    buildVietQrUrl({
      bankCode: account.bankCode,
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      addInfo: account.defaultMessage ?? "Chuc mung hanh phuc",
      template: "compact2",
    });

  const downloadHref = customQr
    ? customQr
    : `/api/public/qr-download?${new URLSearchParams({
        bankCode: account.bankCode,
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        addInfo: account.defaultMessage ?? "Chuc mung hanh phuc",
      }).toString()}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Số tài khoản:", account.accountNumber);
    }
  }

  return (
    <div
      className="rounded-2xl border overflow-hidden shadow-md transition-all duration-500"
      style={{
        backgroundColor: "var(--w-surface)",
        borderColor: "var(--w-accent)",
      }}
    >
      {/* Sleek Editorial Header with Couple Avatar */}
      <div
        className="px-4 py-3 flex items-center justify-between gap-3 border-b"
        style={{
          backgroundColor: "color-mix(in srgb, var(--w-accent) 18%, var(--w-bg))",
          borderColor: "color-mix(in srgb, var(--w-accent) 45%, transparent)",
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="relative w-10 h-10 rounded-full overflow-hidden border flex items-center justify-center shrink-0"
            style={{
              borderColor: "var(--w-accent)",
              backgroundColor: "var(--w-surface)",
            }}
          >
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={account.side === "GROOM" ? "Chú rể" : "Cô dâu"}
                fill
                sizes="40px"
                loading="lazy"
                className="object-cover"
              />
            ) : (
              <Heart
                className="w-4 h-4 opacity-60"
                style={{ color: "var(--w-primary)" }}
              />
            )}
          </div>
          <div className="text-left min-w-0">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--w-primary)" }}
            >
              {account.side === "GROOM" ? "Nhà Trai" : "Nhà Gái"}
            </p>
            <p className="text-xs font-bold truncate">{account.bankName}</p>
          </div>
        </div>

        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold"
          style={{
            backgroundColor: "var(--w-surface)",
            color: "var(--w-primary)",
          }}
        >
          {account.bankCode}
        </span>
      </div>

      {/* Flipping Card Body: Info Front <-> QR Back */}
      {!showQr ? (
        <div className="p-5 text-center animate-story-flip space-y-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest opacity-60">
              Số tài khoản
            </p>
            <div className="mt-1 flex items-center justify-center gap-2">
              <p
                className="text-xl font-bold tracking-wider"
                style={{
                  fontFamily: "var(--w-font-heading)",
                  color: "var(--w-primary)",
                }}
              >
                {account.accountNumber}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                title="Sao chép số tài khoản"
                className="rounded-lg p-1.5 border transition hover:opacity-80 cursor-pointer"
                style={{
                  borderColor: "var(--w-accent)",
                  backgroundColor: "var(--w-bg)",
                  color: "var(--w-primary)",
                }}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            {copied && (
              <p className="text-[11px] font-medium text-emerald-600 mt-0.5">
                Đã sao chép số tài khoản!
              </p>
            )}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest opacity-60">
              Chủ tài khoản
            </p>
            <p className="text-xs font-bold uppercase tracking-wide mt-0.5">
              {account.accountName}
            </p>
          </div>

          {account.defaultMessage && (
            <p className="text-[11px] italic opacity-70">
              Lời nhắn: &ldquo;{account.defaultMessage}&rdquo;
            </p>
          )}

          {qrSrc && (
            <button
              type="button"
              onClick={() => setShowQr(true)}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-4 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: "var(--w-primary)" }}
            >
              <QrCode className="w-3.5 h-3.5" />
              Chạm để xem mã QR
            </button>
          )}
        </div>
      ) : (
        <div className="p-5 text-center animate-story-flip space-y-3">
          <div className="mx-auto w-48 h-48 relative rounded-xl overflow-hidden border border-zinc-200 bg-white flex items-center justify-center p-1">
            <Image
              src={qrSrc}
              alt={`Mã QR ${account.bankName}`}
              fill
              sizes="192px"
              loading="lazy"
              className="object-contain p-1"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href={downloadHref}
              download={`vietqr-${account.bankCode}-${account.accountNumber}.png`}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: "var(--w-primary)" }}
            >
              <Download className="w-3.5 h-3.5" />
              Tải ảnh QR
            </a>

            <button
              type="button"
              onClick={() => setShowQr(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                borderColor: "var(--w-accent)",
                color: "var(--w-primary)",
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Xem thông tin TK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
