"use client";

import { useState } from "react";
import {
  Download,
  Upload,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";
import type { GuestDTO, ParsedGuestImportRow } from "@/types/crm";
import { parseGuestSpreadsheet } from "@/lib/excel";
import { Button } from "@/components/ui/button";

interface GuestImportModalProps {
  weddingId: string;
  onClose: () => void;
  onImported: (guests: GuestDTO[]) => void;
}

export function GuestImportModal({
  weddingId,
  onClose,
  onImported,
}: GuestImportModalProps) {
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedGuestImportRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  const validRows = rows.filter((r) => r.errors.length === 0);
  const invalidRows = rows.filter((r) => r.errors.length > 0);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setError("");
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseGuestSpreadsheet(buffer);
      if (parsed.length === 0) {
        setError(
          "Không tìm thấy dữ liệu khách mời hợp lệ trong file. Vui lòng dùng đúng cột của file Excel mẫu."
        );
        setRows([]);
        return;
      }
      setRows(parsed);
    } catch {
      setError(
        "Không thể đọc file này. Vui lòng kiểm tra định dạng .xlsx, .xls hoặc .csv."
      );
      setRows([]);
    }
  }

  async function handleConfirmImport() {
    if (validRows.length === 0) return;
    setImporting(true);
    setError("");
    try {
      const res = await fetch(`/api/weddings/${weddingId}/guests/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          autoCreateGroups: false,
          rows: validRows.map((r) => ({
            salutation: r.salutation,
            name: r.name,
            companion: r.companion,
            groupName: "",
            note: r.note,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Import thất bại.");
        setImporting(false);
        return;
      }
      onImported(data.guests ?? []);
      onClose();
    } catch {
      setError("Lỗi kết nối khi lưu danh sách import.");
      setImporting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Import khách mời từ Excel / CSV
              </h2>
              <p className="text-xs text-zinc-500">
                Hệ thống tự kiểm tra lỗi từng dòng và sinh mã định danh 6 ký tự duy nhất cho mỗi khách.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
            <div className="text-xs text-zinc-700">
              <p className="font-semibold text-zinc-900">
                Bước 1: Tải file mẫu chuẩn cột
              </p>
              <p className="text-zinc-500 mt-0.5">
                Các cột hỗ trợ: <code className="font-mono">Danh xưng</code>,{" "}
                <code className="font-mono">Tên khách</code>,{" "}
                <code className="font-mono">Đi kèm</code>,{" "}
                <code className="font-mono">Nhóm khách</code>,{" "}
                <code className="font-mono">Ghi chú</code>.
              </p>
            </div>
            <a href={`/api/weddings/${weddingId}/guests/template`}>
              <Button type="button" variant="outline" size="sm">
                <Download className="w-3.5 h-3.5" />
                Tải file Excel mẫu
              </Button>
            </a>
          </div>

          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white p-6 text-center hover:border-rose-400 transition cursor-pointer">
            <Upload className="w-6 h-6 text-rose-500 mb-2" />
            <p className="text-xs font-semibold text-zinc-900">
              {fileName
                ? `Đã chọn: ${fileName} (bấm để đổi file khác)`
                : "Bước 2: Chọn file .xlsx, .xls hoặc .csv từ máy tính"}
            </p>
            <p className="text-[11px] text-zinc-500 mt-1">
              File sẽ được phân tích và kiểm tra lỗi ngay trên trình duyệt trước khi lưu.
            </p>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
          </label>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {rows.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Hợp lệ: {validRows.length} dòng
                  </span>
                  {invalidRows.length > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                      <AlertTriangle className="w-4 h-4" />
                      Lỗi (sẽ bỏ qua): {invalidRows.length} dòng
                    </span>
                  )}
                </div>
              </div>

              {/* Preview Table */}
              <div className="rounded-xl border border-zinc-200 overflow-hidden">
                <div className="max-h-64 overflow-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 sticky top-0 text-[11px] text-zinc-500 uppercase">
                      <tr>
                        <th className="px-3 py-2">Dòng</th>
                        <th className="px-3 py-2">Danh xưng</th>
                        <th className="px-3 py-2">Tên khách</th>
                        <th className="px-3 py-2">Đi kèm</th>
                        <th className="px-3 py-2">Kiểm tra</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {rows.map((r) => {
                        const hasErr = r.errors.length > 0;
                        return (
                          <tr
                            key={r.rowNumber}
                            className={hasErr ? "bg-red-50/70" : "bg-white"}
                          >
                            <td className="px-3 py-2 font-mono text-zinc-400">
                              #{r.rowNumber}
                            </td>
                            <td className="px-3 py-2 font-medium">
                              {r.salutation || (
                                <span className="text-red-500 italic">Trống</span>
                              )}
                            </td>
                            <td className="px-3 py-2 font-medium">
                              {r.name || (
                                <span className="text-red-500 italic">Trống</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-zinc-600">
                              {r.companion || "—"}
                            </td>
                            <td className="px-3 py-2">
                              {hasErr ? (
                                <span className="text-red-600 font-medium">
                                  {r.errors.join("; ")}
                                </span>
                              ) : (
                                <span className="text-emerald-600 font-medium">
                                  OK
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between gap-2">
          <p className="text-[11px] text-zinc-500">
            {validRows.length > 0
              ? `Sẵn sàng lưu ${validRows.length} khách mời hợp lệ.`
              : "Chọn file để xem trước dữ liệu."}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Đóng
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={validRows.length === 0 || importing}
              onClick={handleConfirmImport}
            >
              {importing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Lưu hàng loạt ({validRows.length} khách)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
