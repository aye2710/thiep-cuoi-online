import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getUnlockCookieName,
  signUnlockToken,
} from "@/lib/public-security";

const unlockSchema = z.object({
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    select: { id: true, passwordHash: true, status: true },
  });

  if (!wedding) {
    return NextResponse.json(
      { error: "Không tìm thấy thiệp cưới." },
      { status: 404 }
    );
  }

  if (!wedding.passwordHash) {
    return NextResponse.json({ unlocked: true });
  }

  try {
    const body = await req.json();
    const parsed = unlockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu xem thiệp." },
        { status: 400 }
      );
    }

    const ok = await bcrypt.compare(parsed.data.password, wedding.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Mật khẩu không chính xác. Vui lòng thử lại." },
        { status: 401 }
      );
    }

    const token = signUnlockToken(wedding.id, wedding.passwordHash);
    const res = NextResponse.json({ unlocked: true });

    res.cookies.set(getUnlockCookieName(wedding.id), token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 ngày
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Không thể xác thực mật khẩu lúc này." },
      { status: 500 }
    );
  }
}
