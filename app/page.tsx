import Link from "next/link";
import { Heart, Sparkles, QrCode, Calendar, Smartphone, ArrowRight } from "lucide-react";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/70 via-white to-white">
      <header className="border-b border-rose-100/80 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-zinc-900">
            <span className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </span>
            <span className="text-lg tracking-tight">Thiệp Cưới Online</span>
          </Link>

          <nav className="flex items-center gap-3">
            {session?.user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 transition"
              >
                Vào Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 transition shadow-xs"
                >
                  Tạo thiệp miễn phí
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-24">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-xs font-medium text-rose-700 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Mở toàn bộ 100% tính năng miễn phí
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-zinc-900 leading-tight">
            Gửi trọn yêu thương qua từng cánh{" "}
            <span className="text-rose-600">thiệp cưới điện tử</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed">
            Thiết kế thiệp cưới tinh tế trong vài phút. Đổi mẫu giao diện không mất dữ liệu,
            hỗ trợ đa sự kiện, tự động đổi lịch âm dương, tích hợp VietQR mừng cưới và tối ưu hiển thị Zalo.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={session?.user ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-rose-700 transition shadow-sm"
            >
              Bắt đầu thiết kế ngay
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 py-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition"
            >
              Quản lý thiệp đã tạo
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-zinc-900">Đa sự kiện & Lịch Âm Dương</h3>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Quản lý Lễ Ăn Hỏi, Vu Quy, Thành Hôn, Báo Hỷ trên cùng một thiệp. Tự động quy đổi ngày âm lịch chuẩn Việt Nam.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-zinc-900">Hộp mừng cưới VietQR</h3>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Tách biệt tài khoản Nhà trai & Nhà gái, tự động sinh mã QR chuyển khoản chuẩn VietQR hoặc dùng ảnh QR riêng.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-zinc-900">Tối ưu Zalo & Mobile</h3>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Màn hình mở phong bì giúp phát nhạc mượt trên iOS & Zalo WebView. Live Preview tức thì theo khung điện thoại.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
