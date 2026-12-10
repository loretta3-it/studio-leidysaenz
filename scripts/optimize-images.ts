import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type FitEnum } from "sharp";

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const EDITORIAL_DIR = path.join(PUBLIC_DIR, "assets", "editorial");
const STUDIO_DIR = path.join(PUBLIC_DIR, "assets", "studio");
const BRAND_DIR = path.join(PUBLIC_DIR, "assets", "brand");

const IMAGE_EXTENSIONS = new Set([".webp", ".png", ".jpg", ".jpeg"]);
const SPECIAL_STEMS = new Set([
  "hero-mujer-antes",
  "hero-mujer-despues",
  "formen-split",
]);

interface WebpBudgetOptions {
  width: number;
  height: number;
  fit: keyof FitEnum;
  maxBytes: number;
  withoutEnlargement?: boolean;
  initialQuality?: number;
  minQuality?: number;
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function listImageFiles(dirPath: string): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }

  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return IMAGE_EXTENSIONS.has(ext);
    })
    .map((entry) => path.join(dirPath, entry.name));
}

async function findAssetByStem(
  dirs: string[],
  stem: string,
): Promise<string | null> {
  const preferredExts = [".webp", ".png", ".jpg", ".jpeg"];

  for (const dir of dirs) {
    for (const ext of preferredExts) {
      const candidate = path.join(dir, `${stem}${ext}`);
      if (await pathExists(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

async function encodeWebpWithinBudget(
  inputBuffer: Buffer,
  options: WebpBudgetOptions,
): Promise<Buffer> {
  const initialQuality = options.initialQuality ?? 84;
  const minQuality = options.minQuality ?? 44;

  let lastBuffer: Buffer | null = null;

  for (let quality = initialQuality; quality >= minQuality; quality -= 4) {
    const candidate = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: options.width,
        height: options.height,
        fit: options.fit,
        position: "centre",
        withoutEnlargement: options.withoutEnlargement ?? true,
      })
      .webp({
        quality,
        effort: 6,
        smartSubsample: true,
      })
      .toBuffer();

    lastBuffer = candidate;

    if (candidate.byteLength <= options.maxBytes) {
      return candidate;
    }
  }

  if (!lastBuffer) {
    throw new Error("Unable to encode WebP buffer.");
  }

  return lastBuffer;
}

function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function optimizeHeroBeforeAfterPair(): Promise<void> {
  const searchDirs = [EDITORIAL_DIR, STUDIO_DIR];
  const beforeSourcePath = await findAssetByStem(
    searchDirs,
    "hero-mujer-antes",
  );
  const afterSourcePath = await findAssetByStem(
    searchDirs,
    "hero-mujer-despues",
  );

  if (!beforeSourcePath || !afterSourcePath) {
    console.warn(
      "[optimize-images] Skipping hero pair: hero-mujer-antes or hero-mujer-despues not found.",
    );
    return;
  }

  const [beforeInput, afterInput] = await Promise.all([
    fs.readFile(beforeSourcePath),
    fs.readFile(afterSourcePath),
  ]);

  const [beforeMeta, afterMeta] = await Promise.all([
    sharp(beforeInput).rotate().metadata(),
    sharp(afterInput).rotate().metadata(),
  ]);

  if (
    !beforeMeta.width ||
    !beforeMeta.height ||
    !afterMeta.width ||
    !afterMeta.height
  ) {
    throw new Error(
      "Could not read image dimensions for hero-mujer-antes / hero-mujer-despues.",
    );
  }

  const commonRawWidth = Math.min(beforeMeta.width, afterMeta.width);
  const commonRawHeight = Math.min(beforeMeta.height, afterMeta.height);
  const maxDimension = 1200;
  const maxBytes = 180 * 1024;

  let scale = Math.min(
    1,
    maxDimension / Math.max(commonRawWidth, commonRawHeight),
  );

  let beforeOutput: Buffer | null = null;
  let afterOutput: Buffer | null = null;
  let finalWidth = 0;
  let finalHeight = 0;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    finalWidth = Math.max(1, Math.round(commonRawWidth * scale));
    finalHeight = Math.max(1, Math.round(commonRawHeight * scale));

    const sharedOptions: WebpBudgetOptions = {
      width: finalWidth,
      height: finalHeight,
      fit: "cover",
      maxBytes,
      withoutEnlargement: false,
      initialQuality: 84,
      minQuality: 42,
    };

    [beforeOutput, afterOutput] = await Promise.all([
      encodeWebpWithinBudget(beforeInput, sharedOptions),
      encodeWebpWithinBudget(afterInput, sharedOptions),
    ]);

    if (
      beforeOutput.byteLength <= maxBytes &&
      afterOutput.byteLength <= maxBytes
    ) {
      break;
    }

    scale *= 0.9;
  }

  if (!beforeOutput || !afterOutput) {
    throw new Error("Failed to optimize hero-mujer-antes / hero-mujer-despues.");
  }

  const [verifiedBefore, verifiedAfter] = await Promise.all([
    sharp(beforeOutput).metadata(),
    sharp(afterOutput).metadata(),
  ]);

  if (
    verifiedBefore.width !== verifiedAfter.width ||
    verifiedBefore.height !== verifiedAfter.height ||
    verifiedBefore.format !== "webp" ||
    verifiedAfter.format !== "webp"
  ) {
    throw new Error(
      `Hero pair dimension/format mismatch: before=${verifiedBefore.width}x${verifiedBefore.height} (${verifiedBefore.format}), after=${verifiedAfter.width}x${verifiedAfter.height} (${verifiedAfter.format})`,
    );
  }

  const beforeOutPath = path.join(
    path.dirname(beforeSourcePath),
    "hero-mujer-antes.webp",
  );
  const afterOutPath = path.join(
    path.dirname(afterSourcePath),
    "hero-mujer-despues.webp",
  );

  await Promise.all([
    fs.writeFile(beforeOutPath, beforeOutput),
    fs.writeFile(afterOutPath, afterOutput),
  ]);

  console.log(
    `[hero-pair] hero-mujer-antes.webp (${formatKb(beforeOutput.byteLength)}) & hero-mujer-despues.webp (${formatKb(afterOutput.byteLength)}) -> ${verifiedBefore.width}x${verifiedBefore.height}px`,
  );
}

async function optimizeForMenSplit(): Promise<void> {
  const sourcePath = await findAssetByStem(
    [EDITORIAL_DIR, STUDIO_DIR],
    "formen-split",
  );

  if (!sourcePath) {
    console.warn("[optimize-images] Skipping formen-split: file not found.");
    return;
  }

  const inputBuffer = await fs.readFile(sourcePath);
  const maxBytes = 160 * 1024;
  let maxSide = 1100;
  let outputBuffer: Buffer | null = null;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    outputBuffer = await encodeWebpWithinBudget(inputBuffer, {
      width: maxSide,
      height: maxSide,
      fit: "inside",
      maxBytes,
      withoutEnlargement: true,
      initialQuality: 84,
      minQuality: 42,
    });

    if (outputBuffer.byteLength <= maxBytes) {
      break;
    }

    maxSide = Math.round(maxSide * 0.9);
  }

  if (!outputBuffer) {
    throw new Error("Failed to optimize formen-split.webp.");
  }

  const outPath = path.join(path.dirname(sourcePath), "formen-split.webp");
  await fs.writeFile(outPath, outputBuffer);

  const meta = await sharp(outputBuffer).metadata();
  console.log(
    `[formen] formen-split.webp (${formatKb(outputBuffer.byteLength)}) -> ${meta.width}x${meta.height}px`,
  );
}

async function optimizeCatalogDirectories(): Promise<void> {
  const directories = [EDITORIAL_DIR, STUDIO_DIR];

  for (const dir of directories) {
    const files = await listImageFiles(dir);

    for (const filePath of files) {
      const ext = path.extname(filePath);
      const stem = path.basename(filePath, ext);

      if (SPECIAL_STEMS.has(stem)) {
        continue;
      }

      const inputBuffer = await fs.readFile(filePath);
      const outputBuffer = await encodeWebpWithinBudget(inputBuffer, {
        width: 1600,
        height: 1600,
        fit: "inside",
        maxBytes: 220 * 1024,
        withoutEnlargement: true,
        initialQuality: 82,
        minQuality: 48,
      });

      const outPath = path.join(dir, `${stem}.webp`);
      await fs.writeFile(outPath, outputBuffer);

      const meta = await sharp(outputBuffer).metadata();
      console.log(
        `[webp] ${path.relative(PUBLIC_DIR, outPath)} (${formatKb(outputBuffer.byteLength)}) -> ${meta.width}x${meta.height}px`,
      );
    }
  }
}

async function trimSignatureLogo(): Promise<void> {
  const logoFirmaPath = path.join(BRAND_DIR, "Logo-Firma.png");

  if (!(await pathExists(logoFirmaPath))) {
    console.warn(
      "[optimize-images] Skipping Logo-Firma.png: public/assets/brand/Logo-Firma.png not found.",
    );
    return;
  }

  const inputBuffer = await fs.readFile(logoFirmaPath);

  let trimmedBuffer: Buffer;
  try {
    trimmedBuffer = await sharp(inputBuffer).trim().png().toBuffer();
  } catch {
    trimmedBuffer = await sharp(inputBuffer).png().toBuffer();
  }

  const paddedBuffer = await sharp(trimmedBuffer)
    .extend({
      top: 4,
      bottom: 4,
      left: 4,
      right: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  await fs.writeFile(logoFirmaPath, paddedBuffer);

  const meta = await sharp(paddedBuffer).metadata();
  console.log(
    `[brand] Logo-Firma.png trimmed + 4px padding (${formatKb(paddedBuffer.byteLength)}) -> ${meta.width}x${meta.height}px`,
  );
}

async function generateFavicons(): Promise<void> {
  const logoPath = path.join(BRAND_DIR, "Logo.png");

  if (!(await pathExists(logoPath))) {
    console.warn(
      "[optimize-images] Skipping favicons: public/assets/brand/Logo.png not found.",
    );
    return;
  }

  const inputBuffer = await fs.readFile(logoPath);

  const targets = [
    { filename: "favicon-16x16.png", size: 16 },
    { filename: "favicon-32x32.png", size: 32 },
    { filename: "apple-touch-icon.png", size: 180 },
  ] as const;

  const fitMode: keyof FitEnum = "contain";

  for (const target of targets) {
    const outPath = path.join(PUBLIC_DIR, target.filename);
    const pngBuffer = await sharp(inputBuffer)
      .resize({
        width: target.size,
        height: target.size,
        fit: fitMode,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png({ compressionLevel: 9 })
      .toBuffer();

    await fs.writeFile(outPath, pngBuffer);
    console.log(
      `[favicon] ${target.filename} (${target.size}x${target.size}px, ${formatKb(pngBuffer.byteLength)})`,
    );
  }
}

async function main(): Promise<void> {
  await optimizeHeroBeforeAfterPair();
  await optimizeForMenSplit();
  await optimizeCatalogDirectories();
  await trimSignatureLogo();
  await generateFavicons();
  console.log("[optimize-images] Completed.");
}

main().catch((error: unknown) => {
  console.error("[optimize-images] Fatal error:", error);
  process.exitCode = 1;
});