import { useEffect, useState } from "react";
import { Film, Plus, Search, X } from "lucide-react";
import type { MediaDoc } from "../../../config/cmsSchema";
import type { AssetOrigin } from "../../../config/schema";
import type { MediaOptimizationPreset } from "../../../lib/mediaOptimizer";
import { listMediaAssets, type StorageFolder } from "../../../repositories/mediaRepo";
import { MediaUploaderModal } from "./MediaUploaderModal";

export interface MediaPickerModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onSelect: (media: MediaDoc) => void;
  readonly filterType?: "all" | "image" | "video";
  readonly uploadFolder?: StorageFolder;
  readonly uploadPreset?: MediaOptimizationPreset;
  readonly defaultOrigin?: AssetOrigin;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  filterType = "image",
  uploadFolder = "services",
  uploadPreset = "standard",
  defaultOrigin = "studio_real",
}: MediaPickerModalProps) {
  const [items, setItems] = useState<readonly MediaDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [uploaderOpen, setUploaderOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    listMediaAssets()
      .then((res) => {
        if (active) setItems(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const filtered = items.filter((item) => {
    if (filterType !== "all" && item.mediaType !== filterType) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.alt.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Seleccionar archivo de la biblioteca"
        className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-ink/55 px-4 py-6 backdrop-blur-xs"
      >
        <div className="flex max-h-[88vh] w-full max-w-4xl flex-col border border-gold-accent/35 bg-travertine-bright shadow-atelier-warm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-accent/25 bg-travertine px-6 py-4">
            <div>
              <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Biblioteca del Studio
              </p>
              <h2 className="type-display-polish font-display text-2xl font-light text-obsidian-ink">
                Elegir imagen{filterType === "all" ? " o video" : ""}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setUploaderOpen(true)}
                className="btn-atelier inline-flex min-h-10 items-center gap-1.5 border border-transparent bg-obsidian-ink px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-travertine-bright"
              >
                <Plus size={15} />
                <span>Subir nuevo</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar selector"
                className="inline-flex h-10 w-10 items-center justify-center border border-obsidian-ink/15 text-obsidian-ink"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="border-b border-gold-accent/20 px-6 py-3">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-graphite"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por descripción o identificador…"
                className="w-full border border-gold-accent/30 bg-white py-2 pr-4 pl-10 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <p className="font-sans text-sm text-graphite">
                Cargando biblioteca multimedia…
              </p>
            ) : filtered.length === 0 ? (
              <div className="border border-gold-accent/25 bg-travertine p-8 text-center">
                <p className="font-sans text-sm text-graphite">
                  No hay archivos que coincidan con tu búsqueda.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="group flex flex-col border border-gold-accent/25 bg-white text-left transition-colors hover:border-gold-accent"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-sand">
                      {item.mediaType === "video" ? (
                        <div className="flex h-full w-full items-center justify-center bg-for-men-surface text-travertine">
                          {item.thumbnailUrl &&
                          item.thumbnailUrl !== item.downloadUrl ? (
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
                    </div>
                    <div className="p-2.5">
                      <p className="line-clamp-2 font-sans text-xs text-obsidian-ink">
                        {item.alt}
                      </p>
                      <p className="mt-1 truncate font-sans text-[10px] text-graphite">
                        {item.id}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <MediaUploaderModal
        open={uploaderOpen}
        onClose={() => setUploaderOpen(false)}
        defaultFolder={uploadFolder}
        preset={uploadPreset}
        defaultOrigin={defaultOrigin}
        allowVideo={filterType !== "image"}
        onUploaded={(created) => {
          setItems((prev) => [created, ...prev]);
          onSelect(created);
          onClose();
        }}
      />
    </>
  );
}

export default MediaPickerModal;