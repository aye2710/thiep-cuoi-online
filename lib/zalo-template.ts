export const DEFAULT_ZALO_INVITE_TEMPLATE = `Trân trọng kính mời {danh_xung} {ten} {di_kem} đến chung vui trong lễ cưới của chúng mình! 💐
Xem thiệp cưới điện tử & xác nhận tham dự tại đây nhé:
{link}`;

export const SALUTATION_SUGGESTIONS = [
  "Anh",
  "Chị",
  "Bạn",
  "Em",
  "Bác",
  "Chú",
  "Cô",
  "Dì",
  "Cậu",
  "Mợ",
  "Ông",
  "Bà",
  "Thầy",
  "Quý khách",
];

export const COMPANION_SUGGESTIONS = [
  "cùng gia đình",
  "và người thương",
  "và gia đình nhỏ",
  "cùng vợ/chồng",
];

/**
 * Thay thế các biến {danh_xung}, {ten}, {di_kem}, {link} trong mẫu tin nhắn mời.
 * Tự động dọn khoảng trắng thừa khi {di_kem} rỗng.
 */
export function renderInviteMessage(
  template: string | null | undefined,
  params: {
    salutation: string;
    name: string;
    companion?: string | null;
    link: string;
  }
): string {
  const tpl = (template?.trim() || DEFAULT_ZALO_INVITE_TEMPLATE);
  const companionVal = params.companion?.trim() ?? "";

  return tpl
    .replace(/\{danh_xung\}/gi, params.salutation.trim())
    .replace(/\{ten\}/gi, params.name.trim())
    .replace(/\{di_kem\}/gi, companionVal)
    .replace(/\{link\}/gi, params.link.trim())
    // Dọn khoảng trắng đôi trên cùng một dòng (giữ nguyên xuống dòng)
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ ([,.!?:;])/g, "$1")
    .trim();
}
