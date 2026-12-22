import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateUniqueGuestCodes } from "@/lib/guest-code";
import { isWeddingUnlocked } from "@/lib/public-security";
import { auth } from "@/auth";

const rsvpSchema = z.object({
  code: z.string().trim().max(32).optional().nullable(),
  salutation: z.string().trim().max(40).optional().default("Quý khách"),
  guestName: z.string().trim().min(1, "Vui lòng nhập họ tên của bạn").max(100),
  rsvpStatus: z.enum(["ATTENDING", "DECLINED", "MAYBE"]),
  attendingCount: z.number().int().min(0).max(20).default(1),
  attendingEventIds: z.array(z.string()).default([]),
  note: z.string().trim().max(500).optional().nullable(),
  website: z.string().optional(), // Honeypot
});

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
      events: { select: { id: true } },
    },
  });

  if (!wedding) {
    return NextResponse.json(
      { error: "Không tìm thấy thiệp cưới." },
      { status: 404 }
    );
  }

  if (wedding.status === "ARCHIVED") {
    return NextResponse.json(
      { error: "Thiệp cưới đã lưu trữ và ngừng nhận phản hồi RSVP." },
      { status: 403 }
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
        { error: "Bạn cần nhập mật khẩu để gửi phản hồi." },
        { status: 401 }
      );
    }
  }

  try {
    const body = await req.json();
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu xác nhận không hợp lệ." },
        { status: 400 }
      );
    }

    // Honeypot chống bot
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }

    const validEventIds = new Set(wedding.events.map((e) => e.id));
    const cleanedEventIds = parsed.data.attendingEventIds.filter((eid) =>
      validEventIds.has(eid)
    );
    const count =
      parsed.data.rsvpStatus === "ATTENDING"
        ? Math.max(1, parsed.data.attendingCount)
        : 0;

    // 1. Nếu có ?g=code hợp lệ -> cập nhật đúng record Guest (cho phép sửa lại nếu đổi kế hoạch)
    if (parsed.data.code) {
      const existingGuest = await prisma.guest.findFirst({
        where: {
          weddingId: wedding.id,
          uniqueCode: { equals: parsed.data.code, mode: "insensitive" },
        },
        select: { id: true, openedAt: true },
      });

      if (existingGuest) {
        const updated = await prisma.guest.update({
          where: { id: existingGuest.id },
          data: {
            status: "RESPONDED",
            openedAt: existingGuest.openedAt ?? new Date(),
            rsvpStatus: parsed.data.rsvpStatus,
            attendingCount: count,
            attendingEventIds:
              parsed.data.rsvpStatus === "ATTENDING" ? cleanedEventIds : [],
            note: parsed.data.note || null,
          },
          select: {
            id: true,
            uniqueCode: true,
            rsvpStatus: true,
            attendingCount: true,
            attendingEventIds: true,
            note: true,
          },
        });

        return NextResponse.json({
          success: true,
          updated: true,
          rsvp: updated,
        });
      }
    }

    // 2. Nếu vào qua link chung -> tạo record khách mới ghi nhận RSVP
    const [newCode] = await generateUniqueGuestCodes(wedding.id, 1);
    const created = await prisma.guest.create({
      data: {
        weddingId: wedding.id,
        uniqueCode: newCode,
        salutation: parsed.data.salutation || "Quý khách",
        name: parsed.data.guestName,
        status: "RESPONDED",
        openedAt: new Date(),
        rsvpStatus: parsed.data.rsvpStatus,
        attendingCount: count,
        attendingEventIds:
          parsed.data.rsvpStatus === "ATTENDING" ? cleanedEventIds : [],
        note: parsed.data.note || null,
      },
      select: {
        id: true,
        uniqueCode: true,
        rsvpStatus: true,
        attendingCount: true,
        attendingEventIds: true,
        note: true,
      },
    });

    return NextResponse.json(
      { success: true, updated: false, rsvp: created },
      { status: 201 }
    );
  } catch (err) {
    console.error("Public RSVP error:", err);
    return NextResponse.json(
      { error: "Không thể gửi xác nhận tham dự lúc này." },
      { status: 500 }
    );
  }
}
