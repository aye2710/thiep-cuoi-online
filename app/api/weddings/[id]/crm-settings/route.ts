import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const crmSettingsSchema = z.object({
  inviteMessageTemplate: z.string().max(2000).optional().nullable(),
  guestbookModeration: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = crmSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu cài đặt không hợp lệ." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.inviteMessageTemplate !== undefined) {
      updateData.inviteMessageTemplate =
        parsed.data.inviteMessageTemplate?.trim() || null;
    }
    if (parsed.data.guestbookModeration !== undefined) {
      updateData.guestbookModeration = parsed.data.guestbookModeration;
    }

    const updated = await prisma.wedding.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        inviteMessageTemplate: true,
        guestbookModeration: true,
      },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("Update CRM settings error:", err);
    return NextResponse.json(
      { error: "Không thể lưu cài đặt." },
      { status: 500 }
    );
  }
}
