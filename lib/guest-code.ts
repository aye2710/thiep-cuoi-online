import crypto from "crypto";
import { prisma } from "@/lib/prisma";

// Bộ ký tự rõ ràng, tránh nhầm lẫn 0/O, 1/I/L
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function randomCode(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

/**
 * Sinh `count` mã khách ngắn gọn (6 ký tự), đảm bảo không trùng nhau
 * và không trùng với bất kỳ mã nào đang có trong cùng `weddingId`.
 */
export async function generateUniqueGuestCodes(
  weddingId: string,
  count: number
): Promise<string[]> {
  if (count <= 0) return [];

  const existing = await prisma.guest.findMany({
    where: { weddingId },
    select: { uniqueCode: true },
  });
  const used = new Set(existing.map((g) => g.uniqueCode.toUpperCase()));

  const result: string[] = [];
  let guard = 0;
  const maxAttempts = count * 20 + 100;

  while (result.length < count && guard < maxAttempts) {
    guard++;
    const candidate = randomCode(6);
    if (!used.has(candidate)) {
      used.add(candidate);
      result.push(candidate);
    }
  }

  if (result.length < count) {
    throw new Error("Không thể tạo đủ mã định danh duy nhất cho khách mời.");
  }

  return result;
}
