import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireApiSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      error: NextResponse.json(
        { error: "Bạn cần đăng nhập để thực hiện thao tác này." },
        { status: 401 }
      ),
      session: null,
    };
  }
  return { error: null, session };
}

export async function requireAdminSession() {
  const { error, session } = await requireApiSession();
  if (error || !session) {
    return { error: error!, session: null };
  }

  if (session.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Bạn không có quyền quản trị viên (ADMIN)." },
        { status: 403 }
      ),
      session: null,
    };
  }

  return { error: null, session };
}

export async function requireWeddingOwner(weddingId: string) {
  const { error, session } = await requireApiSession();
  if (error || !session) {
    return { error: error!, session: null, wedding: null };
  }

  const wedding = await prisma.wedding.findUnique({
    where: { id: weddingId },
    include: { template: true },
  });

  if (!wedding) {
    return {
      error: NextResponse.json(
        { error: "Không tìm thấy thiệp cưới." },
        { status: 404 }
      ),
      session,
      wedding: null,
    };
  }

  const isOwner = wedding.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return {
      error: NextResponse.json(
        { error: "Bạn không có quyền truy cập thiệp cưới này." },
        { status: 403 }
      ),
      session,
      wedding: null,
    };
  }

  return { error: null, session, wedding };
}
