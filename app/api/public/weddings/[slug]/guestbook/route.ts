import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashClientIp, isWeddingUnlocked } from "@/lib/public-security";
import { auth } from "@/auth";

const postWishSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên của bạn")
    .max(80, "Tên tối đa 80 ký tự"),
  message: z
    .string()
    .trim()
    .min(2, "Vui lòng nhập lời chúc")
    .max(1000, "Lời chúc tối đa 1000 ký tự"),
  website: z.string().optional(), // Honeypot field
});

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(
    30,
    Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10)
  );

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    select: { id: true, userId: true, status: true, passwordHash: true },
  });

  if (!wedding) {
    return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
  }

  const session = await auth();
  const isOwner =
    session?.user?.id === wedding.userId || session?.user?.role === "ADMIN";

  if (wedding.status === "DRAFT" && !isOwner) {
    return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
  }

  if (wedding.passwordHash && !isOwner) {
    const unlocked = await isWeddingUnlocked(wedding.id, wedding.passwordHash);
    if (!unlocked) {
      return NextResponse.json({ error: "Cần mật khẩu." }, { status: 401 });
    }
  }

  const [entries, total] = await Promise.all([
    prisma.guestbookEntry.findMany({
      where: { weddingId: wedding.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        guestName: true,
        message: true,
        createdAt: true,
      },
    }),
    prisma.guestbookEntry.count({
      where: { weddingId: wedding.id, status: "APPROVED" },
    }),
  ]);

  return NextResponse.json({
    entries: entries.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
    total,
    page,
    hasMore: page * limit < total,
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const wedding = await prisma.wedding.findUnique({
    where: { slug },
    select: {
      id: true,
      userId: true,
      status: true,
      passwordHash: true,
      guestbookModeration: true,
    },
  });

  if (!wedding) {
    return NextResponse.json(
      { error: "Không tìm thấy thiệp cưới." },
      { status: 404 }
    );
  }

  const session = await auth();
  const isOwner =
    session?.user?.id === wedding.userId || session?.user?.role === "ADMIN";

  if (wedding.status === "DRAFT" && !isOwner) {
    return NextResponse.json(
      { error: "Thiệp cưới chưa phát hành." },
      { status: 404 }
    );
  }

  if (wedding.passwordHash && !isOwner) {
    const unlocked = await isWeddingUnlocked(wedding.id, wedding.passwordHash);
    if (!unlocked) {
      return NextResponse.json(
        { error: "Vui lòng mở khóa thiệp trước khi gửi lời chúc." },
        { status: 401 }
      );
    }
  }

  try {
    const body = await req.json();
    const parsed = postWishSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    // 1. Honeypot chống bot spam: trả về thành công giả nhưng không lưu DB
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        {
          pending: false,
          entry: {
            id: `bot-${Date.now()}`,
            guestName: parsed.data.guestName,
            message: parsed.data.message,
            createdAt: new Date().toISOString(),
          },
        },
        { status: 201 }
      );
    }

    // 2. Rate-limit theo IP hash (tối đa 3 lời chúc / 10 phút, cách nhau >= 20 giây)
    const ipHash = hashClientIp(req);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentEntries = await prisma.guestbookEntry.findMany({
      where: {
        weddingId: wedding.id,
        ipHash,
        createdAt: { gte: tenMinutesAgo },
      },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    if (recentEntries.length >= 3) {
      return NextResponse.json(
        {
          error:
            "Bạn đã gửi quá nhiều lời chúc trong ít phút qua. Vui lòng thử lại sau ít phút nhé!",
        },
        { status: 429 }
      );
    }

    if (
      recentEntries[0] &&
      Date.now() - recentEntries[0].createdAt.getTime() < 20_000
    ) {
      return NextResponse.json(
        { error: "Vui lòng đợi 20 giây trước khi gửi thêm lời chúc." },
        { status: 429 }
      );
    }

    const initialStatus = wedding.guestbookModeration ? "PENDING" : "APPROVED";

    const created = await prisma.guestbookEntry.create({
      data: {
        weddingId: wedding.id,
        guestName: parsed.data.guestName,
        message: parsed.data.message,
        status: initialStatus,
        ipHash,
      },
      select: {
        id: true,
        guestName: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        pending: created.status === "PENDING",
        entry: {
          id: created.id,
          guestName: created.guestName,
          message: created.message,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Post guestbook error:", err);
    return NextResponse.json(
      { error: "Không thể gửi lời chúc lúc này." },
      { status: 500 }
    );
  }
}
