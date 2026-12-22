import { NextResponse } from "next/server";
import crypto from "crypto";
import { requireApiSession } from "@/lib/auth-helpers";
import { uploadFile } from "@/lib/storage";

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/ogg",
]);

const MAX_AUDIO_BYTES = 12 * 1024 * 1024; // 12MB

export async function POST(req: Request) {
  const { error, session } = await requireApiSession();
  if (error || !session) return error!;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn tệp nhạc MP3." },
        { status: 400 }
      );
    }

    const isMp3Name = file.name.toLowerCase().endsWith(".mp3");
    if (!ALLOWED_AUDIO_TYPES.has(file.type) && !isMp3Name) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ tải lên tệp nhạc định dạng MP3." },
        { status: 400 }
      );
    }

    if (file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Tệp nhạc vượt quá giới hạn 12MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uniqueId = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    const key = `users/${session.user.id}/audio/${uniqueId}.mp3`;

    const url = await uploadFile({
      key,
      buffer,
      contentType: file.type || "audio/mpeg",
    });

    const cleanTitle = file.name.replace(/\.[^.]+$/, "").slice(0, 100);

    return NextResponse.json({ url, title: cleanTitle }, { status: 201 });
  } catch (err) {
    console.error("Audio upload error:", err);
    return NextResponse.json(
      { error: "Không thể tải tệp nhạc lên. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
