import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  Archive,
  Image as ImageIcon,
  Pencil,
  Plus,
  Save,
} from "lucide-react";
import type { CmsBoutiqueDoc } from "../../config/cmsSchema";
import type { BoutiqueCommercialStatus } from "../../config/schema";
import { useAuth } from "../../context/AuthContext";
import { formatCop } from "../../lib/formatters";
import {
  archiveBoutiqueProduct,
  BOUTIQUE_CATEGORIES,
  getBoutiqueStatusNotice,
  listBoutiqueProducts,
  saveBoutiqueProduct,
  saveBoutiqueStatusNotice,
} from "../../repositories/boutiqueRepo";
import { slugify } from "../../repositories/repoUtils";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { MediaPickerModal } from "../../components/admin/media/MediaPickerModal";
import {
  BrandCopyNotice,
  SlideOverDrawer,
  StatusBadge,
} from "../../components/admin/ui/AdminPrimitives";

interface ProductFormState {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  commercialStatus: BoutiqueCommercialStatus;
  status: "draft" | "published" | "archived";
  priceCopText: string;
  mediaId: string;
  whatsappPrefill: string;
  displayOrder: number;
}

function emptyProductForm(order: number): ProductFormState {
  return {
    id: "",
    categoryId: BOUTIQUE_CATEGORIES[0].id,
    name: "",
    description: "",
    commercialStatus: "proposed_research",
    status: "draft",
    priceCopText: "",
    mediaId: "",
    whatsappPrefill:
      "Hola Studio Leidy Sáenz, deseo consultar disponibilidad de este artículo de la Boutique.",
    displayOrder: order,
  };
}

