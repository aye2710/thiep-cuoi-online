import type { Metadata } from "next";
import { Be_Vietnam_Pro, Playfair_Display, Great_Vibes } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
});

const greatVibes = Great_Vibes({
  subsets: ["latin", "vietnamese"],
  weight: ["400"],
  variable: "--font-great-vibes",
});

export const metadata: Metadata = {
  title: {
    default: "Thiệp Cưới Online — Nền tảng tạo thiệp cưới điện tử hiện đại",
    template: "%s | Thiệp Cưới Online",
  },
  description:
    "Tạo thiệp cưới online tinh tế, hỗ trợ đa sự kiện, lịch âm dương tự động, VietQR mừng cưới và chia sẻ chuẩn Open Graph trên Zalo & Messenger.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${playfairDisplay.variable} ${greatVibes.variable}`}
    >
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
