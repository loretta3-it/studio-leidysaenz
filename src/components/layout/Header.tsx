import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { getPublicSiteData } from "../../config/publicData";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

const FEMALE_SERVICE_LINKS = [
  {
    path: "/micropigmentacion-de-cejas-zipaquira",
    label: "Micropigmentación (Cejas, Labios y Párpados)",
  },
  {
    path: "/extensiones-de-pestanas-zipaquira",
    label: "Extensiones de Pestañas",
  },
  {
    path: "/depilacion-facial-zipaquira",
    label: "Depilación Facial y Henna",
  },
] as const;

export function Header() {
  const { studio } = getPublicSiteData();
  const location = useLocation();
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const wasMobileOpenRef = useRef(false);

  const headerWa = buildWhatsAppLink(
    `Hola ${studio.brandName}, deseo recibir orientación para agendar una cita en Zipaquirá.`
  );

  useEffect(() => {
    setDesktopMenuOpen(false);
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (wasMobileOpenRef.current && !mobileDrawerOpen) {
      mobileTriggerRef.current?.focus();
    }
    wasMobileOpenRef.current = mobileDrawerOpen;
  }, [mobileDrawerOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDesktopMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    }

    function handlePointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        desktopMenuOpen &&
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(target)
      ) {
        setDesktopMenuOpen(false);
      }
      if (
        mobileDrawerOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(target) &&
        mobileTriggerRef.current &&
        !mobileTriggerRef.current.contains(target)
      ) {
        setMobileDrawerOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [desktopMenuOpen, mobileDrawerOpen]);

  const isServiceRouteActive = FEMALE_SERVICE_LINKS.some(
    (item) => item.path === location.pathname
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gold-accent/35 bg-[#FAF7F2]/95 backdrop-blur-md shadow-[0_1px_12px_rgba(22,21,20,0.04)]">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          aria-label={`${studio.brandName} — Ir al inicio`}
          className="inline-flex min-h-12 items-center py-1 text-obsidian-ink"
        >
          <GovernedImage
            mediaId="brand-logo-firma"
            variant="inlineLogo"
            priority
            fallbackLabel={studio.brandName}
            className="h-11 sm:h-12 w-auto max-w-[220px] object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-6"
        >
          <div ref={desktopDropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={desktopMenuOpen}
              aria-haspopup="true"
              onClick={() => setDesktopMenuOpen((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium transition-colors ${
                isServiceRouteActive
                  ? "text-gold-accessible underline underline-offset-8"
                  : "text-obsidian-ink hover:text-gold-accessible"
              }`}
            >
              <span>Servicios</span>
              <span aria-hidden="true" className="text-xs">
                {desktopMenuOpen ? "▴" : "▾"}
              </span>
            </button>

            {desktopMenuOpen && (
              <div
                role="menu"
                aria-label="Líneas de servicio"
                className="absolute left-0 mt-1.5 w-80 border border-gold-accent/40 bg-[#FAF7F2] p-2 shadow-xl"
              >
                {FEMALE_SERVICE_LINKS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    role="menuitem"
                    className={({ isActive }) =>
                      `flex min-h-11 items-center px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-sand font-medium text-obsidian-ink"
                          : "text-obsidian-ink hover:bg-sand/70"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/boutique"
            className={({ isActive }) =>
              `inline-flex min-h-11 items-center px-2 text-sm font-medium transition-colors ${
                isActive
                  ? "text-gold-accessible underline underline-offset-8"
                  : "text-obsidian-ink hover:text-gold-accessible"
              }`
            }
          >
            Boutique
          </NavLink>

          <NavLink
            to="/for-men"
            className={({ isActive }) =>
              `inline-flex min-h-11 items-center border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                isActive
                  ? "border-for-men-surface bg-for-men-surface text-[#F2EFEA]"
                  : "border-obsidian-ink/40 text-obsidian-ink hover:bg-for-men-surface hover:text-[#F2EFEA]"
              }`
            }
          >
            For Men
          </NavLink>

          <a
            href={headerWa.href}
            target={headerWa.target}
            rel={headerWa.rel}
            aria-label="Agendar cita por WhatsApp"
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-obsidian-ink px-4 text-xs font-semibold uppercase tracking-[0.12em] text-travertine shadow-sm hover:bg-graphite transition-colors"
          >
            <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
            <span>Agendar</span>
          </a>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <NavLink
            to="/for-men"
            className={({ isActive }) =>
              `inline-flex min-h-11 items-center border px-3 text-xs font-semibold uppercase tracking-[0.12em] ${
                isActive
                  ? "border-for-men-surface bg-for-men-surface text-[#F2EFEA]"
                  : "border-obsidian-ink/35 text-obsidian-ink"
              }`
            }
          >
            For Men
          </NavLink>

          <button
            ref={mobileTriggerRef}
            type="button"
            aria-label={mobileDrawerOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileDrawerOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileDrawerOpen((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-gold-accent/40 bg-sand/60 text-obsidian-ink"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {mobileDrawerOpen ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-x-0 top-[4.5rem] bottom-0 z-50 bg-obsidian-ink/35 lg:hidden">
          <div
            id="mobile-navigation-drawer"
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación móvil"
            className="border-b border-gold-accent/40 bg-[#FAF7F2] px-4 py-5 shadow-xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
          >
            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-accessible">
              Servicios Especializados
            </p>
            <div className="mt-2 flex flex-col divide-y divide-gold-accent/25">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex min-h-11 items-center px-2 text-sm font-medium ${
                    isActive ? "text-gold-accessible font-semibold" : "text-obsidian-ink"
                  }`
                }
              >
                Inicio
              </NavLink>
              {FEMALE_SERVICE_LINKS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center px-2 text-sm font-medium ${
                      isActive
                        ? "text-gold-accessible font-semibold"
                        : "text-obsidian-ink"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/for-men"
                className={({ isActive }) =>
                  `flex min-h-11 items-center px-2 text-sm font-medium ${
                    isActive ? "text-gold-accessible font-semibold" : "text-obsidian-ink"
                  }`
                }
              >
                For Men · Línea Masculina
              </NavLink>
              <NavLink
                to="/boutique"
                className={({ isActive }) =>
                  `flex min-h-11 items-center px-2 text-sm font-medium ${
                    isActive ? "text-gold-accessible font-semibold" : "text-obsidian-ink"
                  }`
                }
              >
                Boutique · Cuidado en Casa
              </NavLink>
            </div>

            <div className="mt-5 border-t border-gold-accent/30 pt-4 text-xs text-graphite space-y-1">
              <p className="font-medium text-obsidian-ink">{studio.address}</p>
              {studio.hours.map((h) => (
                <p key={h.days}>
                  {h.days}: {h.hours}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}