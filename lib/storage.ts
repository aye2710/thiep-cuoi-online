import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { mkdir, writeFile, unlink, readdir, stat } from "fs/promises";
import path from "path";

const S3_ENDPOINT = process.env.S3_ENDPOINT?.trim() || "";
const S3_REGION = process.env.S3_REGION?.trim() || "auto";
const S3_BUCKET = process.env.S3_BUCKET?.trim() || "thiep-cuoi";
const S3_ACCESS_KEY_ID = process.env.S3_ACCESS_KEY_ID?.trim() || "";
const S3_SECRET_ACCESS_KEY = process.env.S3_SECRET_ACCESS_KEY?.trim() || "";
const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL?.trim() || "";

export interface StoredFileItem {
  key: string;
  url: string;
  sizeBytes: number;
  lastModified: string;
}

export function isS3Configured(): boolean {
  return Boolean(
    S3_ENDPOINT && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY && S3_BUCKET
  );
}

let s3ClientInstance: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: S3_REGION,
      endpoint: S3_ENDPOINT,
      forcePathStyle: true,
      credentials: {
        accessKeyId: S3_ACCESS_KEY_ID,
        secretAccessKey: S3_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3ClientInstance;
}

function buildPublicUrlForKey(safeKey: string): string {
  if (isS3Configured()) {
    if (S3_PUBLIC_URL) {
      return `${S3_PUBLIC_URL.replace(/\/+$/, "")}/${safeKey}`;
    }
    return `${S3_ENDPOINT.replace(/\/+$/, "")}/${S3_BUCKET}/${safeKey}`;
  }
  return `/uploads/${safeKey.replace(/\\/g, "/")}`;
}

/**
 * Lưu file lên S3-compatible storage (Cloudflare R2 / AWS S3 / MinIO).
 * Tự động fallback sang `public/uploads/` khi dev local chưa cấu hình S3.
 */
export async function uploadFile(params: {
  key: string;
  buffer: Buffer;
  contentType: string;
}): Promise<string> {
  const safeKey = params.key.replace(/^\/+/, "").replace(/\.\./g, "");

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: safeKey,
        Body: params.buffer,
        ContentType: params.contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    return buildPublicUrlForKey(safeKey);
  }

  const targetPath = path.join(process.cwd(), "public", "uploads", safeKey);
  await mkdir(path.dirname(targetPath), { recursive: true });
  await writeFile(targetPath, params.buffer);
  return `/uploads/${safeKey.replace(/\\/g, "/")}`;
}

/**
 * Xóa file khỏi storage theo URL đã lưu.
 */
export async function deleteFileByUrl(
  url: string | null | undefined
): Promise<void> {
  if (!url) return;

  try {
    if (url.startsWith("/uploads/")) {
      const rel = url.slice("/uploads/".length).replace(/\.\./g, "");
      const targetPath = path.join(process.cwd(), "public", "uploads", rel);
      await unlink(targetPath).catch(() => undefined);
      return;
    }

    if (isS3Configured()) {
      let key = "";
      if (S3_PUBLIC_URL && url.startsWith(S3_PUBLIC_URL)) {
        key = url.slice(S3_PUBLIC_URL.length).replace(/^\/+/, "");
      } else {
        const prefix = `${S3_ENDPOINT.replace(/\/+$/, "")}/${S3_BUCKET}/`;
        if (url.startsWith(prefix)) {
          key = url.slice(prefix.length);
        }
      }

      if (key) {
        await deleteFileByKey(key);
      }
    }
  } catch {
    // Không chặn luồng xóa DB nếu file cũ đã mất trên storage
  }
}

export async function deleteFileByKey(key: string): Promise<void> {
  const safeKey = key.replace(/^\/+/, "").replace(/\.\./g, "");
  if (!safeKey) return;

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: S3_BUCKET,
        Key: safeKey,
      })
    );
    return;
  }

  const targetPath = path.join(process.cwd(), "public", "uploads", safeKey);
  await unlink(targetPath).catch(() => undefined);
}

async function walkLocalUploads(
  dir: string,
  baseDir: string,
  out: StoredFileItem[]
): Promise<void> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.name === ".gitkeep") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkLocalUploads(fullPath, baseDir, out);
    } else if (entry.isFile()) {
      const info = await stat(fullPath);
      const relKey = path.relative(baseDir, fullPath).replace(/\\/g, "/");
      out.push({
        key: relKey,
        url: `/uploads/${relKey}`,
        sizeBytes: info.size,
        lastModified: info.mtime.toISOString(),
      });
    }
  }
}

/**
 * Liệt kê toàn bộ file media đã upload (S3/R2/MinIO hoặc local `public/uploads/`).
 */
export async function listStoredFiles(): Promise<StoredFileItem[]> {
  if (isS3Configured()) {
    const client = getS3Client();
    const files: StoredFileItem[] = [];
    let continuationToken: string | undefined;

    do {
      const res = await client.send(
        new ListObjectsV2Command({
          Bucket: S3_BUCKET,
          ContinuationToken: continuationToken,
        })
      );
      for (const obj of res.Contents ?? []) {
        if (!obj.Key || obj.Key.endsWith("/")) continue;
        files.push({
          key: obj.Key,
          url: buildPublicUrlForKey(obj.Key),
          sizeBytes: obj.Size ?? 0,
          lastModified: (obj.LastModified ?? new Date()).toISOString(),
        });
      }
      continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (continuationToken);

    return files;
  }

  const uploadsRoot = path.join(process.cwd(), "public", "uploads");
  const files: StoredFileItem[] = [];
  await walkLocalUploads(uploadsRoot, uploadsRoot, files);
  return files;
}
