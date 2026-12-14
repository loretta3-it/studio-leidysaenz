import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  Check,
  Copy,
  Film,
  FolderOpen,
  Plus,
  Trash2,
} from "lucide-react";
import type { MediaDoc } from "../../config/cmsSchema";
import type { AssetOrigin } from "../../config/schema";
import { useAuth } from "../../context/AuthContext";
import { formatBytes } from "../../lib/mediaOptimizer";
import {
  deleteMediaAsset,
  listMediaAssets,
  updateMediaMetadata,
} from "../../repositories/mediaRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { MediaUploaderModal } from "../../components/admin/media/MediaUploaderModal";
import { SlideOverDrawer } from "../../components/admin/ui/AdminPrimitives";

const ORIGIN_LABELS: Record<AssetOrigin, string> = {
  brand_official: "Marca oficial",
  studio_real: "Studio real",
  editorial_licensed: "Editorial referencia",
  client_authorized: "Trabajo real autorizado",
};

export function AdminMediaPage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [items, setItems] = useState<readonly MediaDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"all" | "image" | "video">("all");
  const [uploaderOpen, setUploaderOpen] = useState(false);
  const [selected, setSelected] = useState<MediaDoc | null>(null);

  const [editAlt, setEditAlt] = useState("");
  const [editOrigin, setEditOrigin] = useState<AssetOrigin>("studio_real");
  const [editReal, setEditReal] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listMediaAssets();
      setItems(data);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar la biblioteca multimedia.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const openEditor = (media: MediaDoc) => {
    setSelected(media);
    setEditAlt(media.alt);
    setEditOrigin(media.assetOrigin);
    setEditReal(media.representsRealStudio);
    setCopied(false);
  };

  const handleSaveMeta = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !user || !member) return;
    setSaving(true);
    setFeedback(null);
    try {
      await updateMediaMetadata(
        selected,
        {
          alt: editAlt,
          assetOrigin: editOrigin,
          representsRealStudio: editReal,
        },
        { uid: user.uid, email: member.email }
      );
      setSelected(null);
      setFeedback({ kind: "success", text: "Metadatos actualizados." });
      await Promise.all([loadMedia(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar metadatos.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || !user || !member) return;
    if (!window.confirm("¿Eliminar este archivo definitivamente de la biblioteca?")) {
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await deleteMediaAsset(selected, { uid: user.uid, email: member.email });
      setSelected(null);
      setFeedback({ kind: "success", text: "Archivo eliminado correctamente." });
      await Promise.all([loadMedia(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "No se pudo eliminar el archivo.",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) =>
    filterType === "all" ? true : item.mediaType === filterType
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-gold-accent/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Activos Digitales · Firebase Storage
          </p>
          <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
            Biblioteca Multimedia
          </h1>
          <p className="mt-1.5 font-sans text-sm text-graphite">
            Todas las fotos que subas se optimizan automáticamente a WebP ligero
            antes de guardarse.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploaderOpen(true)}
          className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 self-start border border-transparent bg-obsidian-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright sm:self-auto"
        >
          <Plus size={16} />
          <span>Subir archivo</span>
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`flex items-center gap-2.5 border px-4 py-3 font-sans text-sm ${
            feedback.kind === "error"
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-gold-accent/40 bg-sand/70 text-obsidian-ink"
          }`}
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `Todos (${items.length})` },
            {
              key: "image",
              label: `Imágenes (${items.filter((i) => i.mediaType === "image").length})`,
            },
            {
              key: "video",
              label: `Videos (${items.filter((i) => i.mediaType === "video").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterType(tab.key)}
            className={`min-h-10 border px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              filterType === tab.key
                ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                : "border-gold-accent/30 bg-travertine text-graphite hover:text-obsidian-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="font-sans text-sm text-graphite">Cargando archivos…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-gold-accent/25 bg-travertine p-10 text-center">
          <FolderOpen size={28} className="mx-auto text-gold-accessible" />
          <p className="mt-3 font-sans text-sm text-graphite">
            No hay archivos en esta vista todavía.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openEditor(item)}
              className="group flex flex-col border border-gold-accent/25 bg-white text-left transition-colors hover:border-gold-accent"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
                {item.mediaType === "video" ? (
                  <div className="flex h-full w-full items-center justify-center bg-for-men-surface text-travertine">
                    {item.thumbnailUrl && item.thumbnailUrl !== item.downloadUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.alt}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Film size={28} />
                    )}
                  </div>
                ) : (
                  <img
                    src={item.thumbnailUrl ?? item.downloadUrl}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <span className="absolute right-2 bottom-2 bg-obsidian-ink/80 px-2 py-0.5 font-sans text-[10px] uppercase tracking-wider text-travertine">
                  {ORIGIN_LABELS[item.assetOrigin]}
                </span>
              </div>

              <div className="p-3">
                <p className="line-clamp-2 font-sans text-xs font-medium text-obsidian-ink">
                  {item.alt}
                </p>
                <p className="numeric-editorial mt-1.5 font-sans text-[11px] text-graphite">
                  {item.fileSizeBytes > 0
                    ? formatBytes(item.fileSizeBytes)
                    : "Activo base V1"}
                  {item.width && item.height
                    ? ` · ${item.width}×${item.height}`
                    : ""}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      <MediaUploaderModal
        open={uploaderOpen}
        onClose={() => setUploaderOpen(false)}
        defaultFolder="pages"
        defaultOrigin="studio_real"
        onUploaded={() => {
          setFeedback({
            kind: "success",
            text: "Archivo optimizado y guardado en tu biblioteca.",
          });
          void Promise.all([loadMedia(), refreshOverview()]);
        }}
      />

      <SlideOverDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        eyebrow="Detalle Multimedia"
        title={selected?.id ?? "Archivo"}
      >
        {selected && (
          <form onSubmit={(e) => void handleSaveMeta(e)} className="space-y-5">
            <div className="overflow-hidden border border-gold-accent/25 bg-sand">
              {selected.mediaType === "video" ? (
                <video
                  src={selected.downloadUrl}
                  controls
                  playsInline
                  className="max-h-64 w-full object-contain bg-for-men-surface"
                />
              ) : (
                <img
                  src={selected.downloadUrl}
                  alt={selected.alt}
                  className="max-h-64 w-full object-contain"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border border-gold-accent/25 bg-travertine p-3 font-sans text-xs text-graphite">
              <span>
                Origen técnico:{" "}
                <strong className="text-obsidian-ink">
                  {selected.sourceType === "firebase_storage"
                    ? "Firebase Storage"
                    : "Sitio base V1"}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(selected.downloadUrl);
                  setCopied(true);
                }}
                className="inline-flex items-center gap-1.5 font-medium text-obsidian-ink hover:text-gold-accessible"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Enlace copiado" : "Copiar enlace"}</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="edit-media-alt"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Texto alternativo *
              </label>
              <textarea
                id="edit-media-alt"
                rows={3}
                required
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-media-origin"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Clasificación de origen
              </label>
              <select
                id="edit-media-origin"
                value={editOrigin}
                onChange={(e) => {
                  const next = e.target.value as AssetOrigin;
                  setEditOrigin(next);
                  if (next === "editorial_licensed") setEditReal(false);
                }}
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
              >
                {(Object.keys(ORIGIN_LABELS) as AssetOrigin[]).map((k) => (
                  <option key={k} value={k}>
                    {ORIGIN_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-start gap-2.5 font-sans text-xs text-graphite">
              <input
                type="checkbox"
                checked={editOrigin === "editorial_licensed" ? false : editReal}
                disabled={editOrigin === "editorial_licensed"}
                onChange={(e) => setEditReal(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-obsidian-ink"
              />
              <span>Representa un trabajo o espacio real del Studio.</span>
            </label>

            <div className="flex items-center justify-between gap-3 border-t border-gold-accent/25 pt-5">
              {selected.sourceType === "firebase_storage" ? (
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={saving}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-red-300 px-3.5 py-2 font-sans text-xs font-medium text-red-800 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  <span>Eliminar</span>
                </button>
              ) : (
                <span className="font-sans text-[11px] text-graphite">
                  Activo base protegido
                </span>
              )}

              <button
                type="submit"
                disabled={saving}
                className="btn-atelier min-h-11 border border-transparent bg-obsidian-ink px-5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-travertine-bright disabled:opacity-50"
              >
                {saving ? "Guardando…" : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}
      </SlideOverDrawer>
    </div>
  );
}

export default AdminMediaPage;