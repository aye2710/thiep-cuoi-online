import crypto from "crypto";
import { cookies } from "next/headers";

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "fallback-wedding-unlock-secret-change-in-prod"
  );
}

export function getUnlockCookieName(weddingId: string): string {
  return `wedding_unlock_${weddingId}`;
}

export function signUnlockToken(weddingId: string, passwordHash: string): string {
  // Gắn fingerprint của passwordHash để nếu chủ thiệp đổi mật khẩu, cookie cũ tự hết hiệu lực
  const fingerprint = crypto
    .createHash("sha256")
    .update(passwordHash)
    .digest("hex")
    .slice(0, 16);
  const payload = `${weddingId}:${fingerprint}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${fingerprint}.${sig}`;
}

export function verifyUnlockToken(
  weddingId: string,
  passwordHash: string,
  token: string | undefined
): boolean {
  if (!token) return false;
  const expected = signUnlockToken(weddingId, passwordHash);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isWeddingUnlocked(
  weddingId: string,
  passwordHash: string
): Promise<boolean> {
  const store = await cookies();
  const token = store.get(getUnlockCookieName(weddingId))?.value;
  return verifyUnlockToken(weddingId, passwordHash, token);
}

export function hashClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const rawIp = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
  return crypto
    .createHash("sha256")
    .update(`${rawIp}:${getSecret()}`)
    .digest("hex");
}