export function AdminBoutiquePage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [products, setProducts] = useState<readonly CmsBoutiqueDoc[]>([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingNotice, setSavingNotice] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => emptyProductForm(0));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [list, currentNotice] = await Promise.all([
        listBoutiqueProducts(),
        getBoutiqueStatusNotice(),
      ]);
      setProducts(list);
      setNotice(currentNotice);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar la información de Boutique.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveNotice = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !member) return;
    setSavingNotice(true);
    setFeedback(null);
    try {
      await saveBoutiqueStatusNotice(notice, {
        uid: user.uid,
        email: member.email,
      });
      setFeedback({
        kind: "success",
        text: "Aviso comercial de Boutique guardado.",
      });
      await refreshOverview();
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar el aviso.",
      });
    } finally {
      setSavingNotice(false);
    }
  };

  const openCreate = () => {
    setIsNew(true);
    setForm(emptyProductForm(products.length));
    setDrawerOpen(true);
    setFeedback(null);
  };

  const openEdit = (prod: CmsBoutiqueDoc) => {
    setIsNew(false);
    setForm({
      id: prod.id,
      categoryId: prod.categoryId,
      name: prod.name,
      description: prod.description,
      commercialStatus: prod.commercialStatus,
      status: prod.status,
      priceCopText: String(prod.priceCop),
      mediaId: prod.mediaId ?? "",
      whatsappPrefill: prod.whatsappPrefill,
      displayOrder: prod.displayOrder,
    });
    setDrawerOpen(true);
    setFeedback(null);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !member) return;
    setSaving(true);
    setFeedback(null);

    try {
      const priceCop = Number(form.priceCopText.replace(/[^\d]/g, ""));
      if (!Number.isInteger(priceCop) || priceCop <= 0) {
        throw new Error("Ingresa un precio válido en COP.");
      }
      const cat = BOUTIQUE_CATEGORIES.find((c) => c.id === form.categoryId);
      const id = isNew
        ? `btq-${slugify(form.name) || Date.now()}`.slice(0, 64)
        : form.id;

      await saveBoutiqueProduct(
        {
          id,
          categoryId: form.categoryId,
          categoryName: cat?.name ?? "Cuidado en Casa",
          name: form.name.trim(),
          description: form.description.trim(),
          commercialStatus: form.commercialStatus,
          status: form.status,
          isActive: form.status === "published",
          priceCop,
          ...(form.mediaId.trim() ? { mediaId: form.mediaId.trim() } : {}),
          whatsappPrefill: form.whatsappPrefill.trim(),
          displayOrder: form.displayOrder,
        },
        { uid: user.uid, email: member.email },
        isNew
      );

      setDrawerOpen(false);
      setFeedback({
        kind: "success",
        text: "Artículo Boutique guardado. Recuerda pulsar «Publicar» para actualizar la web.",
      });
      await Promise.all([loadAll(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar artículo.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!user || !member || isNew) return;
    const target = products.find((p) => p.id === form.id);
    if (!target || !window.confirm(`¿Archivar "${target.name}"?`)) return;
    setSaving(true);
    try {
      await archiveBoutiqueProduct(target, {
        uid: user.uid,
        email: member.email,
      });
      setDrawerOpen(false);
      setFeedback({ kind: "success", text: `Artículo archivado: ${target.name}.` });
      await Promise.all([loadAll(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al archivar.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-gold-accent/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Cuidado Diario en Casa
          </p>
          <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
            Boutique del Studio
          </h1>
          <p className="mt-1.5 font-sans text-sm text-graphite">
            Confirma los productos finales, sus precios sugeridos y el aviso
            comercial de la sección Boutique.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 self-start border border-transparent bg-obsidian-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright sm:self-auto"
        >
          <Plus size={16} />
          <span>Nuevo artículo</span>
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

      {/* Global Boutique Status Notice */}
      <form
        onSubmit={(e) => void handleSaveNotice(e)}
        className="space-y-3 border border-gold-accent/30 bg-travertine p-5"
      >
        <label
          htmlFor="boutique-notice"
          className="block font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible"
        >
          Aviso superior de la página Boutique
        </label>
        <textarea
          id="boutique-notice"
          rows={2}
          value={notice}
          onChange={(e) => setNotice(e.target.value)}
          className="w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
        />
        <BrandCopyNotice texts={[notice]} />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingNotice}
            className="inline-flex min-h-10 items-center gap-2 border border-obsidian-ink/25 bg-white px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-obsidian-ink hover:border-gold-accent"
          >
            <Save size={14} />
            <span>{savingNotice ? "Guardando…" : "Guardar aviso"}</span>
          </button>
        </div>
      </form>

      {/* Product Grid */}
      {loading ? (
        <p className="font-sans text-sm text-graphite">Cargando artículos…</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="flex flex-col justify-between border border-gold-accent/25 bg-white p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                    {prod.categoryName}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="border border-gold-accent/30 bg-travertine px-2 py-0.5 font-sans text-[10px] text-graphite">
                      {prod.commercialStatus === "confirmed_by_client"
                        ? "Confirmado por Leidy"
                        : "En validación comercial"}
                    </span>
                    <StatusBadge status={prod.status} />
                  </div>
                </div>

                <h2 className="mt-2 font-display text-2xl font-light text-obsidian-ink">
                  {prod.name}
                </h2>
                <p className="mt-1.5 font-sans text-sm text-graphite">
                  {prod.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gold-accent/20 pt-4">
                <span className="numeric-editorial font-sans text-base font-medium text-obsidian-ink">
                  {formatCop(prod.priceCop)}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(prod)}
                  className="inline-flex min-h-9 items-center gap-1.5 border border-obsidian-ink/20 px-3.5 py-1.5 font-sans text-xs font-medium text-obsidian-ink hover:border-gold-accent"
                >
                  <Pencil size={13} />
                  <span>Editar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow="Boutique"
        title={isNew ? "Nuevo artículo" : form.name}
      >
        <form onSubmit={(e) => void handleSaveProduct(e)} className="space-y-5">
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
            texts={[form.name, form.description, form.whatsappPrefill]}
          />

          <div>
            <label
              htmlFor="btq-name"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Nombre del artículo *
            </label>
            <input
              id="btq-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="btq-cat"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Categoría
              </label>
              <select
                id="btq-cat"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              >
                {BOUTIQUE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="btq-price"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Precio (COP) *
              </label>
              <input
                id="btq-price"
                type="text"
                inputMode="numeric"
                required
                value={form.priceCopText}
                onChange={(e) =>
                  setForm({ ...form, priceCopText: e.target.value })
                }
                className="numeric-editorial mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="btq-commercial"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Estado comercial
              </label>
              <select
                id="btq-commercial"
                value={form.commercialStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    commercialStatus: e.target.value as BoutiqueCommercialStatus,
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              >
                <option value="proposed_research">
                  En validación comercial (Precio sugerido)
                </option>
                <option value="confirmed_by_client">
                  Confirmado por Studio Leidy Sáenz
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="btq-status"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
              >
                Visibilidad
              </label>
              <select
                id="btq-status"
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

          <div>
            <label
              htmlFor="btq-desc"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Descripción *
            </label>
            <textarea
              id="btq-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
            />
          </div>

          <div>
            <label
              htmlFor="btq-wa"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink"
            >
              Mensaje de WhatsApp *
            </label>
            <textarea
              id="btq-wa"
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
              <p className="font-medium text-obsidian-ink">Fotografía 1:1</p>
              <p className="text-graphite">{form.mediaId || "Sin asignar"}</p>
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 border border-obsidian-ink/20 bg-white px-3 py-1.5 font-sans text-xs font-medium text-obsidian-ink"
            >
              <ImageIcon size={14} />
              <span>Elegir</span>
            </button>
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
              {saving ? "Guardando…" : "Guardar artículo"}
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        filterType="image"
        uploadFolder="boutique"
        uploadPreset="boutique"
        defaultOrigin="studio_real"
        onSelect={(media) => setForm((prev) => ({ ...prev, mediaId: media.id }))}
      />
    </div>
  );
}

export default AdminBoutiquePage;