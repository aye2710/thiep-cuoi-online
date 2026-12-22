import sharp from "sharp";

export interface ProcessedImageResult {
  mainBuffer: Buffer;
  thumbBuffer: Buffer;
  width: number;
  height: number;
}

/**
 * Nén ảnh sang WebP bằng Sharp:
 * - Bản chính: max width 1920px, quality 82, tự động xoay theo EXIF
 * - Bản thumbnail: max width 480px, quality 75
 */
export async function processImageToWebp(
  inputBuffer: Buffer
): Promise<ProcessedImageResult> {
  const mainPipeline = sharp(inputBuffer)
    .rotate()
    .resize({
      width: 1920,
      height: 1920,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 });

  const { data: mainBuffer, info } = await mainPipeline.toBuffer({
    resolveWithObject: true,
  });

  const thumbBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: 480,
      height: 480,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 75 })
    .toBuffer();

  return {
    mainBuffer,
    thumbBuffer,
    width: info.width,
    height: info.height,
  };
}
