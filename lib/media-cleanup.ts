import { prisma } from "@/lib/prisma";
import {
  deleteFileByKey,
  isS3Configured,
  listStoredFiles,
  type StoredFileItem,
} from "@/lib/storage";

export interface OrphanScanResult {
  storageMode: "s3" | "local";
  totalFiles: number;
  totalBytes: number;
  referencedCount: number;
  orphanCount: number;
  orphanBytes: number;
  orphans: StoredFileItem[];
}

function normalizeUrlForCompare(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.trim().replace(/\/+$/, "");
}

function addIfUrl(set: Set<string>, value: unknown) {
  if (typeof value === "string" && value.trim()) {
    const cleaned = normalizeUrlForCompare(value);
    set.add(cleaned);
    // Hỗ trợ match cả path tương đối /uploads/... nếu URL có gắn domain
    const idx = cleaned.indexOf("/uploads/");
    if (idx !== -1) {
      set.add(cleaned.slice(idx));
    }
  }
}

/**
 * Thu thập toàn bộ URL media đang được tham chiếu trong DB.
 */
export async function collectReferencedMediaUrls(): Promise<Set<string>> {
  const [weddings, stories, gallery, banks, templates, musics] =
    await Promise.all([
      prisma.wedding.findMany({
        select: { coupleInfo: true, ogConfig: true, musicConfig: true },
      }),
      prisma.loveStory.findMany({
        where: { imageUrl: { not: null } },
        select: { imageUrl: true },
      }),
      prisma.galleryImage.findMany({
        select: { url: true, thumbnailUrl: true },
      }),
      prisma.bankAccount.findMany({
        where: { customQrUrl: { not: null } },
        select: { customQrUrl: true },
      }),
      prisma.template.findMany({
        select: { thumbnailUrl: true, previewUrl: true },
      }),
      prisma.systemMusic.findMany({
        select: { url: true },
      }),
    ]);

  const refs = new Set<string>();

  for (const w of weddings) {
    if (w.coupleInfo && typeof w.coupleInfo === "object") {
      const ci = w.coupleInfo as Record<string, unknown>;
      addIfUrl(refs, ci.heroImage);
      addIfUrl(refs, ci.groomAvatar);
      addIfUrl(refs, ci.brideAvatar);
    }
    if (w.ogConfig && typeof w.ogConfig === "object") {
      const og = w.ogConfig as Record<string, unknown>;
      addIfUrl(refs, og.imageUrl);
    }
    if (w.musicConfig && typeof w.musicConfig === "object") {
      const mc = w.musicConfig as Record<string, unknown>;
      addIfUrl(refs, mc.url);
    }
  }

  for (const s of stories) addIfUrl(refs, s.imageUrl);
  for (const g of gallery) {
    addIfUrl(refs, g.url);
    addIfUrl(refs, g.thumbnailUrl);
  }
  for (const b of banks) addIfUrl(refs, b.customQrUrl);
  for (const t of templates) {
    addIfUrl(refs, t.thumbnailUrl);
    addIfUrl(refs, t.previewUrl);
  }
  for (const m of musics) addIfUrl(refs, m.url);

  return refs;
}

/**
 * Quét toàn bộ file trên storage và xác định danh sách file rác (không còn được DB tham chiếu).
 */
export async function scanOrphanMedia(): Promise<OrphanScanResult> {
  const [storedFiles, referencedUrls] = await Promise.all([
    listStoredFiles(),
    collectReferencedMediaUrls(),
  ]);

  let totalBytes = 0;
  let orphanBytes = 0;
  const orphans: StoredFileItem[] = [];

  for (const file of storedFiles) {
    totalBytes += file.sizeBytes;
    const normalizedUrl = normalizeUrlForCompare(file.url);
    const relativeFallback = `/uploads/${file.key}`;
    const isReferenced =
      referencedUrls.has(normalizedUrl) || referencedUrls.has(relativeFallback);

    if (!isReferenced) {
      orphans.push(file);
      orphanBytes += file.sizeBytes;
    }
  }

  return {
    storageMode: isS3Configured() ? "s3" : "local",
    totalFiles: storedFiles.length,
    totalBytes,
    referencedCount: storedFiles.length - orphans.length,
    orphanCount: orphans.length,
    orphanBytes,
    orphans,
  };
}

/**
 * Xóa các file rác đã xác nhận (hoặc toàn bộ file rác tìm thấy nếu không truyền `keys`).
 */
export async function cleanupOrphanMedia(keys?: string[]): Promise<{
  deletedCount: number;
  freedBytes: number;
}> {
  const scan = await scanOrphanMedia();
  const keyFilter = keys && keys.length > 0 ? new Set(keys) : null;

  const targets = keyFilter
    ? scan.orphans.filter((f) => keyFilter.has(f.key))
    : scan.orphans;

  let deletedCount = 0;
  let freedBytes = 0;

  for (const file of targets) {
    await deleteFileByKey(file.key);
    deletedCount++;
    freedBytes += file.sizeBytes;
  }

  return { deletedCount, freedBytes };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}
