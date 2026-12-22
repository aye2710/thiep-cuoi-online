"use client";

import { useState } from "react";
import {
  Trash2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
} from "lucide-react";
import type { AdminOrphanReport } from "@/types/admin";
import { formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function AdminMediaCleanupTab({
  onCleaned,
}: {
  onCleaned: (totalFiles: number, totalBytes: number) => void;
}) {
  const [report, setReport] = useState<AdminOrphanReport | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleScan() {
    setScanning(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/media/orphans");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Quét file rác thất bại.");
        return;
      }
      const rep: AdminOrphanReport = data.report;
      setReport(rep);
      setSelectedKeys(rep.orphans.map((o) => o.key));
      onCleaned(rep.totalFiles, rep.totalBytes);
    } catch {
      setError("Lỗi kết nối khi quét storage.");
    } finally {
      setScanning(false);
    }
  }

  async function handleCleanup() {
    if (!report || selectedKeys.length === 0) return;
    const ok = window.confirm(
      `Bạn chắc chắn muốn xóa vĩnh viễn ${selectedKeys.length} file rác khỏi storage? Thao tác không thể hoàn tác.`
    );
    if (!ok) return;

    setCleaning(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/media/orphans", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys: selectedKeys }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Xóa file rác thất bại.");
        return;
      }
      const nextRep: AdminOrphanReport = data.report;
      setReport(nextRep);
      setSelectedKeys(nextRep.orphans.map((o) => o.key));
      onCleaned(nextRep.totalFiles, nextRep.totalBytes);
      setMessage(
        `Đã dọn sạch ${data.deletedCount} file rác, giải phóng ${formatBytes(
          data.freedBytes
        )}.`
      );
    } finally {
      setCleaning(false);
    }
  }

  function toggleKey(key: string) {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Dọn rác Media (Orphan Files Cleanup)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Quét toàn bộ ảnh WebP &amp; tệp MP3 trên storage, đối chiếu với mọi bảng trong DB để phát hiện và xóa các file không còn được tham chiếu.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={scanning}
            onClick={handleScan}
          >
            {scanning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            Quét file rác
          </Button>
          {report && report.orphanCount > 0 && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={cleaning || selectedKeys.length === 0}
              onClick={handleCleanup}
            >
              {cleaning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              Xóa {selectedKeys.length} file rác
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}

      {!report ? (
        <div className="rounded-xl border border-dashed border-zinc-200 p-10 text-center text-xs text-zinc-500">
          Bấm nút <strong>Quét file rác</strong> để kiểm tra các tệp ảnh/MP3 không còn liên kết với bất kỳ thiệp cưới nào.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3">
              <p className="text-zinc-500">Tổng file trên storage</p>
              <p className="text-base font-bold text-zinc-900 mt-1">
                {report.totalFiles} ({formatBytes(report.totalBytes)})
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
              <p className="text-emerald-700">Đang được tham chiếu</p>
              <p className="text-base font-bold text-emerald-800 mt-1">
                {report.referencedCount} file
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
              <p className="text-amber-700">File rác phát hiện</p>
              <p className="text-base font-bold text-amber-800 mt-1">
                {report.orphanCount} file
              </p>
            </div>
            <div className="rounded-xl bg-red-50 border border-red-200 p-3">
              <p className="text-red-700">Dung lượng có thể giải phóng</p>
              <p className="text-base font-bold text-red-800 mt-1">
                {formatBytes(report.orphanBytes)}
              </p>
            </div>
          </div>

          {report.orphans.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6 text-center text-xs text-emerald-800 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              <p className="font-semibold">
                Storage hoàn toàn sạch sẽ! Không có file rác nào.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-200 overflow-hidden">
              <div className="bg-amber-50/70 px-4 py-2 border-b border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Kiểm tra danh sách các file không có trong DB trước khi bấm xóa.
              </div>
              <div className="max-h-72 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase text-zinc-500 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 w-10">
                        <input
                          type="checkbox"
                          checked={selectedKeys.length === report.orphans.length}
                          onChange={(e) =>
                            setSelectedKeys(
                              e.target.checked
                                ? report.orphans.map((o) => o.key)
                                : []
                            )
                          }
                        />
                      </th>
                      <th className="px-3 py-2">Đường dẫn tệp (Key)</th>
                      <th className="px-3 py-2">Dung lượng</th>
                      <th className="px-3 py-2">Cập nhật lúc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {report.orphans.map((file) => (
                      <tr key={file.key} className="hover:bg-zinc-50">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedKeys.includes(file.key)}
                            onChange={() => toggleKey(file.key)}
                          />
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-zinc-700 break-all">
                          {file.key}
                        </td>
                        <td className="px-3 py-2 font-medium text-zinc-900">
                          {formatBytes(file.sizeBytes)}
                        </td>
                        <td className="px-3 py-2 text-zinc-500">
                          {file.lastModified.slice(0, 16).replace("T", " ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
