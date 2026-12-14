import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import { AlertCircle, CheckCircle2, Image as ImageIcon, Save } from "lucide-react";
import type { PageDoc } from "../../config/cmsSchema";
import { useAuth } from "../../context/AuthContext";
import { listPages, savePageDoc } from "../../repositories/cmsContentRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { MediaPickerModal } from "../../components/admin/media/MediaPickerModal";
import { BrandCopyNotice } from "../../components/admin/ui/AdminPrimitives";

const PAGE_LABELS: Record<PageDoc["pageKey"], string> = {
  home: "Inicio (/)",
  brows: "Micropigmentación",
  lashes: "Extensiones de Pestañas",
  facial_wax: "Depilación Facial",
  for_men: "For Men",
  boutique: "Boutique",
};

export function AdminPagesPage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [pages, setPages] = useState<readonly PageDoc[]>([]);
  const [selectedKey, setSelectedKey] = useState<PageDoc["pageKey"]>("home");
  const [draft, setDraft] = useState<PageDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<
    "mediaId" | "beforeMediaId" | "afterMediaId" | null
  >(null);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPages();
      setPages(list);
      const initial = list.find((p) => p.pageKey === selectedKey) ?? list[0] ?? null;
      if (initial) {
        setSelectedKey(initial.pageKey);
        setDraft(structuredClone(initial));
      }
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudieron cargar las páginas del sitio.",
      });
    } finally {
      setLoading(false);
    }
  }, [selectedKey]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const selectPage = (key: PageDoc["pageKey"]) => {
    setSelectedKey(key);
    setFeedback(null);
    const found = pages.find((p) => p.pageKey === key);
    if (found) setDraft(structuredClone(found));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !user || !member) return;
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await savePageDoc(
        {
          pageKey: draft.pageKey,
          routePath: draft.routePath,
          status: draft.status,
          hero: draft.hero,
          sections: draft.sections,
        },
        { uid: user.uid, email: member.email }
      );
      setPages((prev) =>
        prev.map((p) => (p.pageKey === saved.pageKey ? saved : p))
      );
      setDraft(structuredClone(saved));
      setFeedback({
        kind: "success",
        text: `Cambios guardados en ${PAGE_LABELS[saved.pageKey]}. Pulsa «Publicar» para verlos en vivo.`,
      });
      await refreshOverview();
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar la página.",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSection = (
    secKey: string,
    patch: Partial<PageDoc["sections"][string]>
  ) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const current = prev.sections[secKey] ?? { visible: true };
      return {
        ...prev,
        sections: {
          ...prev.sections,
          [secKey]: { ...current, ...patch },
        },
      };
    });
  };

  const allSectionTexts = draft
    ? [
        draft.hero.eyebrow,
        draft.hero.headline,
        draft.hero.subtitle,
        draft.hero.disclaimer,
        ...Object.values(draft.sections).flatMap((s) => [s.title, s.body]),
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-gold-accent/25 pb-6">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
          Estructura Editorial · 6 Rutas Oficiales
        </p>
        <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
          Páginas y Secciones
        </h1>
        <p className="mt-1.5 font-sans text-sm text-graphite">
          Edita titulares, textos de apertura, avisos editoriales y visibilidad
          de secciones conservando el diseño aprobado.
        </p>
      </div>

      {/* Page Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.pageKey}
            type="button"
            onClick={() => selectPage(p.pageKey)}
            className={`min-h-10 border px-3.5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              selectedKey === p.pageKey
                ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                : "border-gold-accent/30 bg-travertine text-graphite hover:text-obsidian-ink"
            }`}
          >
            {PAGE_LABELS[p.pageKey]}
          </button>
        ))}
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
          {feedback.kind === "error" ? (
            <AlertCircle size={16} className="shrink-0" />
          ) : (
            <CheckCircle2 size={16} className="shrink-0 text-gold-accessible" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading || !draft ? (
        <p className="font-sans text-sm text-graphite">Cargando editor…</p>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
          <BrandCopyNotice texts={allSectionTexts} />

          {/* Hero Block */}
          <section className="space-y-4 border border-gold-accent/25 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-accent/20 pb-3">
              <div>
                <h2 className="font-display text-2xl font-light text-obsidian-ink">
                  Encabezado principal ({draft.routePath})
                </h2>
              </div>
              <select
                aria-label="Estado de la página"
                value={draft.status}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    status: e.target.value as "draft" | "published",
                  })
                }
                className="border border-gold-accent/35 bg-travertine px-3 py-1.5 font-sans text-xs text-obsidian-ink"
              >
                <option value="published">Publicada</option>
                <option value="draft">Borrador</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Antetítulo (Eyebrow)
                </label>
                <input
                  type="text"
                  required
                  value={draft.hero.eyebrow}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, eyebrow: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Titular principal (H1)
                </label>
                <input
                  type="text"
                  required
                  value={draft.hero.headline}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headline: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
                />
              </div>
            </div>

            {draft.pageKey === "home" && (
              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite">
                  Palabra destacada en cursiva
                </label>
                <input
                  type="text"
                  value={draft.hero.headlineEmphasis ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineEmphasis: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/30 bg-white px-3.5 py-2 font-sans text-sm text-obsidian-ink"
                />
              </div>
            )}

            <div>
              <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                Subtítulo descriptivo
              </label>
              <textarea
                rows={2}
                required
                value={draft.hero.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hero: { ...draft.hero, subtitle: e.target.value },
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Texto del botón principal
                </label>
                <input
                  type="text"
                  required
                  value={draft.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, primaryCtaLabel: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2 font-sans text-sm text-obsidian-ink"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite">
                  Nota editorial de referencia (opcional)
                </label>
                <input
                  type="text"
                  value={draft.hero.disclaimer ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, disclaimer: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/30 bg-white px-3.5 py-2 font-sans text-xs text-obsidian-ink"
                />
              </div>
            </div>

            {/* Hero Media Selection */}
            <div className="flex flex-wrap gap-3 pt-2">
              {draft.pageKey === "home" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("beforeMediaId")}
                    className="inline-flex items-center gap-2 border border-gold-accent/35 bg-travertine px-3.5 py-2 font-sans text-xs text-obsidian-ink hover:border-obsidian-ink"
                  >
                    <ImageIcon size={14} />
                    <span>
                      Hero Antes: {draft.hero.beforeMediaId ?? "Por defecto"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("afterMediaId")}
                    className="inline-flex items-center gap-2 border border-gold-accent/35 bg-travertine px-3.5 py-2 font-sans text-xs text-obsidian-ink hover:border-obsidian-ink"
                  >
                    <ImageIcon size={14} />
                    <span>
                      Hero Después: {draft.hero.afterMediaId ?? "Por defecto"}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setPickerTarget("mediaId")}
                  className="inline-flex items-center gap-2 border border-gold-accent/35 bg-travertine px-3.5 py-2 font-sans text-xs text-obsidian-ink hover:border-obsidian-ink"
                >
                  <ImageIcon size={14} />
                  <span>
                    Imagen de portada: {draft.hero.mediaId ?? "Por defecto"}
                  </span>
                </button>
              )}
            </div>
          </section>

          {/* Editable Sections */}
          {Object.keys(draft.sections).length > 0 && (
            <section className="space-y-4 border border-gold-accent/25 bg-travertine p-6">
              <h2 className="font-display text-2xl font-light text-obsidian-ink">
                Secciones de la página
              </h2>

              <div className="space-y-4">
                {Object.entries(draft.sections).map(([secKey, sec]) => (
                  <div
                    key={secKey}
                    className="space-y-3 border border-gold-accent/25 bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-accessible">
                        {secKey}
                      </span>
                      <label className="inline-flex items-center gap-2 font-sans text-xs text-obsidian-ink">
                        <input
                          type="checkbox"
                          checked={sec.visible}
                          onChange={(e) =>
                            updateSection(secKey, { visible: e.target.checked })
                          }
                          className="h-4 w-4 accent-obsidian-ink"
                        />
                        <span>Sección visible</span>
                      </label>
                    </div>

                    {sec.title !== undefined && (
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          updateSection(secKey, { title: e.target.value })
                        }
                        placeholder="Título de la sección"
                        className="w-full border border-gold-accent/30 px-3 py-2 font-sans text-sm text-obsidian-ink"
                      />
                    )}

                    {sec.body !== undefined && (
                      <textarea
                        rows={2}
                        value={sec.body}
                        onChange={(e) =>
                          updateSection(secKey, { body: e.target.value })
                        }
                        placeholder="Texto de la sección"
                        className="w-full border border-gold-accent/30 px-3 py-2 font-sans text-sm text-obsidian-ink"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 border border-transparent bg-obsidian-ink px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine-bright disabled:opacity-50"
            >
              <Save size={15} />
              <span>{saving ? "Guardando…" : "Guardar página"}</span>
            </button>
          </div>
        </form>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        filterType="image"
        uploadFolder="pages"
        onSelect={(media) => {
          if (!pickerTarget) return;
          setDraft((prev) =>
            prev
              ? { ...prev, hero: { ...prev.hero, [pickerTarget]: media.id } }
              : prev
          );
        }}
      />
    </div>
  );
}

export default AdminPagesPage;