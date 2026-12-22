import * as XLSX from "xlsx";
import type {
  GuestDTO,
  GuestbookEntryDTO,
  ParsedGuestImportRow,
  WeddingEventSummaryDTO,
} from "@/types/crm";

function normalizeHeader(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function pickCell(
  row: Record<string, unknown>,
  normalizedKeys: Record<string, string>,
  candidates: string[]
): string {
  for (const c of candidates) {
    const rawKey = normalizedKeys[c];
    if (rawKey !== undefined && row[rawKey] !== undefined && row[rawKey] !== null) {
      return String(row[rawKey]).trim();
    }
  }
  return "";
}

/**
 * Parse file Excel (.xlsx/.xls) hoặc CSV thành danh sách dòng kèm thông báo lỗi từng dòng.
 */
export function parseGuestSpreadsheet(
  data: ArrayBuffer
): ParsedGuestImportRow[] {
  const workbook = XLSX.read(data, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  const parsed: ParsedGuestImportRow[] = [];

  rawRows.forEach((rawRow, idx) => {
    const rowNumber = idx + 2; // Row 1 là header
    const normalizedKeyMap: Record<string, string> = {};
    for (const key of Object.keys(rawRow)) {
      normalizedKeyMap[normalizeHeader(key)] = key;
    }

    const salutation = pickCell(rawRow, normalizedKeyMap, [
      "danh_xung",
      "xung_ho",
      "salutation",
      "prefix",
    ]);
    const name = pickCell(rawRow, normalizedKeyMap, [
      "ten_khach",
      "ho_ten",
      "ho_va_ten",
      "ten",
      "name",
      "guest_name",
    ]);
    const companion = pickCell(rawRow, normalizedKeyMap, [
      "di_kem",
      "nguoi_di_kem",
      "companion",
    ]);
    const groupName = pickCell(rawRow, normalizedKeyMap, [
      "nhom_khach",
      "nhom",
      "group",
      "group_name",
    ]);
    const note = pickCell(rawRow, normalizedKeyMap, [
      "ghi_chu",
      "note",
      "notes",
    ]);

    // Bỏ qua dòng hoàn toàn trống
    if (!salutation && !name && !companion && !groupName && !note) {
      return;
    }

    const errors: string[] = [];
    if (!salutation) {
      errors.push("Thiếu Danh xưng (VD: Anh, Chị, Bạn, Bác...)");
    } else if (salutation.length > 40) {
      errors.push("Danh xưng quá dài (tối đa 40 ký tự)");
    }

    if (!name) {
      errors.push("Thiếu Tên khách mời");
    } else if (name.length > 100) {
      errors.push("Tên khách quá dài (tối đa 100 ký tự)");
    }

    if (companion.length > 100) {
      errors.push("Phần đi kèm quá dài (tối đa 100 ký tự)");
    }

    parsed.push({
      rowNumber,
      salutation,
      name,
      companion,
      groupName,
      note,
      errors,
    });
  });

  return parsed;
}

/**
 * Tạo file Excel mẫu (.xlsx) cho tính năng Import danh sách khách mời.
 */
export function buildGuestTemplateWorkbook(): Buffer {
  const sampleRows = [
    {
      "Danh xưng": "Anh",
      "Tên khách": "Nguyễn Minh Quân",
      "Đi kèm": "cùng gia đình",
      "Nhóm khách": "Bạn Chú rể",
      "Ghi chú": "Bạn đại học",
    },
    {
      "Danh xưng": "Chị",
      "Tên khách": "Trần Thu Trang",
      "Đi kèm": "và người thương",
      "Nhóm khách": "Đồng nghiệp Cô dâu",
      "Ghi chú": "",
    },
    {
      "Danh xưng": "Bác",
      "Tên khách": "Lê Văn Hùng",
      "Đi kèm": "cùng gia đình",
      "Nhóm khách": "Họ hàng Nhà trai",
      "Ghi chú": "Ưu tiên bàn đầu",
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws["!cols"] = [
    { wch: 14 },
    { wch: 24 },
    { wch: 20 },
    { wch: 22 },
    { wch: 24 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "DanhSachKhachMoi");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

const GUEST_STATUS_VI: Record<string, string> = {
  NOT_SENT: "Chưa gửi",
  SENT: "Đã gửi",
  OPENED: "Đã mở thiệp",
  RESPONDED: "Đã phản hồi",
};

const RSVP_STATUS_VI: Record<string, string> = {
  PENDING: "Chưa phản hồi",
  ATTENDING: "Sẽ tham dự",
  MAYBE: "Cân nhắc",
  DECLINED: "Không tham dự",
};

/**
 * Xuất toàn bộ danh sách khách mời kèm RSVP ra file .xlsx.
 */
export function buildGuestsExportWorkbook(params: {
  guests: GuestDTO[];
  events: WeddingEventSummaryDTO[];
  baseUrl: string;
  slug: string;
}): Buffer {
  const eventMap = new Map(params.events.map((e) => [e.id, e.title]));
  const cleanBase = params.baseUrl.replace(/\/+$/, "");

  const rows = params.guests.map((g, idx) => {
    const attendingTitles = (g.attendingEventIds || [])
      .map((eid) => eventMap.get(eid))
      .filter(Boolean)
      .join(", ");

    return {
      STT: idx + 1,
      "Mã khách": g.uniqueCode,
      "Danh xưng": g.salutation,
      "Tên khách": g.name,
      "Đi kèm": g.companion ?? "",
      "Nhóm khách": g.group?.name ?? "Chưa phân nhóm",
      "Trạng thái gửi": GUEST_STATUS_VI[g.status] ?? g.status,
      "Trạng thái RSVP": RSVP_STATUS_VI[g.rsvpStatus] ?? g.rsvpStatus,
      "Số người tham dự": g.rsvpStatus === "ATTENDING" ? g.attendingCount : 0,
      "Sự kiện tham dự": attendingTitles,
      "Link thiệp cá nhân": `${cleanBase}/${params.slug}?g=${g.uniqueCode}`,
      "Ghi chú": g.note ?? "",
    };
  });

  const ws = XLSX.utils.json_to_sheet(
    rows.length > 0
      ? rows
      : [
          {
            STT: "",
            "Mã khách": "",
            "Danh xưng": "",
            "Tên khách": "",
            "Đi kèm": "",
            "Nhóm khách": "",
            "Trạng thái gửi": "",
            "Trạng thái RSVP": "",
            "Số người tham dự": "",
            "Sự kiện tham dự": "",
            "Link thiệp cá nhân": "",
            "Ghi chú": "",
          },
        ]
  );

  ws["!cols"] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 12 },
    { wch: 24 },
    { wch: 20 },
    { wch: 20 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 28 },
    { wch: 42 },
    { wch: 28 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "KhachMoi_RSVP");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

const GUESTBOOK_STATUS_VI: Record<string, string> = {
  APPROVED: "Đang hiển thị",
  PENDING: "Chờ duyệt",
  HIDDEN: "Đã ẩn",
};

/**
 * Xuất danh sách lời chúc Sổ lưu bút ra file .xlsx.
 */
export function buildGuestbookExportWorkbook(
  entries: GuestbookEntryDTO[]
): Buffer {
  const rows = entries.map((e, idx) => ({
    STT: idx + 1,
    "Tên người chúc": e.guestName,
    "Nội dung lời chúc": e.message,
    "Trạng thái": GUESTBOOK_STATUS_VI[e.status] ?? e.status,
    "Thời gian gửi": new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(e.createdAt)),
  }));

  const ws = XLSX.utils.json_to_sheet(
    rows.length > 0
      ? rows
      : [
          {
            STT: "",
            "Tên người chúc": "",
            "Nội dung lời chúc": "",
            "Trạng thái": "",
            "Thời gian gửi": "",
          },
        ]
  );

  ws["!cols"] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 60 },
    { wch: 16 },
    { wch: 20 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "SoLuuBut");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
