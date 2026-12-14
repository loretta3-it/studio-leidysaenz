import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  Archive,
  Film,
  Image as ImageIcon,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { CmsGalleryDoc, CmsServiceDoc } from "../../config/cmsSchema";
import type { GalleryStage, ServiceCategory } from "../../config/schema";
import { useAuth } from "../../context/AuthContext";
import {
  archiveGalleryItem,
  listGalleryItems,
  saveGalleryItem,
} from "../../repositories/galleryRepo";
import { listServices } from "../../repositories/servicesRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { MediaPickerModal } from "../../components/admin/media/MediaPickerModal";
import {
  BrandCopyNotice,
  SlideOverDrawer,
  StatusBadge,
} from "../../components/admin/ui/AdminPrimitives";

const CATEGORY_OPTIONS: ReadonlyArray<{
  readonly key: ServiceCategory;
  readonly label: string;
}> = [
  { key: "brows", label: "Micropigmentación / Cejas" },
  { key: "lashes", label: "Pestañas" },
  { key: "facial_wax", label: "Depilación Facial" },
  { key: "for_men", label: "For Men" },
];

const STAGE_OPTIONS: ReadonlyArray<{
  readonly value: GalleryStage;
  readonly label: string;
}> = [
  { value: "after", label: "Resultado" },
  { value: "before_after", label: "Antes y Después" },
  { value: "before", label: "Antes" },
  { value: "healed", label: "Cicatrizado" },
  { value: "process", label: "Proceso" },
];

interface GalleryFormState {
  id: string;
  mediaId: string;
  mediaType: "image" | "video";
  src: string;
  thumbnailSrc: string;
  alt: string;
  stage: GalleryStage;
  categoryKeys: ServiceCategory[];
  serviceIds: string[];
  consentVerified: boolean;
  status: "draft" | "published" | "archived";
  displayOrder: number;
}

function createEmptyGallery(order: number): GalleryFormState {
  return {
    id: "",
    mediaId: "",
    mediaType: "image",
    src: "",
    thumbnailSrc: "",
    alt: "",
    stage: "after",
    categoryKeys: ["brows"],
    serviceIds: [],
    consentVerified: false,
    status: "draft",
    displayOrder: order,
  };
}

