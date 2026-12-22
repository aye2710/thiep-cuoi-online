import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const updateBankSchema = z.object({
  side: z.enum(["GROOM", "BRIDE"]).optional(),
  bankCode: z.string().trim().min(2).max(20).optional(),
  bankName: z.string().trim().min(2).max(120).optional(),
  accountNumber: z.string().trim().min(4).max(40).optional(),
  accountName: z.string().trim().min(2).max(120).optional(),
  defaultMessage: z.string().max(160).optional().nullable(),
  customQrUrl: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; bankId: string }> }
) {
  const { id, bankId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const existing = await prisma.bankAccount.findFirst({
    where: { id: bankId, weddingId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateBankSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const bank = await prisma.bankAccount.update({
    where: { id: bankId },
    data: {
      ...(parsed.data.side !== undefined ? { side: parsed.data.side } : {}),
      ...(parsed.data.bankCode !== undefined
        ? { bankCode: parsed.data.bankCode.toUpperCase() }
        : {}),
      ...(parsed.data.bankName !== undefined ? { bankName: parsed.data.bankName } : {}),
      ...(parsed.data.accountNumber !== undefined
        ? { accountNumber: parsed.data.accountNumber.replace(/\s+/g, "") }
        : {}),
      ...(parsed.data.accountName !== undefined
        ? { accountName: parsed.data.accountName.toUpperCase() }
        : {}),
      ...(parsed.data.defaultMessage !== undefined
        ? { defaultMessage: parsed.data.defaultMessage || null }
        : {}),
      ...(parsed.data.customQrUrl !== undefined
        ? { customQrUrl: parsed.data.customQrUrl || null }
        : {}),
    },
  });

  return NextResponse.json({ bank });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; bankId: string }> }
) {
  const { id, bankId } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const deleted = await prisma.bankAccount.deleteMany({
    where: { id: bankId, weddingId: id },
  });
  if (deleted.count === 0) {
    return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
