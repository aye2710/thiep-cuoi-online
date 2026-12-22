import { NextResponse } from "next/server";
import { requireWeddingOwner } from "@/lib/auth-helpers";
import { buildGuestTemplateWorkbook } from "@/lib/excel";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { error } = await requireWeddingOwner(id);
  if (error) return error;

  const buffer = buildGuestTemplateWorkbook();

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="mau-import-khach-moi.xlsx"`,
    },
  });
}
