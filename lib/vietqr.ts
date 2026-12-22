export interface VietnamBank {
  code: string;
  shortName: string;
  name: string;
}

export const VIETNAM_BANKS: VietnamBank[] = [
  { code: "VCB", shortName: "Vietcombank", name: "Ngân hàng TMCP Ngoại Thương Việt Nam" },
  { code: "TCB", shortName: "Techcombank", name: "Ngân hàng TMCP Kỹ Thương Việt Nam" },
  { code: "MB", shortName: "MB Bank", name: "Ngân hàng TMCP Quân Đội" },
  { code: "BIDV", shortName: "BIDV", name: "Ngân hàng TMCP Đầu Tư và Phát Triển Việt Nam" },
  { code: "ICB", shortName: "VietinBank", name: "Ngân hàng TMCP Công Thương Việt Nam" },
  { code: "ACB", shortName: "ACB", name: "Ngân hàng TMCP Á Châu" },
  { code: "VPB", shortName: "VPBank", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
  { code: "TPB", shortName: "TPBank", name: "Ngân hàng TMCP Tiên Phong" },
  { code: "STB", shortName: "Sacombank", name: "Ngân hàng TMCP Sài Gòn Thương Tín" },
  { code: "VIB", shortName: "VIB", name: "Ngân hàng TMCP Quốc Tế Việt Nam" },
  { code: "HDB", shortName: "HDBank", name: "Ngân hàng TMCP Phát Triển TP.HCM" },
  { code: "MSB", shortName: "MSB", name: "Ngân hàng TMCP Hàng Hải Việt Nam" },
  { code: "SHB", shortName: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội" },
  { code: "OCB", shortName: "OCB", name: "Ngân hàng TMCP Phương Đông" },
  { code: "VBA", shortName: "Agribank", name: "Ngân hàng Nông Nghiệp và Phát Triển Nông Thôn" },
  { code: "EIB", shortName: "Eximbank", name: "Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam" },
  { code: "SEAB", shortName: "SeABank", name: "Ngân hàng TMCP Đông Nam Á" },
  { code: "LPB", shortName: "LPBank", name: "Ngân hàng TMCP Lộc Phát Việt Nam" },
  { code: "CAKE", shortName: "CAKE", name: "Ngân hàng số CAKE by VPBank" },
  { code: "TIMO", shortName: "Timo", name: "Ngân hàng số Timo" },
];

/**
 * Tạo URL ảnh VietQR chuẩn từ img.vietqr.io
 */
export function buildVietQrUrl(params: {
  bankCode: string;
  accountNumber: string;
  accountName?: string;
  addInfo?: string;
  amount?: number;
  template?: "compact2" | "compact" | "qr_only" | "print";
}): string {
  const bankCode = encodeURIComponent(params.bankCode.trim());
  const accountNumber = encodeURIComponent(params.accountNumber.replace(/\s+/g, ""));
  const template = params.template ?? "compact2";

  if (!bankCode || !accountNumber) return "";

  const search = new URLSearchParams();
  if (params.addInfo?.trim()) {
    search.set("addInfo", params.addInfo.trim());
  }
  if (params.accountName?.trim()) {
    search.set("accountName", params.accountName.trim());
  }
  if (params.amount && params.amount > 0) {
    search.set("amount", String(Math.round(params.amount)));
  }

  const query = search.toString();
  return `https://img.vietqr.io/image/${bankCode}-${accountNumber}-${template}.png${query ? `?${query}` : ""}`;
}
