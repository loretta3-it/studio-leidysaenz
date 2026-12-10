import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";

sharp.cache(false);

const GALLERY_DIR = path.join(process.cwd(), "public", "assets", "gallery");
const MAX_DIMENSION = 1100;
const MAX_BYTES = 140 * 1024;
const RASTER_INPUT_REGEX = /\.(jpe?g|png)$/i;

async function encodeWebpWithinBudget(inputBuffer: Buffer, filename: string): Promise<{
  readonly buffer: Buffer;
  readonly quality: number;
  readonly meta: Metadata;
}> {
  const scales = [1, 0.92, 0.85, 0.78] as const;

  for (const scale of scales) {
    const targetMax = Math.max(320, Math.round(MAX_DIMENSION * scale));
    for (let quality = 84; quality >= 40; quality -= 6) {
      const buffer = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: targetMax,
          height: targetMax,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality, effort: 6, smartSubsample: true })
        .toBuffer();

      if (buffer.byteLength <= MAX_BYTES) {
        const meta = await sharp(buffer).metadata();
        if (meta.format === "webp" && meta.width && meta.height) {
          return { buffer, quality, meta };
        }
      }
    }
  }

  throw new Error(`Unable to compress "${filename}" within ${(MAX_BYTES / 1024).toFixed(0)} KB.`);
}

async function main(): Promise<void> {
  const entries = await fs.readdir(GALLERY_DIR, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  let convertedCount = 0;
  let videoCount = 0;

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const fullPath = path.join(GALLERY_DIR, entry.name);
    const ext = path.extname(entry.name).toLowerCase();

    if (ext === ".mp4") {
      const stats = await fs.stat(fullPath);
      videoCount += 1;
      console.log(`[optimize-gallery][mp4] ${entry.name} intact (${(stats.size / 1024).toFixed(1)} KB)`);
      continue;
    }

    if (RASTER_INPUT_REGEX.test(entry.name)) {
      const baseName = entry.name.slice(0, entry.name.length - ext.length);
      const outputWebpPath = path.join(GALLERY_DIR, `${baseName}.webp`);

      const inputBuffer = await fs.readFile(fullPath);
      const { buffer, quality, meta } = await encodeWebpWithinBudget(inputBuffer, entry.name);

      await fs.writeFile(outputWebpPath, buffer);
      await fs.unlink(fullPath);

      convertedCount += 1;
      console.log(
        `[optimize-gallery][webp] ${entry.name} -> ${baseName}.webp (${meta.width}x${meta.height}, ${(buffer.byteLength / 1024).toFixed(1)} KB, q=${quality})`,
      );
    }
  }

  console.log(`[optimize-gallery] Done — WebP converted: ${convertedCount} | MP4 intact: ${videoCount}`);
}

main().catch((error: unknown) => {
  console.error("[optimize-gallery] Error:", error);
  process.exitCode = 1;
});
