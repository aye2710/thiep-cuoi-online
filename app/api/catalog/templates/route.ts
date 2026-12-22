import { NextResponse } from "next/server";
import { ensureDefaultTemplates } from "@/lib/wedding-serializer";

export async function GET() {
  const templates = await ensureDefaultTemplates();
  return NextResponse.json({ templates });
}
