import { Link, useOutletContext } from "react-router";
import {
  ArrowRight,
  Clock,
  Images,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";

function formatSpanishDate(iso: string | null): string {
  if (!iso) return "Sin publicaciones registradas";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboardPage() {
  const { member } = useAuth();
  const { overview, isLoadingOverview, refreshOverview } =
    useOutletContext<AdminOutletContext>();

  const firstName = member?.displayName.split(" ")[0] ?? "Leidy";

  return (
    <div className="space-y-10">
      {/* Header Greeting */}
      <div className="flex flex-col justify-between gap-4 border-b border-gold-accent/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Resumen del Studio
          </p>
          <h1 className="type-display-polish mt-2 font-display text-4xl font-light text-obsidian-ink sm:text-5xl">
            Hola, {firstName}
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-graphite">
            Desde aquí puedes mantener actualizados tus servicios, precios,
            portafolio real, horarios y canales de contacto de{" "}
            <span className="font-medium text-obsidian-ink">
              studioleidysaenz.com
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshOverview()}
          disabled={isLoadingOverview}
          className="inline-flex min-h-10 items-center gap-2 self-start border border-obsidian-ink/20 px-4 py-2 font-sans text-xs font-medium text-obsidian-ink transition-colors hover:border-gold-accent hover:text-gold-accessible sm:self-auto"
        >
          <RefreshCw
            size={14}
            className={isLoadingOverview ? "animate-spin" : ""}
          />
          <span>Actualizar estado</span>
        </button>
      </div>

      {/* Real Operational Status Cards (Zero Fabricated Metrics) */}
      <section aria-label="Estado actual del contenido">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="border border-gold-accent/25 bg-travertine p-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
              Servicios del Studio
            </p>
            <p className="numeric-editorial mt-3 font-display text-4xl font-light text-obsidian-ink">
              {isLoadingOverview ? "—" : overview?.counts.servicesPublished ?? 0}
            </p>
            <p className="mt-1 font-sans text-xs text-graphite">
              Publicados en tu web ·{" "}
              <span className="numeric-editorial font-medium text-obsidian-ink">
                {overview?.counts.servicesDraft ?? 0}
              </span>{" "}
              en borrador
            </p>
          </div>

          <div className="border border-gold-accent/25 bg-travertine p-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
              Portafolio Real
            </p>
            <p className="numeric-editorial mt-3 font-display text-4xl font-light text-obsidian-ink">
              {isLoadingOverview ? "—" : overview?.counts.galleryPublished ?? 0}
            </p>
            <p className="mt-1 font-sans text-xs text-graphite">
              Trabajos visibles con autorización ·{" "}
              <span className="numeric-editorial font-medium text-obsidian-ink">
                {overview?.counts.mediaTotal ?? 0}
              </span>{" "}
              archivos en biblioteca
            </p>
          </div>

          <div className="border border-gold-accent/25 bg-travertine p-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
              Estado de Publicación
            </p>
            <p className="mt-3 font-display text-3xl font-light text-obsidian-ink">
              {isLoadingOverview
                ? "—"
                : overview?.tenant.publishing.hasUnpublishedChanges
                  ? "Cambios pendientes"
                  : "Web al día"}
            </p>
            <p className="mt-2 font-sans text-xs text-graphite">
              Versión v{overview?.tenant.publishing.currentVersion ?? 1} ·{" "}
              {formatSpanishDate(
                overview?.tenant.publishing.lastPublishedAt ?? null
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading">
        <h2
          id="quick-actions-heading"
          className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible"
        >
          Acciones Frecuentes
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/admin/servicios",
              title: "Gestionar servicios",
              desc: "Editar precios, técnicas o activar borradores.",
              icon: Sparkles,
            },
            {
              to: "/admin/portafolio",
              title: "Subir trabajo real",
              desc: "Agregar fotos o videos autorizados al portafolio.",
              icon: Images,
            },
            {
              to: "/admin/negocio",
              title: "Horarios y redes",
              desc: "Actualizar horarios, WhatsApp o activar Pinterest/TikTok.",
              icon: Store,
            },
            {
              to: "/admin/boutique",
              title: "Revisar Boutique",
              desc: "Confirmar artículos y precios de cuidado en casa.",
              icon: ShoppingBag,
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex flex-col justify-between border border-gold-accent/25 bg-white/75 p-5 transition-colors hover:border-gold-accent hover:bg-sand/40"
              >
                <div>
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className="text-gold-accessible"
                  />
                  <h3 className="mt-4 font-display text-xl font-normal text-obsidian-ink">
                    {action.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-graphite">
                    {action.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.15em] text-obsidian-ink group-hover:text-gold-accessible">
                  <span>Abrir</span>
                  <ArrowRight size={13} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom Panels: Recent Activity + Operational Notices */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section
          aria-labelledby="recent-activity-heading"
          className="border border-gold-accent/25 bg-travertine p-6 lg:col-span-7"
        >
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gold-accessible" />
            <h2
              id="recent-activity-heading"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible"
            >
              Actividad Reciente
            </h2>
          </div>

          {isLoadingOverview ? (
            <p className="mt-5 font-sans text-sm text-graphite">
              Cargando historial…
            </p>
          ) : overview && overview.recentLogs.length > 0 ? (
            <ul className="mt-4 divide-y divide-gold-accent/20">
              {overview.recentLogs.map((log) => (
                <li key={log.id} className="py-3.5">
                  <p className="font-sans text-sm text-obsidian-ink">
                    {log.summary}
                  </p>
                  <p className="mt-1 font-sans text-[11px] text-graphite">
                    {log.actorEmail} · {formatSpanishDate(log.timestamp)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 font-sans text-sm text-graphite">
              Aún no hay movimientos registrados desde el panel.
            </p>
          )}
        </section>

        <section
          aria-labelledby="notices-heading"
          className="border border-gold-accent/25 bg-sand/55 p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-gold-accessible" />
            <h2
              id="notices-heading"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible"
            >
              Recordatorios del Studio
            </h2>
          </div>

          <ul className="mt-4 space-y-3.5 font-sans text-sm leading-relaxed text-graphite">
            <li className="border-l-2 border-gold-accent pl-3.5">
              <strong className="font-medium text-obsidian-ink">
                Boutique ({overview?.counts.boutiqueProposed ?? 0} artículos):
              </strong>{" "}
              se muestran en estado de validación comercial hasta confirmar
              disponibilidad final.
            </li>
            <li className="border-l-2 border-gold-accent pl-3.5">
              <strong className="font-medium text-obsidian-ink">
                Canales activos ({overview?.counts.activeSocialCount ?? 0}):
              </strong>{" "}
              Instagram y Google activos; Pinterest, TikTok y Facebook están
              listos para encender cuando los crees.
            </li>
            <li className="border-l-2 border-gold-accent pl-3.5">
              <strong className="font-medium text-obsidian-ink">
                Autorización de imagen:
              </strong>{" "}
              toda foto o video del portafolio requiere permiso confirmado de la
              clienta antes de publicarse.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboardPage;