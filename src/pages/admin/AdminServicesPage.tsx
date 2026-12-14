import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  Archive,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import type { CmsServiceDoc } from "../../config/cmsSchema";
import type { PricingModel, ServiceCategory } from "../../config/schema";
import { useAuth } from "../../context/AuthContext";
import { formatCop } from "../../lib/formatters";
import { slugify } from "../../repositories/repoUtils";
import {
  archiveService,
  CATEGORY_ROUTE_MAP,
  listServices,
  saveService,
} from "../../repositories/servicesRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { MediaPickerModal } from "../../components/admin/media/MediaPickerModal";
import {
  BrandCopyNotice,
  SlideOverDrawer,
  StatusBadge,
} from "../../components/admin/ui/AdminPrimitives";

const CATEGORY_TABS: ReadonlyArray<{
  readonly key: "all" | ServiceCategory;
  readonly label: string;
}> = [
  { key: "all", label: "Todos" },
  { key: "brows", label: "Micropigmentación" },
  { key: "lashes", label: "Pestañas" },
  { key: "facial_wax", label: "Depilación Facial" },
  { key: "for_men", label: "For Men" },
];

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  brows: "Micropigmentación",
  lashes: "Pestañas",
  facial_wax: "Depilación Facial",
  for_men: "For Men",
};

interface ServiceFormState {
  id: string;
  slug: string;
  name: string;
  categoryKey: ServiceCategory;
  status: "draft" | "published" | "archived";
  pricingModel: PricingModel;
  priceCopText: string;
  isMaintenance: boolean;
  shortDescription: string;
  durationLabel: string;
  includesText: string;
  touchupLabel: string;
  touchupPriceText: string;
  mediaId: string;
  whatsappPrefill: string;
  displayOrder: number;
}

function createEmptyForm(nextOrder: number): ServiceFormState {
  return {
    id: "",
    slug: "",
    name: "",
    categoryKey: "brows",
    status: "draft",
    pricingModel: "fixed",
    priceCopText: "",
    isMaintenance: false,
    shortDescription: "",
    durationLabel: "",
    includesText: "",
    touchupLabel: "",
    touchupPriceText: "",
    mediaId: "",
    whatsappPrefill:
      "Hola Studio Leidy Sáenz, deseo orientación y disponibilidad para este servicio en Zipaquirá.",
    displayOrder: nextOrder,
  };
}

function toFormState(svc: CmsServiceDoc): ServiceFormState {
  return {
    id: svc.id,
    slug: svc.slug,
    name: svc.name,
    categoryKey: svc.categoryKey,
    status: svc.status,
    pricingModel: svc.pricingModel,
    priceCopText: svc.priceCop !== null ? String(svc.priceCop) : "",
    isMaintenance: svc.isMaintenance,
    shortDescription: svc.shortDescription,
    durationLabel: svc.durationLabel ?? "",
    includesText: (svc.includes ?? []).join("\n"),
    touchupLabel: svc.touchupVariant?.label ?? "",
    touchupPriceText: svc.touchupVariant
      ? String(svc.touchupVariant.priceCop)
      : "",
    mediaId: svc.mediaId ?? "",
    whatsappPrefill: svc.whatsappPrefill,
    displayOrder: svc.displayOrder,
  };
}

