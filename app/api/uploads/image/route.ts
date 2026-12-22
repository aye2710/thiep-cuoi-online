import { NextResponse } from "next/server";
import crypto from "crypto";
import { requireApiSession } from "@/lib/auth-helpers";
import { processImageToWebp } from "@/lib/image";
import { uploadFile } from "@/lib/storage";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // 12MB per file

export async function POST(req: Request) {
  const { error, session } = await requireApiSession();
  if (error || !session) return error!;

  try {
    const formData = await req.formData();
    const folderRaw = String(formData.get("folder") || "gallery");
    const folder = folderRaw.replace(/[^a-z0-9_-]/gi, "").slice(0, 32) || "gallery";

    const entries = formData.getAll("files");
    const singleFile = formData.get("file");
    const files: File[] = [];

    for (const item of entries) {
      if (item instanceof File) files.push(item);
    }
    if (singleFile instanceof File) {
      files.push(singleFile);
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Vui lòng chọn ít nhất một tệp ảnh." },
        { status: 400 }
      );
    }

    if (files.length > 20) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ tải lên tối đa 20 ảnh cùng lúc." },
        { status: 400 }
      );
    }

    const uploaded: Array<{
      url: string;
      thumbnailUrl: string;
      width: number;
      height: number;
    }> = [];

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Định dạng ảnh "${file.name}" không được hỗ trợ.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: `Ảnh "${file.name}" vượt quá giới hạn 12MB.` },
          { status: 400 }
        );
      }

      const rawBuffer = Buffer.from(await file.arrayBuffer());
      const { mainBuffer, thumbBuffer, width, height } =
        await processImageToWebp(rawBuffer);

      const uniqueId = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
      const basePath = `users/${session.user.id}/${folder}/${uniqueId}`;

      const [url, thumbnailUrl] = await Promise.all([
        uploadFile({
          key: `${basePath}.webp`,
          buffer: mainBuffer,
          contentType: "image/webp",
        }),
        uploadFile({
          key: `${basePath}-thumb.webp`,
          buffer: thumbBuffer,
          contentType: "image/webp",
        }),
      ]);

      uploaded.push({ url, thumbnailUrl, width, height });
    }

    return NextResponse.json({ files: uploaded }, { status: 201 });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { error: "Không thể xử lý và tải ảnh lên. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
