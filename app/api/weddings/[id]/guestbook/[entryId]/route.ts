import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { hasFeature } from "@/lib/feature-flags";

const updateEntrySchema = z.object({
  status: z.enum(["APPROVED", "PENDING", "HIDDEN"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; entryId: string }> }
) {
  const { id, entryId } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  if (!hasFeature(wedding.plan, "guestbook_moderation")) {
    return NextResponse.json(
      { error: "Gói hiện tại chưa hỗ trợ kiểm duyệt sổ lưu bút." },
      { status: 403 }
    );
  }

  const existing = await prisma.guestbookEntry.findFirst({
    where: { id: entryId, weddingId: id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy lời chúc." },
      { status: 404 }
    );
  }

  const body = await req.json();
  const parsed = updateEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Trạng thái không hợp lệ." },
      { status: 400 }
    );
  }

  const entry = await prisma.guestbookEntry.update({
    where: { id: entryId },
    data: { status: parsed.data.status },
    select: {
      id: true,
      weddingId: true,
      guestName: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    entry: {
      ...entry,
      createdAt: entry.createdAt.toISOString(),
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; entryId: string }> }
) {
  const { id, entryId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const deleted = await prisma.guestbookEntry.deleteMany({
    where: { id: entryId, weddingId: id },
  });
  if (deleted.count === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy lời chúc." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true });
}
