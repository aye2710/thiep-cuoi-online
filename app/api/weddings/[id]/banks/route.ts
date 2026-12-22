import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";

const createBankSchema = z.object({
  side: z.enum(["GROOM", "BRIDE"]),
  bankCode: z.string().trim().min(2, "Vui lòng chọn ngân hàng").max(20),
  bankName: z.string().trim().min(2).max(120),
  accountNumber: z
    .string()
    .trim()
    .min(4, "Số tài khoản không hợp lệ")
    .max(40),
  accountName: z.string().trim().min(2, "Vui lòng nhập tên chủ tài khoản").max(120),
  defaultMessage: z.string().max(160).optional().nullable(),
  customQrUrl: z.string().max(500).optional().nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const body = await req.json();
  const parsed = createBankSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Thông tin tài khoản không hợp lệ." },
      { status: 400 }
    );
  }

  const bank = await prisma.bankAccount.create({
    data: {
      weddingId: id,
      side: parsed.data.side,
      bankCode: parsed.data.bankCode.toUpperCase(),
      bankName: parsed.data.bankName,
      accountNumber: parsed.data.accountNumber.replace(/\s+/g, ""),
      accountName: parsed.data.accountName.toUpperCase(),
      defaultMessage: parsed.data.defaultMessage || null,
      customQrUrl: parsed.data.customQrUrl || null,
    },
  });

  return NextResponse.json({ bank }, { status: 201 });
}
