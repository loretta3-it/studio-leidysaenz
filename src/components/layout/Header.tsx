import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { getPublicSiteData } from "../../config/publicData";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";

interface NavItem {
  label: string;
  to: string;
}

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: "Micropigmentación", to: "/micropigmentacion-de-cejas-zipaquira" },
  { label: "Pestañas", to: "/extensiones-de-pestanas-zipaquira" },
  { label: "Depilación Facial", to: "/depilacion-facial-zipaquira" },
  { label: "Boutique", to: "/boutique" },
];

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

function getHeaderWhatsAppMessage(pathname: string): string {
  switch (pathname) {
    case "/micropigmentacion-de-cejas-zipaquira":
      return "Hola Studio Leidy Sáenz, deseo agendar una valoración para Micropigmentación de Cejas en Zipaquirá.";
    case "/extensiones-de-pestanas-zipaquira":
      return "Hola Studio Leidy Sáenz, deseo agendar una cita para Extensiones de Pestañas en Zipaquirá.";
    case "/depilacion-facial-zipaquira":
      return "Hola Studio Leidy Sáenz, deseo agendar una cita para Depilación Facial en Zipaquirá.";
    case "/for-men":
      return "Hola Studio Leidy Sáenz, deseo información y agenda para la línea especializada For Men en Zipaquirá.";
    case "/boutique":
      return "Hola Studio Leidy Sáenz, deseo consultar disponibilidad de productos en la Boutique.";
    default:
      return "Hola Studio Leidy Sáenz, deseo recibir orientación y agendar una cita en Zipaquirá.";
  }
}

