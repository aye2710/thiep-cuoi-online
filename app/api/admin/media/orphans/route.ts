import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth-helpers";
import { cleanupOrphanMedia, scanOrphanMedia } from "@/lib/media-cleanup";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;

  try {
    const report = await scanOrphanMedia();
    return NextResponse.json({ report });
  } catch (err) {
    console.error("Scan orphan media error:", err);
    return NextResponse.json(
      { error: "Không thể quét dữ liệu media trên storage." },
      { status: 500 }
    );
  }
}

const deleteOrphansSchema = z.object({
  keys: z.array(z.string().min(1)).optional(),
});

export async function DELETE(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  try {
    let keys: string[] | undefined;
    try {
      const body = await req.json();
      const parsed = deleteOrphansSchema.safeParse(body);
      if (parsed.success && parsed.data.keys && parsed.data.keys.length > 0) {
        keys = parsed.data.keys;
      }
    } catch {
      // Cho phép gọi DELETE không kèm body để xóa toàn bộ orphan
    }

    const result = await cleanupOrphanMedia(keys);
    const updatedReport = await scanOrphanMedia();
    return NextResponse.json({ ...result, report: updatedReport });
  } catch (err) {
    console.error("Cleanup orphan media error:", err);
    return NextResponse.json(
      { error: "Không thể dọn dẹp file rác." },
      { status: 500 }
    );
  }
}
