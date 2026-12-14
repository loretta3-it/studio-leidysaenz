import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  UploadCloud,
  X,
} from "lucide-react";
import type { MediaDoc } from "../../../config/cmsSchema";
import type { AssetOrigin } from "../../../config/schema";
import { useAuth } from "../../../context/AuthContext";
import {
  formatBytes,
  prepareMediaForUpload,
  type MediaOptimizationPreset,
  type OptimizedMediaResult,
} from "../../../lib/mediaOptimizer";
import {
  findMediaBySha256,
  uploadOptimizedMedia,
  type StorageFolder,
} from "../../../repositories/mediaRepo";

export interface MediaUploaderModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onUploaded: (media: MediaDoc) => void;
  readonly defaultFolder?: StorageFolder;
  readonly preset?: MediaOptimizationPreset;
  readonly defaultOrigin?: AssetOrigin;
  readonly allowVideo?: boolean;
}

const ORIGIN_OPTIONS: ReadonlyArray<{
  readonly value: AssetOrigin;
  readonly label: string;
}> = [
  { value: "client_authorized", label: "Trabajo real autorizado por clienta" },
  { value: "studio_real", label: "Fotografía real del Studio / Leidy" },
  { value: "editorial_licensed", label: "Imagen editorial de referencia" },
  { value: "brand_official", label: "Activo oficial de marca" },
];