export function Header() {
  const location = useLocation();
  const [isCompact, setIsCompact] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  void getPublicSiteData();

  useEffect(() => {
    const syncScroll = () => {
      setIsCompact(window.scrollY > 80);
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
    };
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileOpen]);

  const whatsappLink = buildWhatsAppLink(
    getHeaderWhatsAppMessage(location.pathname),
  );

  return (
    <>
      <div className="h-16 lg:h-[132px]" aria-hidden="true" />

      <header className="fixed inset-x-0 top-0 z-50 font-sans">
        {/* Mobile & Tablet Bar (< 1024px) */}
        <div className="flex h-16 items-center justify-between border-b border-gold-accent/25 bg-travertine-bright/95 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-expanded={isMobileOpen}
            aria-controls="studio-mobile-drawer"
            aria-label={isMobileOpen ? "Cerrar menú" : "Abrir menú"}
            className="inline-flex h-11 w-11 items-center justify-center text-obsidian-ink transition-colors hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-accent"
          >
            {isMobileOpen ? (
              <X size={22} strokeWidth={1.6} />
            ) : (
              <Menu size={22} strokeWidth={1.6} />
            )}
          </button>

          <Link
            to="/"
            aria-label="Studio Leidy Sáenz — Inicio"
            className="inline-flex items-center justify-center"
          >
            <GovernedImage
              mediaId="brand-logo-firma"
              variant="inlineLogo"
              priority
              imgClassName="h-9 w-auto object-contain"
            />
          </Link>

          <a
            href={whatsappLink.href}
            target={whatsappLink.target}
            rel={whatsappLink.rel}
            aria-label="Agendar cita por WhatsApp"
            className="inline-flex h-11 w-11 items-center justify-center text-obsidian-ink transition-colors hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-accent"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
        </div>

        {/* Desktop Header (>= 1024px) */}
        <div className="hidden lg:block">
          {!isCompact ? (
            <div className="transition-all duration-200">
              {/* Row 1: Exclusively centered signature logo */}
              <div className="surface-mineral-light flex h-[84px] items-center justify-center border-b border-gold-accent/25 bg-travertine-bright px-6">
                <Link
                  to="/"
                  aria-label="Studio Leidy Sáenz — Inicio"
                  className="inline-flex items-center justify-center"
                >
                  <GovernedImage
                    mediaId="brand-logo-firma"
                    variant="inlineLogo"
                    priority
                    imgClassName="h-11 sm:h-12 w-auto object-contain"
                  />
                </Link>
              </div>

              {/* Row 2: Direct navigation + FOR MEN pill + right sober CTA */}
              <div className="h-12 border-b border-gold-accent/25 bg-travertine-bright/95 backdrop-blur-md">
                <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 xl:px-8">
                  <nav
                    aria-label="Navegación principal"
                    className="flex items-center gap-5 xl:gap-7"
                  >
                    {PRIMARY_NAV_ITEMS.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          [
                            "link-editorial-gold whitespace-nowrap py-1 text-[11px] font-medium uppercase tracking-[0.15em] transition-colors duration-200",
                            isActive
                              ? "text-obsidian-ink underline decoration-gold-accent decoration-1 underline-offset-8"
                              : "text-graphite hover:text-obsidian-ink",
                          ].join(" ")
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}

                    <span
                      className="h-4 w-px bg-gold-accent/40"
                      aria-hidden="true"
                    />

                    <NavLink
                      to="/for-men"
                      className={({ isActive }) =>
                        [
                          "btn-atelier whitespace-nowrap border border-gold-accent/45 bg-for-men-surface px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 hover:text-gold-accent",
                          isActive
                            ? "border-gold-accent text-gold-accent"
                            : "text-travertine",
                        ].join(" ")
                      }
                    >
                      FOR MEN
                    </NavLink>
                  </nav>

                  <a
                    href={whatsappLink.href}
                    target={whatsappLink.target}
                    rel={whatsappLink.rel}
                    className="btn-atelier inline-flex items-center gap-2 whitespace-nowrap border border-obsidian-ink/20 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-obsidian-ink transition-colors duration-200 hover:border-gold-accent hover:text-gold-accessible"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    <span>Agendar cita</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            /* Compact Single Fixed Bar when scrollY > 80 */
            <div className="surface-mineral-light h-[68px] border-b border-gold-accent/25 bg-travertine-bright/95 backdrop-blur-md transition-all duration-200">
              <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-6 xl:px-8">
                <Link
                  to="/"
                  aria-label="Studio Leidy Sáenz — Inicio"
                  className="inline-flex shrink-0 items-center"
                >
                  <GovernedImage
                    mediaId="brand-logo-firma"
                    variant="inlineLogo"
                    priority
                    imgClassName="h-8 w-auto object-contain"
                  />
                </Link>

                <nav
                  aria-label="Navegación principal"
                  className="flex items-center gap-4 xl:gap-6"
                >
                  {PRIMARY_NAV_ITEMS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        [
                          "link-editorial-gold whitespace-nowrap py-1 text-[11px] font-medium uppercase tracking-[0.15em] transition-colors duration-200",
                          isActive
                            ? "text-obsidian-ink underline decoration-gold-accent decoration-1 underline-offset-8"
                            : "text-graphite hover:text-obsidian-ink",
                        ].join(" ")
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}

                  <span
                    className="h-4 w-px bg-gold-accent/40"
                    aria-hidden="true"
                  />

                  <NavLink
                    to="/for-men"
                    className={({ isActive }) =>
                      [
                        "btn-atelier whitespace-nowrap border border-gold-accent/45 bg-for-men-surface px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 hover:text-gold-accent",
                        isActive
                          ? "border-gold-accent text-gold-accent"
                          : "text-travertine",
                      ].join(" ")
                    }
                  >
                    FOR MEN
                  </NavLink>
                </nav>

                <a
                  href={whatsappLink.href}
                  target={whatsappLink.target}
                  rel={whatsappLink.rel}
                  className="btn-atelier inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-obsidian-ink/20 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-obsidian-ink transition-colors duration-200 hover:border-gold-accent hover:text-gold-accessible"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>Agendar cita</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Fullscreen Mobile & Tablet Drawer (< 1024px) */}
      {isMobileOpen && (
        <div
          id="studio-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className="fixed inset-x-0 top-16 bottom-0 z-50 flex flex-col justify-between overflow-y-auto bg-travertine-bright font-sans lg:hidden"
        >
          <div className="px-6 pt-4 pb-6">
            <nav aria-label="Navegación móvil" className="flex flex-col">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  [
                    "flex min-h-12 items-center border-b border-gold-accent/20 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                    isActive ? "text-obsidian-ink" : "text-graphite",
                  ].join(" ")
                }
              >
                Inicio
              </NavLink>

              {PRIMARY_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      "flex min-h-12 items-center border-b border-gold-accent/20 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                      isActive ? "text-obsidian-ink" : "text-graphite",
                    ].join(" ")
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6">
              <NavLink
                to="/for-men"
                className="block border border-gold-accent/45 bg-for-men-surface p-5 text-travertine transition-colors hover:border-gold-accent"
              >
                <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-gold-accent">
                  FOR MEN
                </span>
                <span className="mt-1.5 block font-display text-lg tracking-wide text-travertine">
                  For Men · Línea Especializada Masculina
                </span>
                <span className="mt-1 block text-xs text-travertine/75">
                  Arquitectura facial, diseño de cejas y cuidado especializado para
                  hombre.
                </span>
              </NavLink>
            </div>
          </div>

          <div className="shrink-0 border-t border-gold-accent/25 bg-travertine p-5">
            <a
              href={whatsappLink.href}
              target={whatsappLink.target}
              rel={whatsappLink.rel}
              className="flex min-h-12 w-full items-center justify-center gap-2.5 bg-obsidian-ink px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-travertine transition-colors hover:bg-for-men-surface"
            >
              <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
              <span>Agendar cita por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;