export function AdminPortfolioPage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [items, setItems] = useState<readonly CmsGalleryDoc[]>([]);
  const [services, setServices] = useState<readonly CmsServiceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<"all" | ServiceCategory>("all");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<GalleryFormState>(() => createEmptyGallery(0));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [galleryData, servicesData] = await Promise.all([
        listGalleryItems(),
        listServices(),
      ]);
      setItems(galleryData);
      setServices(servicesData);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar el portafolio del Studio.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreate = () => {
    setIsNew(true);
    setForm(createEmptyGallery(items.length));
    setDrawerOpen(true);
    setFeedback(null);
  };

  const openEdit = (item: CmsGalleryDoc) => {
    setIsNew(false);
    setForm({
      id: item.id,
      mediaId: item.mediaId,
      mediaType: item.mediaType,
      src: item.src,
      thumbnailSrc: item.thumbnailSrc ?? "",
      alt: item.alt,
      stage: item.stage,
      categoryKeys: [...item.categoryKeys],
      serviceIds: [...item.serviceIds],
      consentVerified: item.consentVerified,
      status: item.status,
      displayOrder: item.displayOrder,
    });
    setDrawerOpen(true);
    setFeedback(null);
  };

  const toggleCategory = (cat: ServiceCategory) => {
    setForm((prev) => {
      const exists = prev.categoryKeys.includes(cat);
      const next = exists
        ? prev.categoryKeys.filter((c) => c !== cat)
        : [...prev.categoryKeys, cat];
      return {
        ...prev,
        categoryKeys: next.length > 0 ? next : [cat],
      };
    });
  };

  const toggleService = (serviceId: string) => {
    setForm((prev) => ({
      ...prev,
      serviceIds: prev.serviceIds.includes(serviceId)
        ? prev.serviceIds.filter((s) => s !== serviceId)
        : [...prev.serviceIds, serviceId],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !member) return;
    setSaving(true);
    setFeedback(null);

    try {
      if (!form.src) {
        throw new Error(
          "Selecciona o sube una fotografía/video desde la biblioteca primero."
        );
      }
      if (form.status === "published" && !form.consentVerified) {
        throw new Error(
          "Para publicar este trabajo debes confirmar la autorización de uso de imagen de la persona."
        );
      }

      const id = isNew
        ? `gal-${form.categoryKeys[0] ?? "studio"}-${Date.now()}`
        : form.id;

      await saveGalleryItem(
        {
          id,
          mediaId: form.mediaId || id,
          mediaType: form.mediaType,
          src: form.src,
          ...(form.thumbnailSrc ? { thumbnailSrc: form.thumbnailSrc } : {}),
          alt: form.alt.trim(),
          stage: form.stage,
          categoryKeys: form.categoryKeys,
          serviceIds: form.serviceIds,
          consentVerified: form.consentVerified,
          status: form.status,
          displayOrder: form.displayOrder,
        },
        { uid: user.uid, email: member.email },
        isNew
      );

      setDrawerOpen(false);
      setFeedback({
        kind: "success",
        text: "Trabajo guardado en el portafolio. Pulsa «Publicar» para actualizar la web.",
      });
      await Promise.all([loadData(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar el trabajo.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!user || !member || isNew) return;
    const target = items.find((i) => i.id === form.id);
    if (!target || !window.confirm("¿Archivar este trabajo del portafolio?")) {
      return;
    }
    setSaving(true);
    try {
      await archiveGalleryItem(target, { uid: user.uid, email: member.email });
      setDrawerOpen(false);
      setFeedback({ kind: "success", text: "Trabajo archivado." });
      await Promise.all([loadData(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "No se pudo archivar.",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) =>
    filterCat === "all" ? true : item.categoryKeys.includes(filterCat)
  );

  const matchingServices = services.filter((s) =>
    form.categoryKeys.includes(s.categoryKey)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-gold-accent/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Galería Real del Studio
          </p>
          <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
            Portafolio Real
          </h1>
          <p className="mt-1.5 font-sans text-sm text-graphite">
            Sube fotos o videos reales desde tu celular o computador. Solo se
            publican los trabajos con autorización confirmada.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 self-start border border-transparent bg-obsidian-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright sm:self-auto"
        >
          <Plus size={16} />
          <span>Subir trabajo real</span>
        </button>
      </div>

      {feedback && !drawerOpen && (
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

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCat("all")}
          className={`min-h-10 border px-3.5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] ${
            filterCat === "all"
              ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
              : "border-gold-accent/30 bg-travertine text-graphite"
          }`}
        >
          Todos ({items.length})
        </button>
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setFilterCat(cat.key)}
            className={`min-h-10 border px-3.5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] ${
              filterCat === cat.key
                ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                : "border-gold-accent/30 bg-travertine text-graphite"
            }`}
          >
            {cat.label} (
            {items.filter((i) => i.categoryKeys.includes(cat.key)).length})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="font-sans text-sm text-graphite">Cargando portafolio…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-gold-accent/25 bg-travertine p-10 text-center">
          <p className="font-sans text-sm text-graphite">
            Aún no hay trabajos en esta categoría.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between border border-gold-accent/25 bg-white"
            >
              <div>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
                  {item.mediaType === "video" ? (
                    <video
                      src={item.src}
                      poster={item.thumbnailSrc}
                      muted
                      playsInline
                      controls
                      className="h-full w-full object-cover bg-for-men-surface"
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute top-3 left-3 bg-obsidian-ink/85 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-wider text-travertine">
                    {STAGE_OPTIONS.find((s) => s.value === item.stage)?.label ??
                      item.stage}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={item.status} />
                    <span
                      className={`inline-flex items-center gap-1 font-sans text-[11px] ${
                        item.consentVerified
                          ? "text-emerald-900"
                          : "text-amber-800"
                      }`}
                    >
                      {item.consentVerified ? (
                        <>
                          <ShieldCheck size={14} />
                          <span>Permiso confirmado</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert size={14} />
                          <span>Falta permiso</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 font-sans text-xs leading-relaxed text-graphite">
                    {item.alt}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gold-accent/20 px-4 py-3">
                <span className="font-sans text-[10px] uppercase tracking-wider text-graphite">
                  {item.categoryKeys.join(" · ")}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-obsidian-ink/20 px-3 py-1.5 font-sans text-xs font-medium text-obsidian-ink hover:border-gold-accent"
                >
                  <Pencil size={13} />
                  <span>Editar</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow="Portafolio del Studio"
        title={isNew ? "Agregar trabajo real" : "Editar trabajo real"}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {feedback?.kind === "error" && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-red-300 bg-red-50 px-3.5 py-3 font-sans text-xs text-red-900"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Media Preview + Picker Trigger */}
          <div className="border border-gold-accent/25 bg-travertine p-4">
            {form.src ? (
              <div className="mb-3 overflow-hidden bg-sand">
                {form.mediaType === "video" ? (
                  <video
                    src={form.src}
                    controls
                    playsInline
                    className="max-h-52 w-full bg-for-men-surface object-contain"
                  />
                ) : (
                  <img
                    src={form.src}
                    alt={form.alt || "Vista previa"}
                    className="max-h-52 w-full object-contain"
                  />
                )}
              </div>
            ) : (
              <div className="mb-3 flex h-32 flex-col items-center justify-center bg-sand/70 text-graphite">
                <Film size={24} className="text-gold-accessible" />
                <span className="mt-1.5 font-sans text-xs">
                  Ningún archivo seleccionado
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-obsidian-ink/25 bg-white px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-obsidian-ink hover:border-gold-accent"
            >
              <ImageIcon size={15} />
              <span>
                {form.src
                  ? "Cambiar foto o video"
                  : "Subir o elegir foto / video"}
              </span>
            </button>
          </div>

          <BrandCopyNotice texts={[form.alt]} />

          <div>
            <label
              htmlFor="gal-alt"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Descripción visible y texto alternativo *
            </label>
            <textarea
              id="gal-alt"
              rows={2}
              required
              minLength={10}
              value={form.alt}
              onChange={(e) => setForm({ ...form, alt: e.target.value })}
              placeholder="Ej: Resultado real de micropigmentación efecto polvo en Studio Leidy Sáenz"
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gal-stage"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Etapa del trabajo
              </label>
              <select
                id="gal-stage"
                value={form.stage}
                onChange={(e) =>
                  setForm({ ...form, stage: e.target.value as GalleryStage })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              >
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gal-status"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Estado
              </label>
              <select
                id="gal-status"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "draft" | "published" | "archived",
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              >
                <option value="published">Publicado</option>
                <option value="draft">Borrador</option>
                <option value="archived">Archivado</option>
              </select>
            </div>
          </div>

          {/* Categories */}
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
              Páginas donde se mostrará *
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = form.categoryKeys.includes(cat.key);
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => toggleCategory(cat.key)}
                    className={`border px-3 py-1.5 font-sans text-xs ${
                      active
                        ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                        : "border-gold-accent/30 bg-white text-graphite"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linked Services */}
          {matchingServices.length > 0 && (
            <div>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite">
                Servicios relacionados (opcional)
              </p>
              <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto border border-gold-accent/25 bg-white p-3">
                {matchingServices.map((svc) => (
                  <label
                    key={svc.id}
                    className="flex items-center gap-2 font-sans text-xs text-obsidian-ink"
                  >
                    <input
                      type="checkbox"
                      checked={form.serviceIds.includes(svc.id)}
                      onChange={() => toggleService(svc.id)}
                      className="h-4 w-4 accent-obsidian-ink"
                    />
                    <span>{svc.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Mandatory Consent Gate */}
          <div className="border border-gold-accent/45 bg-sand/70 p-4">
            <label className="flex items-start gap-2.5 font-sans text-xs text-obsidian-ink">
              <input
                type="checkbox"
                checked={form.consentVerified}
                onChange={(e) =>
                  setForm({ ...form, consentVerified: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 accent-obsidian-ink"
              />
              <span>
                <strong className="font-medium">
                  Autorización de uso de imagen confirmada:
                </strong>{" "}
                confirmo que la persona retratada autorizó publicar este
                resultado real en studioleidysaenz.com. (Requisito obligatorio
                para pasar a Publicado).
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-gold-accent/25 pt-5">
            {!isNew ? (
              <button
                type="button"
                onClick={() => void handleArchive()}
                disabled={saving}
                className="inline-flex min-h-10 items-center gap-1.5 border border-obsidian-ink/20 px-3.5 py-2 font-sans text-xs text-graphite hover:text-red-800"
              >
                <Archive size={14} />
                <span>Archivar</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-atelier min-h-11 border border-transparent bg-obsidian-ink px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright disabled:opacity-50"
            >
              {saving ? "Guardando…" : "Guardar trabajo"}
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        filterType="all"
        uploadFolder="gallery/images"
        uploadPreset="standard"
        defaultOrigin="client_authorized"
        onSelect={(media) =>
          setForm((prev) => ({
            ...prev,
            mediaId: media.id,
            mediaType: media.mediaType,
            src: media.downloadUrl,
            thumbnailSrc: media.thumbnailUrl ?? "",
            alt: prev.alt || media.alt,
          }))
        }
      />
    </div>
  );
}

export default AdminPortfolioPage;