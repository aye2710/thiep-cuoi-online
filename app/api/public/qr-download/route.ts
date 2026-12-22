import { NextResponse } from "next/server";
import { buildVietQrUrl } from "@/lib/vietqr";

/**
 * Proxy tải ảnh VietQR same-origin để thuộc tính `download` hoạt động ổn định trên
 * Chrome, Safari iOS và Zalo WebView (không bị chặn do cross-origin).
 * Chỉ cho phép sinh URL từ tham số bankCode/accountNumber hợp lệ (chống SSRF).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const bankCode = (searchParams.get("bankCode") || "").replace(/[^A-Za-z0-9]/g, "");
  const accountNumber = (searchParams.get("accountNumber") || "").replace(/[^A-Za-z0-9]/g, "");
  const accountName = (searchParams.get("accountName") || "").slice(0, 100);
  const addInfo = (searchParams.get("addInfo") || "").slice(0, 160);

  if (!bankCode || !accountNumber) {
    return NextResponse.json(
      { error: "Thiếu thông tin ngân hàng." },
      { status: 400 }
    );
  }

  const qrUrl = buildVietQrUrl({
    bankCode,
    accountNumber,
    accountName,
    addInfo,
    template: "compact2",
  });

  try {
    const upstream = await fetch(qrUrl, { cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Không thể tải ảnh mã VietQR lúc này." },
        { status: 502 }
      );
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const contentType = upstream.headers.get("content-type") || "image/png";

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="vietqr-${bankCode}-${accountNumber}.png"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Lỗi kết nối tới dịch vụ VietQR." },
      { status: 502 }
    );
  }
}
