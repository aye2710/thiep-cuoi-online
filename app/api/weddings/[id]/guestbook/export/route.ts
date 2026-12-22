import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { hasFeature } from "@/lib/feature-flags";
import { buildGuestbookExportWorkbook } from "@/lib/excel";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error, wedding } = await requireWeddingOwner(id);
  if (error || !wedding) return error!;

  if (!hasFeature(wedding.plan, "excel_import_export")) {
    return NextResponse.json(
      { error: "Gói hiện tại chưa hỗ trợ xuất Excel." },
      { status: 403 }
    );
  }

  const entries = await prisma.guestbookEntry.findMany({
    where: { weddingId: id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      weddingId: true,
      guestName: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });

  const buffer = buildGuestbookExportWorkbook(
    entries.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    }))
  );

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="so-luu-but-${wedding.slug}.xlsx"`,
    },
  });
}