export function AdminServicesPage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [services, setServices] = useState<readonly CmsServiceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<"all" | ServiceCategory>(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft" | "archived"
  >("all");
  const [search, setSearch] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(() => createEmptyForm(0));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listServices();
      setServices(data);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar el catálogo de servicios.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const openCreate = () => {
    setIsNew(true);
    setForm(createEmptyForm(services.length));
    setDrawerOpen(true);
    setFeedback(null);
  };

  const openEdit = (svc: CmsServiceDoc) => {
    setIsNew(false);
    setForm(toFormState(svc));
    setDrawerOpen(true);
    setFeedback(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !member) return;
    setSaving(true);
    setFeedback(null);

    try {
      const parsedPrice =
        form.pricingModel === "fixed"
          ? Number(form.priceCopText.replace(/[^\d]/g, ""))
          : null;

      if (
        form.pricingModel === "fixed" &&
        (!parsedPrice || !Number.isInteger(parsedPrice) || parsedPrice <= 0)
      ) {
        throw new Error(
          "Ingresa un precio numérico válido en COP (por ejemplo 300000)."
        );
      }

      const touchupPrice = form.touchupPriceText.trim()
        ? Number(form.touchupPriceText.replace(/[^\d]/g, ""))
        : null;

      const touchupVariant =
        form.touchupLabel.trim() && touchupPrice && touchupPrice > 0
          ? { label: form.touchupLabel.trim(), priceCop: touchupPrice }
          : undefined;

      const includesList = form.includesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const generatedSlug = slugify(form.name) || `servicio-${Date.now()}`;
      const serviceId = isNew
        ? `${form.categoryKey === "for_men" ? "fm" : form.categoryKey}-${generatedSlug}`.slice(
            0,
            64
          )
        : form.id;

      await saveService(
        {
          id: serviceId,
          slug: isNew ? generatedSlug : form.slug,
          name: form.name.trim(),
          categoryKey: form.categoryKey,
          routePath: CATEGORY_ROUTE_MAP[form.categoryKey],
          status: form.status,
          isActive: form.status === "published",
          displayOrder: form.displayOrder,
          pricingModel: form.pricingModel,
          priceCop: parsedPrice,
          priceDisplayPrefix: "Desde",
          displayGroup:
            form.pricingModel === "fixed" ? "official_priced" : "consult_only",
          isMaintenance: form.isMaintenance,
          shortDescription: form.shortDescription.trim(),
          ...(form.durationLabel.trim()
            ? { durationLabel: form.durationLabel.trim() }
            : {}),
          ...(includesList.length > 0 ? { includes: includesList } : {}),
          ...(touchupVariant ? { touchupVariant } : {}),
          ...(form.mediaId.trim() ? { mediaId: form.mediaId.trim() } : {}),
          whatsappPrefill: form.whatsappPrefill.trim(),
        },
        { uid: user.uid, email: member.email },
        isNew
      );

      setDrawerOpen(false);
      setFeedback({
        kind: "success",
        text: "Servicio guardado. Pulsa «Publicar» arriba cuando quieras reflejarlo en la web.",
      });
      await Promise.all([loadServices(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar el servicio.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!user || !member || isNew) return;
    const target = services.find((s) => s.id === form.id);
    if (!target) return;
    if (
      !window.confirm(
        `¿Archivar "${target.name}"? Dejará de mostrarse en la web al publicar.`
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      await archiveService(target, { uid: user.uid, email: member.email });
      setDrawerOpen(false);
      setFeedback({ kind: "success", text: `Servicio archivado: ${target.name}.` });
      await Promise.all([loadServices(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "No se pudo archivar.",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = services.filter((svc) => {
    if (activeCategory !== "all" && svc.categoryKey !== activeCategory) {
      return false;
    }
    if (statusFilter !== "all" && svc.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      svc.name.toLowerCase().includes(q) ||
      svc.shortDescription.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-gold-accent/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Catálogo del Studio · Tarifas «Precios desde»
          </p>
          <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
            Servicios y Categorías
          </h1>
          <p className="mt-1.5 font-sans text-sm text-graphite">
            Actualiza precios, descripciones, retoques o activa borradores de
            forma segura.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 self-start border border-transparent bg-obsidian-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright sm:self-auto"
        >
          <Plus size={16} />
          <span>Nuevo servicio</span>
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

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? services.length
              : services.filter((s) => s.categoryKey === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCategory(tab.key)}
              className={`min-h-10 border px-3.5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                activeCategory === tab.key
                  ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                  : "border-gold-accent/30 bg-travertine text-graphite hover:text-obsidian-ink"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-graphite"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar servicio por nombre o descripción…"
            className="w-full border border-gold-accent/30 bg-white py-2.5 pr-4 pl-10 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
          />
        </div>

        <select
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as "all" | "published" | "draft" | "archived"
            )
          }
          className="border border-gold-accent/30 bg-white px-4 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
        >
          <option value="all">Todos los estados</option>
          <option value="published">Publicados</option>
          <option value="draft">Borradores</option>
          <option value="archived">Archivados</option>
        </select>
      </div>

      {/* Responsive List */}
      {loading ? (
        <p className="font-sans text-sm text-graphite">Cargando servicios…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-gold-accent/25 bg-travertine p-10 text-center">
          <p className="font-sans text-sm text-graphite">
            No se encontraron servicios con estos filtros.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gold-accent/25 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gold-accent/25 bg-travertine font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                <th className="px-5 py-3.5">Servicio</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Tarifa</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-accent/20 font-sans text-sm">
              {filtered.map((svc) => (
                <tr key={svc.id} className="hover:bg-travertine-bright/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-obsidian-ink">{svc.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-graphite">
                      {svc.shortDescription}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-xs text-graphite">
                    {CATEGORY_LABELS[svc.categoryKey]}
                  </td>
                  <td className="numeric-editorial px-4 py-4 text-sm text-obsidian-ink">
                    {svc.pricingModel === "fixed" && svc.priceCop !== null ? (
                      <>
                        <span className="mr-1 text-[10px] uppercase tracking-wider text-graphite">
                          Desde
                        </span>
                        {formatCop(svc.priceCop)}
                      </>
                    ) : (
                      <span className="text-xs text-graphite">
                        Sujeto a valoración
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={svc.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      className="inline-flex min-h-9 items-center gap-1.5 border border-obsidian-ink/20 px-3 py-1.5 font-sans text-xs font-medium text-obsidian-ink hover:border-gold-accent hover:text-gold-accessible"
                    >
                      <Pencil size={13} />
                      <span>Editar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer Editor */}
      <SlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={isNew ? "Nuevo Servicio" : "Editar Servicio"}
        title={isNew ? "Crear servicio" : form.name}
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

          <BrandCopyNotice
            texts={[form.name, form.shortDescription, form.whatsappPrefill]}
          />

          <div>
            <label
              htmlFor="svc-name"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Nombre del servicio *
            </label>
            <input
              id="svc-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
            />
            {form.id === "fm-capilar-segunda-sesion" && (
              <p className="mt-1 font-sans text-[11px] text-gold-accessible">
                Regla del Studio: este servicio debe conservar la expresión
                exacta «Segunda sesión».
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="svc-category"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Categoría *
              </label>
              <select
                id="svc-category"
                value={form.categoryKey}
                onChange={(e) =>
                  setForm({
                    ...form,
                    categoryKey: e.target.value as ServiceCategory,
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
              >
                {(Object.keys(CATEGORY_LABELS) as ServiceCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="svc-status"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Visibilidad *
              </label>
              <select
                id="svc-status"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "draft" | "published" | "archived",
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
              >
                <option value="published">Publicado (visible en la web)</option>
                <option value="draft">Borrador (oculto)</option>
                <option value="archived">Archivado (oculto)</option>
              </select>
            </div>
          </div>

          {/* Pricing Section */}
          <div className="space-y-4 border border-gold-accent/25 bg-travertine p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="svc-pricing-model"
                  className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
                >
                  Modalidad de tarifa
                </label>
                <select
                  id="svc-pricing-model"
                  value={form.pricingModel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pricingModel: e.target.value as PricingModel,
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
                >
                  <option value="fixed">Tarifa «Desde» (COP)</option>
                  <option value="consult">Sujeto a valoración</option>
                </select>
              </div>

              {form.pricingModel === "fixed" && (
                <div>
                  <label
                    htmlFor="svc-price"
                    className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
                  >
                    Precio desde (COP) *
                  </label>
                  <input
                    id="svc-price"
                    type="text"
                    inputMode="numeric"
                    required
                    value={form.priceCopText}
                    onChange={(e) =>
                      setForm({ ...form, priceCopText: e.target.value })
                    }
                    placeholder="300000"
                    className="numeric-editorial mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="svc-touchup-label"
                  className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite"
                >
                  Retoque opcional (etiqueta)
                </label>
                <input
                  id="svc-touchup-label"
                  type="text"
                  value={form.touchupLabel}
                  onChange={(e) =>
                    setForm({ ...form, touchupLabel: e.target.value })
                  }
                  placeholder="Ej: Retoque (15–20 días)"
                  className="mt-1.5 w-full border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="svc-touchup-price"
                  className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite"
                >
                  Precio retoque (COP)
                </label>
                <input
                  id="svc-touchup-price"
                  type="text"
                  inputMode="numeric"
                  value={form.touchupPriceText}
                  onChange={(e) =>
                    setForm({ ...form, touchupPriceText: e.target.value })
                  }
                  placeholder="70000"
                  className="numeric-editorial mt-1.5 w-full border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 font-sans text-xs text-graphite">
              <input
                type="checkbox"
                checked={form.isMaintenance}
                onChange={(e) =>
                  setForm({ ...form, isMaintenance: e.target.checked })
                }
                className="h-4 w-4 accent-obsidian-ink"
              />
              <span>
                Es sesión de mantenimiento o retiro (no altera el precio inicial
                «Desde» de la categoría en Home).
              </span>
            </label>
          </div>

          <div>
            <label
              htmlFor="svc-desc"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Descripción breve *
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              required
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="svc-duration"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite"
              >
                Duración estimada (opcional)
              </label>
              <input
                id="svc-duration"
                type="text"
                value={form.durationLabel}
                onChange={(e) =>
                  setForm({ ...form, durationLabel: e.target.value })
                }
                placeholder="Ej: 2 horas"
                className="mt-1.5 w-full border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
              />
            </div>

            <div>
              <label
                htmlFor="svc-order"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite"
              >
                Orden de visualización
              </label>
              <input
                id="svc-order"
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    displayOrder: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="numeric-editorial mt-1.5 w-full border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="svc-includes"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite"
            >
              ¿Qué incluye? (una línea por punto, opcional)
            </label>
            <textarea
              id="svc-includes"
              rows={2}
              value={form.includesText}
              onChange={(e) =>
                setForm({ ...form, includesText: e.target.value })
              }
              placeholder="Valoración personalizada&#10;Diseño previo con medidas"
              className="mt-1.5 w-full border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
            />
          </div>

          <div>
            <label
              htmlFor="svc-wa"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Mensaje prellenado de WhatsApp *
            </label>
            <textarea
              id="svc-wa"
              rows={2}
              required
              maxLength={280}
              value={form.whatsappPrefill}
              onChange={(e) =>
                setForm({ ...form, whatsappPrefill: e.target.value })
              }
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2 font-sans text-xs text-obsidian-ink"
            />
          </div>

          <div className="flex items-center justify-between border border-gold-accent/25 bg-travertine px-4 py-3">
            <div className="font-sans text-xs">
              <p className="font-medium text-obsidian-ink">
                Imagen asociada (opcional)
              </p>
              <p className="text-graphite">
                {form.mediaId || "Sin imagen específica asignada"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 border border-obsidian-ink/20 bg-white px-3 py-1.5 font-sans text-xs font-medium text-obsidian-ink hover:border-gold-accent"
            >
              <ImageIcon size={14} />
              <span>Elegir</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-gold-accent/25 pt-5">
            {!isNew ? (
              <button
                type="button"
                onClick={() => void handleArchive()}
                disabled={saving}
                className="inline-flex min-h-10 items-center gap-1.5 border border-obsidian-ink/20 px-3.5 py-2 font-sans text-xs text-graphite hover:border-red-300 hover:text-red-800"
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
              {saving ? "Guardando…" : "Guardar servicio"}
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        filterType="image"
        uploadFolder="services"
        onSelect={(media) => setForm((prev) => ({ ...prev, mediaId: media.id }))}
      />
    </div>
  );
}

export default AdminServicesPage;