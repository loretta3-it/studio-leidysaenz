import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import { AlertCircle, CheckCircle2, Globe, Save } from "lucide-react";
import type { SeoRouteDoc } from "../../config/cmsSchema";
import { useAuth } from "../../context/AuthContext";
import { listSeoRoutes, saveSeoRoute } from "../../repositories/cmsContentRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { BrandCopyNotice } from "../../components/admin/ui/AdminPrimitives";

export function AdminSeoPage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [routes, setRoutes] = useState<readonly SeoRouteDoc[]>([]);
  const [selectedKey, setSelectedKey] = useState<SeoRouteDoc["pageKey"]>("home");
  const [draft, setDraft] = useState<SeoRouteDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadSeo = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listSeoRoutes();
      setRoutes(list);
      const current = list.find((r) => r.pageKey === selectedKey) ?? list[0] ?? null;
      if (current) {
        setSelectedKey(current.pageKey);
        setDraft({ ...current });
      }
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar la configuración de SEO.",
      });
    } finally {
      setLoading(false);
    }
  }, [selectedKey]);

  useEffect(() => {
    void loadSeo();
  }, [loadSeo]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !user || !member) return;
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await saveSeoRoute(
        {
          pageKey: draft.pageKey,
          routePath: draft.routePath,
          title: draft.title.trim(),
          description: draft.description.trim(),
          ...(draft.ogImageMediaId ? { ogImageMediaId: draft.ogImageMediaId } : {}),
          robots: draft.robots,
          breadcrumbName: draft.breadcrumbName.trim(),
        },
        { uid: user.uid, email: member.email }
      );
      setRoutes((prev) =>
        prev.map((r) => (r.pageKey === saved.pageKey ? saved : r))
      );
      setDraft({ ...saved });
      setFeedback({
        kind: "success",
        text: `SEO guardado para ${saved.routePath}. Pulsa «Publicar» para aplicarlo.`,
      });
      await refreshOverview();
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Error al guardar SEO.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-gold-accent/25 pb-6">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
          Visibilidad en Google y Redes
        </p>
        <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
          SEO por Página
        </h1>
        <p className="mt-1.5 font-sans text-sm text-graphite">
          Controla cómo aparece cada sección de studioleidysaenz.com en los
          resultados de Google y al compartir enlaces por WhatsApp.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {routes.map((r) => (
          <button
            key={r.pageKey}
            type="button"
            onClick={() => {
              setSelectedKey(r.pageKey);
              setDraft({ ...r });
              setFeedback(null);
            }}
            className={`min-h-10 border px-3.5 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] ${
              selectedKey === r.pageKey
                ? "border-obsidian-ink bg-obsidian-ink text-travertine-bright"
                : "border-gold-accent/30 bg-travertine text-graphite hover:text-obsidian-ink"
            }`}
          >
            {r.breadcrumbName}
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
            <AlertCircle size={16} />
          ) : (
            <CheckCircle2 size={16} className="text-gold-accessible" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading || !draft ? (
        <p className="font-sans text-sm text-graphite">Cargando SEO…</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSave(e)}
            className="space-y-5 border border-gold-accent/25 bg-white p-6 lg:col-span-7"
          >
            <BrandCopyNotice texts={[draft.title, draft.description]} />

            <div>
              <div className="flex justify-between">
                <label className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Título en Google *
                </label>
                <span
                  className={`numeric-editorial font-sans text-[11px] ${
                    draft.title.length > 62 ? "text-amber-700" : "text-graphite"
                  }`}
                >
                  {draft.title.length} / 60 recomendados
                </span>
              </div>
              <input
                type="text"
                required
                minLength={15}
                maxLength={80}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <label className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Meta descripción *
                </label>
                <span
                  className={`numeric-editorial font-sans text-[11px] ${
                    draft.description.length > 160
                      ? "text-amber-700"
                      : "text-graphite"
                  }`}
                >
                  {draft.description.length} / 155 recomendados
                </span>
              </div>
              <textarea
                rows={3}
                required
                minLength={40}
                maxLength={180}
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
                className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Nombre en navegación
                </label>
                <input
                  type="text"
                  required
                  value={draft.breadcrumbName}
                  onChange={(e) =>
                    setDraft({ ...draft, breadcrumbName: e.target.value })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2 font-sans text-sm text-obsidian-ink"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                  Indexación en buscadores
                </label>
                <select
                  value={draft.robots}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      robots: e.target.value as "index, follow" | "noindex, follow",
                    })
                  }
                  className="mt-1.5 w-full border border-gold-accent/35 bg-white px-3.5 py-2 font-sans text-sm text-obsidian-ink"
                >
                  <option value="index, follow">Visible en Google (index)</option>
                  <option value="noindex, follow">Ocultar de Google (noindex)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-atelier inline-flex min-h-11 items-center gap-2 border border-transparent bg-obsidian-ink px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright disabled:opacity-50"
              >
                <Save size={15} />
                <span>{saving ? "Guardando…" : "Guardar SEO"}</span>
              </button>
            </div>
          </form>

          {/* Live Google SERP Preview */}
          <aside className="space-y-4 border border-gold-accent/25 bg-travertine p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Globe size={15} className="text-gold-accessible" />
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                Vista Previa en Google
              </p>
            </div>

            <div className="border border-obsidian-ink/10 bg-white p-5">
              <p className="truncate font-sans text-xs text-graphite">
                https://studioleidysaenz.com
                {draft.routePath === "/" ? "" : draft.routePath}
              </p>
              <p className="mt-1 font-sans text-lg leading-snug font-medium text-[#1A0DAB]">
                {draft.title}
              </p>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#4D5156]">
                {draft.description}
              </p>
            </div>

            <p className="font-sans text-xs leading-relaxed text-graphite">
              La URL oficial (<strong>{draft.routePath}</strong>) se mantiene
              protegida para conservar el posicionamiento local en Zipaquirá.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export default AdminSeoPage;