export function MediaUploaderModal({
  open,
  onClose,
  onUploaded,
  defaultFolder = "gallery/images",
  preset = "standard",
  defaultOrigin = "client_authorized",
  allowVideo = true,
}: MediaUploaderModalProps) {
  const { user, member } = useAuth();
  const [prepared, setPrepared] = useState<OptimizedMediaResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duplicateFound, setDuplicateFound] = useState<MediaDoc | null>(null);
  const [alt, setAlt] = useState("");
  const [assetOrigin, setAssetOrigin] = useState<AssetOrigin>(defaultOrigin);
  const [representsRealStudio, setRepresentsRealStudio] = useState(
    defaultOrigin !== "editorial_licensed"
  );
  const [isPreparing, setIsPreparing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPrepared(null);
      setDuplicateFound(null);
      setAlt("");
      setAssetOrigin(defaultOrigin);
      setRepresentsRealStudio(defaultOrigin !== "editorial_licensed");
      setIsPreparing(false);
      setIsUploading(false);
      setUploadProgress(0);
      setError(null);
    }
  }, [open, defaultOrigin]);

  useEffect(() => {
    if (!prepared) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(prepared.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [prepared]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!allowVideo && file.type.startsWith("video/")) {
      setError("En esta sección solo se admiten imágenes (JPG, PNG o WebP).");
      return;
    }

    setError(null);
    setDuplicateFound(null);
    setIsPreparing(true);
    try {
      const result = await prepareMediaForUpload(file, preset);
      setPrepared(result);

      const existing = await findMediaBySha256(result.sha256Hash).catch(
        () => null
      );
      if (existing) {
        setDuplicateFound(existing);
      }
    } catch (err) {
      setPrepared(null);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo procesar el archivo seleccionado."
      );
    } finally {
      setIsPreparing(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prepared || !user || !member) return;
    if (alt.trim().length < 5) {
      setError(
        "Escribe una descripción breve (texto alternativo) de al menos 5 caracteres."
      );
      return;
    }

    setError(null);
    setIsUploading(true);
    setUploadProgress(0);

    const targetFolder: StorageFolder =
      prepared.mediaType === "video" ? "gallery/videos" : defaultFolder;

    try {
      const saved = await uploadOptimizedMedia({
        prepared,
        folder: targetFolder,
        alt: alt.trim(),
        assetOrigin,
        representsRealStudio:
          assetOrigin === "editorial_licensed" ? false : representsRealStudio,
        actor: { uid: user.uid, email: member.email },
        onProgress: setUploadProgress,
      });
      onUploaded(saved);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al subir el archivo."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const savingsPct =
    prepared && prepared.originalSizeBytes > 0
      ? Math.max(
          0,
          Math.round(
            (1 - prepared.optimizedSizeBytes / prepared.originalSizeBytes) * 100
          )
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Subir archivo optimizado"
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-ink/55 px-4 py-6 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col border border-gold-accent/35 bg-travertine-bright shadow-atelier-warm">
        <div className="flex items-center justify-between border-b border-gold-accent/25 bg-travertine px-6 py-4">
          <div>
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Optimización Automática
            </p>
            <h2 className="type-display-polish mt-0.5 font-display text-2xl font-light text-obsidian-ink">
              Subir imagen{allowVideo ? " o video" : ""}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Cerrar cargador"
            className="inline-flex h-10 w-10 items-center justify-center border border-obsidian-ink/15 text-obsidian-ink hover:border-obsidian-ink"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-red-300 bg-red-50 px-3.5 py-3 font-sans text-xs text-red-900"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* File Selector */}
          <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-gold-accent/60 bg-travertine/70 px-6 py-7 text-center transition-colors hover:bg-sand/50">
            <UploadCloud size={26} strokeWidth={1.4} className="text-gold-accessible" />
            <span className="mt-2 font-sans text-sm font-medium text-obsidian-ink">
              {isPreparing
                ? "Optimizando archivo en tu navegador…"
                : "Seleccionar foto" + (allowVideo ? " o video" : "")}
            </span>
            <span className="mt-1 font-sans text-xs text-graphite">
              {allowVideo
                ? "JPG, PNG, WebP (se convierten a WebP ligero) o MP4/WebM (máx. 15 MB)"
                : "JPG, PNG o WebP — compresión automática antes de subir"}
            </span>
            <input
              type="file"
              accept={
                allowVideo
                  ? "image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  : "image/jpeg,image/png,image/webp"
              }
              onChange={(e) => void handleFileChange(e)}
              disabled={isPreparing || isUploading}
              className="sr-only"
            />
          </label>

          {/* Duplicate Notice */}
          {duplicateFound && (
            <div className="flex flex-col gap-3 border border-gold-accent/45 bg-sand/75 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={duplicateFound.thumbnailUrl ?? duplicateFound.downloadUrl}
                  alt={duplicateFound.alt}
                  className="h-12 w-12 shrink-0 object-cover"
                />
                <div className="font-sans text-xs">
                  <p className="font-medium text-obsidian-ink">
                    Este archivo ya existe en tu biblioteca
                  </p>
                  <p className="text-graphite">{duplicateFound.alt}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onUploaded(duplicateFound);
                  onClose();
                }}
                className="shrink-0 border border-obsidian-ink bg-obsidian-ink px-3.5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-travertine-bright"
              >
                Usar existente
              </button>
            </div>
          )}

          {/* Preview + Optimization Stats */}
          {prepared && previewUrl && (
            <div className="border border-gold-accent/25 bg-white p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative h-32 w-full shrink-0 overflow-hidden bg-sand sm:w-32">
                  {prepared.mediaType === "video" ? (
                    <video
                      src={previewUrl}
                      controls
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Vista previa optimizada"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 space-y-1.5 font-sans text-xs text-graphite">
                  <div className="flex items-center gap-1.5 font-medium text-obsidian-ink">
                    {prepared.mediaType === "video" ? (
                      <Film size={15} className="text-gold-accessible" />
                    ) : (
                      <ImageIcon size={15} className="text-gold-accessible" />
                    )}
                    <span>
                      {prepared.mediaType === "image"
                        ? `WebP optimizado (${prepared.width}×${prepared.height}px)`
                        : `Video ${prepared.extension.toUpperCase()}${
                            prepared.durationSeconds
                              ? ` · ${prepared.durationSeconds}s`
                              : ""
                          }`}
                    </span>
                  </div>

                  <p className="numeric-editorial">
                    Original: {formatBytes(prepared.originalSizeBytes)} → Listo:{" "}
                    <strong className="font-medium text-obsidian-ink">
                      {formatBytes(prepared.optimizedSizeBytes)}
                    </strong>
                    {prepared.mediaType === "image" && savingsPct > 0 && (
                      <span className="ml-1.5 text-emerald-800">
                        ({savingsPct}% más liviana)
                      </span>
                    )}
                  </p>

                  {prepared.mediaType === "video" &&
                    prepared.warnings.length > 0 && (
                      <ul className="mt-1 space-y-1 text-[11px] text-amber-800">
                        {prepared.warnings.map((w) => (
                          <li key={w}>• {w}</li>
                        ))}
                      </ul>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* Required Metadata */}
          <div>
            <label
              htmlFor="media-alt"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Descripción de la imagen (Texto alternativo) *
            </label>
            <input
              id="media-alt"
              type="text"
              required
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Ej: Resultado real de sombreado efecto polvo en cejas en Studio Leidy Sáenz"
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="media-origin"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Origen del archivo *
            </label>
            <select
              id="media-origin"
              value={assetOrigin}
              onChange={(e) => {
                const next = e.target.value as AssetOrigin;
                setAssetOrigin(next);
                setRepresentsRealStudio(next !== "editorial_licensed");
              }}
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
            >
              {ORIGIN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-2.5 font-sans text-xs text-graphite">
            <input
              type="checkbox"
              checked={
                assetOrigin === "editorial_licensed"
                  ? false
                  : representsRealStudio
              }
              disabled={assetOrigin === "editorial_licensed"}
              onChange={(e) => setRepresentsRealStudio(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-obsidian-ink"
            />
            <span>
              Esta imagen corresponde a un trabajo real o espacio físico real de
              Studio Leidy Sáenz (desactivado automáticamente para referencias
              editoriales).
            </span>
          </label>

          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between font-sans text-xs text-graphite">
                <span>Subiendo a Firebase Storage…</span>
                <span className="numeric-editorial">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden bg-sand">
                <div
                  className="h-full bg-gold-accent transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-gold-accent/25 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="min-h-11 border border-obsidian-ink/20 px-5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-obsidian-ink"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!prepared || isPreparing || isUploading}
              className="btn-atelier inline-flex min-h-11 items-center gap-2 border border-transparent bg-obsidian-ink px-5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-travertine-bright disabled:opacity-50"
            >
              <CheckCircle2 size={15} />
              <span>{isUploading ? "Subiendo…" : "Guardar en biblioteca"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MediaUploaderModal;