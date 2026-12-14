import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  UploadCloud,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  getDashboardOverview,
  publishLiveSnapshot,
  type DashboardOverviewData,
} from "../../repositories/publishRepo";

export interface AdminOutletContext {
  readonly overview: DashboardOverviewData | null;
  readonly isLoadingOverview: boolean;
  readonly refreshOverview: () => Promise<void>;
}

const NAV_ITEMS = [
  { to: "/admin", label: "Inicio", icon: LayoutDashboard, end: true },
  { to: "/admin/servicios", label: "Servicios", icon: Sparkles, end: false },
  { to: "/admin/boutique", label: "Boutique", icon: ShoppingBag, end: false },
  { to: "/admin/portafolio", label: "Portafolio Real", icon: Images, end: false },
  { to: "/admin/paginas", label: "Páginas", icon: FileText, end: false },
  { to: "/admin/medios", label: "Multimedia", icon: FolderOpen, end: false },
  { to: "/admin/negocio", label: "Perfil del Studio", icon: Store, end: false },
  { to: "/admin/seo", label: "SEO", icon: Search, end: false },
  { to: "/admin/ajustes", label: "Ajustes y Ayuda", icon: Settings, end: false },
] as const;

export function AdminLayout() {
  const { user, member, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overview, setOverview] = useState<DashboardOverviewData | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [toast, setToast] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const refreshOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    try {
      const data = await getDashboardOverview();
      setOverview(data);
    } catch {
      setToast({
        kind: "error",
        text: "No se pudo cargar el estado del Studio. Intenta recargar.",
      });
    } finally {
      setIsLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void refreshOverview();
  }, [refreshOverview]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handlePublish = async () => {
    if (!user || !member) return;
    setIsPublishing(true);
    try {
      const result = await publishLiveSnapshot({
        uid: user.uid,
        email: member.email,
      });
      setConfirmPublishOpen(false);
      setToast({
        kind: "success",
        text: `Cambios publicados en la web (versión v${result.version}).`,
      });
      await refreshOverview();
    } catch (err) {
      setToast({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Ocurrió un error al publicar los cambios.",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const hasUnpublished = overview?.tenant.publishing.hasUnpublishedChanges ?? false;

  const renderNavLinks = () => (
    <nav aria-label="Menú del panel administrativo" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 px-4 py-2.5 font-sans text-sm transition-colors ${
                isActive
                  ? "bg-obsidian-ink font-medium text-travertine-bright"
                  : "text-graphite hover:bg-sand/70 hover:text-obsidian-ink"
              }`
            }
          >
            <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-travertine-bright text-obsidian-ink">
      {/* Top Bar */}
      <header className="surface-mineral-light sticky top-0 z-30 border-b border-gold-accent/25 bg-travertine-bright/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-11 w-11 items-center justify-center text-obsidian-ink lg:hidden"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link to="/admin" className="flex items-center gap-3">
              <img
                src="/assets/brand/Logo-Firma.png"
                alt="Studio Leidy Sáenz"
                className="h-8 w-auto object-contain"
              />
              <span className="hidden border-l border-gold-accent/35 pl-3 font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-gold-accessible sm:inline">
                Panel del Studio
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              className={`hidden items-center gap-1.5 px-3 py-1 font-sans text-[11px] font-medium sm:inline-flex ${
                hasUnpublished
                  ? "bg-sand text-gold-accessible"
                  : "bg-travertine text-graphite"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasUnpublished ? "bg-gold-accent" : "bg-emerald-700"
                }`}
              />
              {hasUnpublished ? "Cambios pendientes" : "Sitio al día"}
            </span>

            <a
              href="/?preview=1"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center gap-1.5 border border-obsidian-ink/20 px-3.5 py-2 font-sans text-xs font-medium text-obsidian-ink transition-colors hover:border-gold-accent hover:text-gold-accessible md:inline-flex"
            >
              <span>Vista previa</span>
              <ExternalLink size={13} strokeWidth={1.6} />
            </a>

            <button
              type="button"
              onClick={() => setConfirmPublishOpen(true)}
              disabled={isPublishing}
              className="btn-atelier shadow-atelier-warm inline-flex min-h-10 items-center gap-2 border border-transparent bg-obsidian-ink px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-travertine-bright disabled:opacity-60"
            >
              <UploadCloud size={15} strokeWidth={1.6} />
              <span>{isPublishing ? "Publicando…" : "Publicar"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Desktop Sidebar */}
        <aside className="surface-mineral-light hidden w-64 shrink-0 flex-col justify-between border-r border-gold-accent/25 bg-travertine p-5 lg:flex">
          <div>
            <p className="mb-3 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Gestión de Contenido
            </p>
            {renderNavLinks()}
          </div>

          <div className="space-y-2 border-t border-gold-accent/25 pt-4">
            <div className="px-4 pb-2">
              <p className="truncate font-sans text-xs font-medium text-obsidian-ink">
                {member?.displayName ?? "Administración"}
              </p>
              <p className="truncate font-sans text-[11px] text-graphite">
                {member?.email}
              </p>
            </div>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-10 items-center gap-2.5 px-4 py-2 font-sans text-xs text-graphite transition-colors hover:text-obsidian-ink"
            >
              <ExternalLink size={15} strokeWidth={1.5} />
              <span>Ver sitio web público</span>
            </a>

            <button
              type="button"
              onClick={() => void logout()}
              className="flex min-h-10 w-full items-center gap-2.5 px-4 py-2 text-left font-sans text-xs text-graphite transition-colors hover:text-red-800"
            >
              <LogOut size={15} strokeWidth={1.5} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menú administrativo móvil"
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col justify-between overflow-y-auto bg-travertine p-5 lg:hidden"
          >
            {renderNavLinks()}

            <div className="mt-6 space-y-2 border-t border-gold-accent/25 pt-4">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2.5 px-4 font-sans text-sm text-obsidian-ink"
              >
                <ExternalLink size={16} />
                <span>Ver sitio web público</span>
              </a>
              <button
                type="button"
                onClick={() => void logout()}
                className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left font-sans text-sm text-red-800"
              >
                <LogOut size={16} />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          {toast && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between gap-4 border px-4 py-3 font-sans text-sm ${
                toast.kind === "success"
                  ? "border-gold-accent/40 bg-sand/70 text-obsidian-ink"
                  : "border-red-300 bg-red-50 text-red-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={17} className="shrink-0 text-gold-accessible" />
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Cerrar aviso"
                className="text-xs uppercase tracking-wider opacity-70 hover:opacity-100"
              >
                Cerrar
              </button>
            </div>
          )}

          <div className="mx-auto max-w-6xl">
            <Outlet
              context={
                {
                  overview,
                  isLoadingOverview,
                  refreshOverview,
                } satisfies AdminOutletContext
              }
            />
          </div>
        </main>
      </div>

      {/* Publish Confirmation Modal */}
      {confirmPublishOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-ink/55 px-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md border border-gold-accent/35 bg-travertine-bright p-6 shadow-atelier-warm sm:p-8">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Confirmar Publicación
            </p>
            <h2
              id="publish-modal-title"
              className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink"
            >
              ¿Publicar cambios en la web?
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-graphite">
              Se actualizará la versión pública de{" "}
              <strong className="font-medium text-obsidian-ink">
                studioleidysaenz.com
              </strong>{" "}
              únicamente con los servicios, productos y trabajos marcados como{" "}
              <em>Publicados</em> (con autorización de imagen verificada en el
              portafolio). Los borradores seguirán ocultos.
            </p>

            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmPublishOpen(false)}
                disabled={isPublishing}
                className="min-h-11 border border-obsidian-ink/20 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-obsidian-ink hover:border-obsidian-ink"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handlePublish()}
                disabled={isPublishing}
                className="btn-atelier min-h-11 border border-transparent bg-obsidian-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.15em] text-travertine-bright disabled:opacity-60"
              >
                {isPublishing ? "Publicando…" : "Sí, publicar ahora"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLayout;