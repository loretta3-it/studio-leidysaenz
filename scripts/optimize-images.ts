import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type FitEnum } from "sharp";
import type { AssetOrigin, MediaAsset } from "../src/config/schema";

interface OptimizationRule {
  match: (baseName: string, dirGroup: "editorial" | "studio") => boolean;
  width: number;
  height?: number;
  fit: keyof FitEnum;
  maxBytes: number;
  label: string;
}

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const EDITORIAL_DIR = path.join(PUBLIC_DIR, "assets", "editorial");
const STUDIO_DIR = path.join(PUBLIC_DIR, "assets", "studio");
const LOGO_PATH = path.join(PUBLIC_DIR, "assets", "brand", "Logo.png");
const SITE_CONFIG_PATH = path.join(ROOT, "src", "data", "siteConfig.json");

const CARD_EDITORIAL_BASENAMES = new Set([
  "cejas-editorial",
  "cejas-editorial2",
  "pestanas-editorial",
  "pestanas-editorial2",
  "depilacion-editorial",
  "lips-editorial",
  "formen-hero",
  "formen-capilar-barba",
]);

const STUDIO_BASENAMES = new Set([
  "LeidyRetrato",
  "FotoFachada1",
  "FotoFachada2",
]);

const DEFAULT_RULE: OptimizationRule = {
  label: "Editorial Fallback (<= 140 KB, max 1100px)",
  match: () => true,
  width: 1100,
  fit: "inside",
  maxBytes: 140 * 1024,
};

const RULES: readonly OptimizationRule[] = [
  {
    label: "Hero Editorial (<= 220 KB, max 1400px)",
    match: (base) => base === "depilacion-editorial2",
    width: 1400,
    fit: "inside",
    maxBytes: 220 * 1024,
  },
  {
    label: "Boutique 1:1 (<= 90 KB, 900x900)",
    match: (base) => base.startsWith("btq-"),
    width: 900,
    height: 900,
    fit: "cover",
    maxBytes: 90 * 1024,
  },
  {
    label: "Editorial Cards & Headers (<= 140 KB, max 1100px)",
    match: (base) => CARD_EDITORIAL_BASENAMES.has(base),
    width: 1100,
    fit: "inside",
    maxBytes: 140 * 1024,
  },
  {
    label: "Studio Portrait & Facades (<= 180 KB, max 1200px)",
    match: (base, dirGroup) => dirGroup === "studio" || STUDIO_BASENAMES.has(base),
    width: 1200,
    fit: "inside",
    maxBytes: 180 * 1024,
  },
];

async function encodeWithinBudget(
  inputBuffer: Buffer,
  rule: OptimizationRule
): Promise<{ output: Buffer; qualityUsed: number; width: number; height: number }> {
  const qualitySteps = [82, 78, 74, 70, 66, 62, 58, 54, 50, 46, 42] as const;
  const scaleSteps = [1, 0.92, 0.85] as const;

  for (const scale of scaleSteps) {
    const targetWidth = Math.round(rule.width * scale);
    const targetHeight = rule.height ? Math.round(rule.height * scale) : undefined;

    for (const quality of qualitySteps) {
      const candidate = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: targetWidth,
          height: targetHeight,
          fit: rule.fit,
          withoutEnlargement: rule.fit === "inside",
        })
        .webp({
          quality,
          effort: 6,
          smartSubsample: true,
        })
        .toBuffer();

      if (candidate.byteLength <= rule.maxBytes) {
        const meta = await sharp(candidate).metadata();
        return {
          output: candidate,
          qualityUsed: quality,
          width: meta.width ?? targetWidth,
          height: meta.height ?? targetHeight ?? targetWidth,
        };
      }
    }
  }

  const fallbackWidth = Math.round(rule.width * 0.8);
  const fallbackHeight = rule.height ? Math.round(rule.height * 0.8) : undefined;
  const fallback = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: fallbackWidth,
      height: fallbackHeight,
      fit: rule.fit,
      withoutEnlargement: rule.fit === "inside",
    })
    .webp({ quality: 38, effort: 6, smartSubsample: true })
    .toBuffer();

  const meta = await sharp(fallback).metadata();
  return {
    output: fallback,
    qualityUsed: 38,
    width: meta.width ?? fallbackWidth,
    height: meta.height ?? fallbackHeight ?? fallbackWidth,
  };
}

async function processDirectory(
  dirPath: string,
  dirGroup: "editorial" | "studio"
): Promise<{ bytesBefore: number; bytesAfter: number; processedCount: number }> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  let bytesBefore = 0;
  let bytesAfter = 0;
  let processedCount = 0;

  const byBaseName = new Map<string, string[]>();
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
    const baseName = path.basename(entry.name, path.extname(entry.name));
    const list = byBaseName.get(baseName) ?? [];
    list.push(path.join(dirPath, entry.name));
    byBaseName.set(baseName, list);
  }

  for (const [baseName, filePaths] of byBaseName.entries()) {
    const preferredSource =
      filePaths.find((p) => !p.toLowerCase().endsWith(".webp")) ?? filePaths[0];
    if (!preferredSource) continue;

    const rule = RULES.find((r) => r.match(baseName, dirGroup)) ?? DEFAULT_RULE;

    const rawBuffer = await fs.readFile(preferredSource);
    for (const p of filePaths) {
      const stat = await fs.stat(p);
      bytesBefore += stat.size;
    }

    const { output, qualityUsed, width, height } = await encodeWithinBudget(
      rawBuffer,
      rule
    );
    const targetWebpPath = path.join(dirPath, `${baseName}.webp`);
    await fs.writeFile(targetWebpPath, output);

    for (const p of filePaths) {
      if (path.resolve(p) !== path.resolve(targetWebpPath)) {
        await fs.unlink(p);
      }
    }

    bytesAfter += output.byteLength;
    processedCount += 1;

    console.log(
      `[WEBP] /assets/${dirGroup}/${baseName}.webp | ${(
        rawBuffer.byteLength / 1024
      ).toFixed(1)} KB -> ${(output.byteLength / 1024).toFixed(1)} KB (max ${(
        rule.maxBytes / 1024
      ).toFixed(0)} KB) | ${width}x${height} (q=${qualityUsed})`
    );
  }

  return { bytesBefore, bytesAfter, processedCount };
}

