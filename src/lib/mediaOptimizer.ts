export type MediaOptimizationPreset = "standard" | "boutique" | "seo";

export interface OptimizedImageResult {
  readonly mediaType: "image";
  readonly file: Blob;
  readonly thumbnail: Blob;
  readonly mimeType: "image/webp" | "image/jpeg";
  readonly extension: "webp" | "jpg";
  readonly width: number;
  readonly height: number;
  readonly originalSizeBytes: number;
  readonly optimizedSizeBytes: number;
  readonly sha256Hash: string;
}

export interface OptimizedVideoResult {
  readonly mediaType: "video";
  readonly file: File;
  readonly poster: Blob | null;
  readonly mimeType: string;
  readonly extension: "mp4" | "webm";
  readonly width?: number;
  readonly height?: number;
  readonly durationSeconds?: number;
  readonly originalSizeBytes: number;
  readonly optimizedSizeBytes: number;
  readonly sha256Hash: string;
  readonly warnings: readonly string[];
}

export type OptimizedMediaResult = OptimizedImageResult | OptimizedVideoResult;

const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw input cap
const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB Storage rule cap
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/webm"]);

export async function computeSha256(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("No se pudo generar el archivo optimizado."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function drawContained(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  maxEdge: number
): { readonly canvas: HTMLCanvasElement; readonly width: number; readonly height: number } {
  const scale = Math.min(1, maxEdge / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo inicializar el lienzo de optimización.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return { canvas, width, height };
}

function drawCoverCrop(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number
): { readonly canvas: HTMLCanvasElement; readonly width: number; readonly height: number } {
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo inicializar el lienzo de recorte.");

  const srcRatio = srcWidth / srcHeight;
  const dstRatio = targetWidth / targetHeight;
  let sx = 0;
  let sy = 0;
  let sw = srcWidth;
  let sh = srcHeight;

  if (srcRatio > dstRatio) {
    sw = srcHeight * dstRatio;
    sx = (srcWidth - sw) / 2;
  } else {
    sh = srcWidth / dstRatio;
    sy = (srcHeight - sh) / 2;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  return { canvas, width: targetWidth, height: targetHeight };
}

async function encodeWithinBudget(
  canvas: HTMLCanvasElement,
  mimeType: "image/webp" | "image/jpeg",
  maxBytes: number
): Promise<Blob> {
  let latest: Blob | null = null;
  for (let quality = 0.84; quality >= 0.46; quality -= 0.06) {
    const blob = await canvasToBlob(canvas, mimeType, Number(quality.toFixed(2)));
    latest = blob;
    if (blob.size <= maxBytes) {
      return blob;
    }
  }
  if (!latest) throw new Error("Falló la compresión de la imagen.");
  return latest;
}

export async function optimizeImageFile(
  file: File,
  preset: MediaOptimizationPreset = "standard"
): Promise<OptimizedImageResult> {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    throw new Error("Formato no admitido. Usa JPG, PNG o WebP.");
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error("La imagen original supera el límite de 15 MB.");
  }

  const [sha256Hash, bitmap] = await Promise.all([
    computeSha256(file),
    createImageBitmap(file),
  ]);

  try {
    let mainDraw: { canvas: HTMLCanvasElement; width: number; height: number };
    let thumbDraw: { canvas: HTMLCanvasElement; width: number; height: number };
    let mimeType: "image/webp" | "image/jpeg" = "image/webp";
    let extension: "webp" | "jpg" = "webp";
    let maxBytes = 180 * 1024;

    if (preset === "boutique") {
      mainDraw = drawCoverCrop(bitmap, bitmap.width, bitmap.height, 900, 900);
      thumbDraw = drawCoverCrop(bitmap, bitmap.width, bitmap.height, 360, 360);
      maxBytes = 100 * 1024;
    } else if (preset === "seo") {
      mainDraw = drawCoverCrop(bitmap, bitmap.width, bitmap.height, 1200, 630);
      thumbDraw = drawCoverCrop(bitmap, bitmap.width, bitmap.height, 400, 210);
      mimeType = "image/jpeg";
      extension = "jpg";
      maxBytes = 180 * 1024;
    } else {
      mainDraw = drawContained(bitmap, bitmap.width, bitmap.height, 1200);
      thumbDraw = drawContained(bitmap, bitmap.width, bitmap.height, 400);
      maxBytes = 180 * 1024;
    }

    const [optimizedBlob, thumbBlob] = await Promise.all([
      encodeWithinBudget(mainDraw.canvas, mimeType, maxBytes),
      encodeWithinBudget(thumbDraw.canvas, "image/webp", 35 * 1024),
    ]);

    return {
      mediaType: "image",
      file: optimizedBlob,
      thumbnail: thumbBlob,
      mimeType,
      extension,
      width: mainDraw.width,
      height: mainDraw.height,
      originalSizeBytes: file.size,
      optimizedSizeBytes: optimizedBlob.size,
      sha256Hash,
    };
  } finally {
    bitmap.close();
  }
}

export async function validateAndExtractVideoPoster(
  file: File
): Promise<OptimizedVideoResult> {
  if (!ALLOWED_VIDEO_MIME.has(file.type)) {
    throw new Error("Formato de video no admitido. Usa MP4 o WebM.");
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      "El video supera los 15 MB permitidos. Comprímelo brevemente antes de subirlo."
    );
  }

  const sha256Hash = await computeSha256(file);
  const warnings: string[] = [];
  if (file.size > 8 * 1024 * 1024) {
    warnings.push(
      "Video mayor a 8 MB: puede tardar algunos segundos en cargar en datos móviles."
    );
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const metadata = await new Promise<{
      width?: number;
      height?: number;
      duration?: number;
      poster: Blob | null;
    }>((resolve) => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = objectUrl;

      const finish = (poster: Blob | null) => {
        resolve({
          width: video.videoWidth || undefined,
          height: video.videoHeight || undefined,
          duration: Number.isFinite(video.duration)
            ? Math.round(video.duration)
            : undefined,
          poster,
        });
      };

      video.onloadedmetadata = () => {
        const seekTime = Math.min(0.5, (video.duration || 1) * 0.25);
        video.currentTime = seekTime;
      };

      video.onseeked = async () => {
        try {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            const { canvas } = drawContained(
              video,
              video.videoWidth,
              video.videoHeight,
              600
            );
            const posterBlob = await encodeWithinBudget(
              canvas,
              "image/webp",
              45 * 1024
            );
            finish(posterBlob);
            return;
          }
        } catch {
          // Ignore poster extraction failure on unsupported codecs
        }
        finish(null);
      };

      video.onerror = () => finish(null);
    });

    if (metadata.duration && metadata.duration > 60) {
      warnings.push("Duración superior a 60 segundos (recomendado <= 30s).");
    }

    return {
      mediaType: "video",
      file,
      poster: metadata.poster,
      mimeType: file.type,
      extension: file.type === "video/webm" ? "webm" : "mp4",
      width: metadata.width,
      height: metadata.height,
      durationSeconds: metadata.duration,
      originalSizeBytes: file.size,
      optimizedSizeBytes: file.size,
      sha256Hash,
      warnings,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareMediaForUpload(
  file: File,
  preset: MediaOptimizationPreset = "standard"
): Promise<OptimizedMediaResult> {
  if (ALLOWED_IMAGE_MIME.has(file.type)) {
    return optimizeImageFile(file, preset);
  }
  if (ALLOWED_VIDEO_MIME.has(file.type)) {
    return validateAndExtractVideoPoster(file);
  }
  throw new Error("Archivo no admitido. Selecciona una imagen (JPG/PNG/WebP) o video (MP4/WebM).");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}