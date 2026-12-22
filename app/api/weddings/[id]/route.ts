import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { getWeddingEditorData } from "@/lib/wedding-serializer";

const updateWeddingSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  templateId: z.string().min(1).optional(),
  envelopeEnabled: z.boolean().optional(),
  themeConfig: z.record(z.unknown()).optional(),
  coupleInfo: z.record(z.unknown()).optional(),
  musicConfig: z.record(z.unknown()).optional(),
  ogConfig: z.record(z.unknown()).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const data = await getWeddingEditorData(id);
  if (!data) {
    return NextResponse.json(
      { error: "Không tìm thấy thiệp cưới." },
      { status: 404 }
    );
  }

  return NextResponse.json({ wedding: data });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, session, wedding } = await requireWeddingOwner(id);
  if (error || !wedding || !session) return error!;

  try {
    const body = await req.json();
    const parsed = updateWeddingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ." },
        { status: 400 }
      );
    }

    if (
      wedding.isSuspended &&
      session.user.role !== "ADMIN" &&
      parsed.data.status === "PUBLISHED"
    ) {
      return NextResponse.json(
        {
          error:
            "Thiệp này đang bị quản trị viên tạm khóa nên không thể phát hành lại.",
        },
        { status: 403 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
    if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
    if (parsed.data.envelopeEnabled !== undefined) {
      updateData.envelopeEnabled = parsed.data.envelopeEnabled;
    }
    if (parsed.data.themeConfig !== undefined) {
      updateData.themeConfig = parsed.data.themeConfig;
    }
    if (parsed.data.coupleInfo !== undefined) {
      updateData.coupleInfo = parsed.data.coupleInfo;
    }
    if (parsed.data.musicConfig !== undefined) {
      updateData.musicConfig = parsed.data.musicConfig;
    }
    if (parsed.data.ogConfig !== undefined) {
      updateData.ogConfig = parsed.data.ogConfig;
    }

    if (parsed.data.templateId !== undefined) {
      const tpl = await prisma.template.findUnique({
        where: { id: parsed.data.templateId },
        select: { id: true },
      });
      if (!tpl) {
        return NextResponse.json(
          { error: "Mẫu giao diện không tồn tại." },
          { status: 400 }
        );
      }
      updateData.templateId = tpl.id;
    }

    await prisma.wedding.update({
      where: { id },
      data: updateData,
    });

    const updated = await getWeddingEditorData(id);
    return NextResponse.json({ wedding: updated });
  } catch (err) {
    console.error("Update wedding error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật thiệp cưới." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  await prisma.wedding.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