async function generateFavicons(): Promise<void> {
  const logoBuffer = await fs.readFile(LOGO_PATH);
  const targets = [
    { name: "favicon-32x32.png", size: 32 },
    { name: "apple-touch-icon.png", size: 180 },
    { name: "icon-512.png", size: 512 },
  ] as const;

  for (const target of targets) {
    const outPath = path.join(PUBLIC_DIR, target.name);
    const outBuffer = await sharp(logoBuffer)
      .rotate()
      .resize(target.size, target.size, {
        fit: "contain",
        background: { r: 250, g: 247, b: 242, alpha: 1 },
      })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();

    await fs.writeFile(outPath, outBuffer);
    console.log(
      `[ICON] /${target.name} (${target.size}x${target.size}) -> ${(
        outBuffer.byteLength / 1024
      ).toFixed(1)} KB`
    );
  }
}

async function syncSiteConfigMediaRegistry(): Promise<void> {
  const rawJson = await fs.readFile(SITE_CONFIG_PATH, "utf8");
  const siteConfig = JSON.parse(rawJson) as {
    mediaRegistry: MediaAsset[];
    [key: string]: unknown;
  };

  const newAssets: readonly MediaAsset[] = [
    {
      id: "ed-cejas-2",
      src: "/assets/editorial/cejas-editorial2.webp",
      alt: "Composición editorial de diseño y micropigmentación sutil de cejas",
      assetOrigin: "editorial_licensed" satisfies AssetOrigin,
      representsRealStudio: false,
    },
    {
      id: "ed-pestanas-2",
      src: "/assets/editorial/pestanas-editorial2.webp",
      alt: "Detalle editorial de extensiones de pestañas con curvatura armónica",
      assetOrigin: "editorial_licensed" satisfies AssetOrigin,
      representsRealStudio: false,
    },
    {
      id: "ed-depilacion-2",
      src: "/assets/editorial/depilacion-editorial2.webp",
      alt: "Atmósfera arquitectónica cálida en madera acanalada y travertino de inspiración editorial",
      assetOrigin: "editorial_licensed" satisfies AssetOrigin,
      representsRealStudio: false,
    },
    {
      id: "ed-lips",
      src: "/assets/editorial/lips-editorial.webp",
      alt: "Referencia editorial de revitalización labial sutil para valoración de Microlips",
      assetOrigin: "editorial_licensed" satisfies AssetOrigin,
      representsRealStudio: false,
    },
  ];

  const normalizeSrc = (src: string): string => {
    if (src.startsWith("/assets/editorial/") || src.startsWith("/assets/studio/")) {
      return src.replace(/\.(jpe?g|png|webp)$/i, ".webp");
    }
    return src;
  };

  const updatedList: MediaAsset[] = siteConfig.mediaRegistry.map((item) => ({
    id: item.id,
    src: normalizeSrc(item.src),
    alt: item.alt,
    assetOrigin: item.assetOrigin,
    representsRealStudio: item.representsRealStudio,
  }));

  for (const asset of newAssets) {
    const existingIndex = updatedList.findIndex((x) => x.id === asset.id);
    if (existingIndex >= 0) {
      updatedList[existingIndex] = asset;
    } else {
      updatedList.push(asset);
    }
  }

  siteConfig.mediaRegistry = updatedList;
  await fs.writeFile(
    SITE_CONFIG_PATH,
    `${JSON.stringify(siteConfig, null, 2)}\n`,
    "utf8"
  );
  console.log(`[CONFIG] mediaRegistry synchronized -> ${updatedList.length} entries`);
}

async function main(): Promise<void> {
  console.log("=== Studio Leidy Sáenz V0.3 — Asset Optimization & Registry Sync ===");

  const editorialStats = await processDirectory(EDITORIAL_DIR, "editorial");
  const studioStats = await processDirectory(STUDIO_DIR, "studio");
  await generateFavicons();
  await syncSiteConfigMediaRegistry();

  const beforeMb = (
    (editorialStats.bytesBefore + studioStats.bytesBefore) /
    (1024 * 1024)
  ).toFixed(2);
  const afterMb = (
    (editorialStats.bytesAfter + studioStats.bytesAfter) /
    (1024 * 1024)
  ).toFixed(2);

  console.log("====================================================================");
  console.log(
    `Optimized ${
      editorialStats.processedCount + studioStats.processedCount
    } WebP images: ${beforeMb} MB -> ${afterMb} MB`
  );
}

main().catch((err: unknown) => {
  console.error("Asset optimization failed:", err);
  process.exit(1);
});