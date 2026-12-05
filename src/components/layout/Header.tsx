import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { ChevronDown, Menu, X } from "lucide-react";
import { getPublicSiteData } from "../../config/publicData";
import type { PublicRoutePath } from "../../config/schema";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

const SERVICE_MENU_ITEMS: ReadonlyArray<{
  readonly path: PublicRoutePath;
  readonly label: string;
  readonly detail: string;
}> = [
  {
    path: "/micropigmentacion-de-cejas-zipaquira",
    label: "Micropigmentación",
    detail: "Cejas, labios y línea de párpados",
  },
  {
    path: "/extensiones-de-pestanas-zipaquira",
    label: "Extensiones de Pestañas",
    detail: "Clásica, 2D, 3D y técnicas de valoración",
  },
  {
    path: "/depilacion-facial-zipaquira",
    label: "Depilación Facial y Henna",
    detail: "Diseño con medidas y cuidado facial",
  },
];

export function Header() {
  const { studio } = getPublicSiteData();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const isServiceActive = SERVICE_MENU_ITEMS.some(
    (item) => item.path === location.pathname
  );

  const bookingWa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo orientación para agendar una cita en Zipaquirá."
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gold-accent/25 bg-travertine-bright/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
        <Link
          to="/"
          aria-label={`${studio.brandName} — Inicio`}
          className="inline-flex items-center gap-3 py-1"
        >
          <GovernedImage
            mediaId="brand-logo-firma"
            variant="inlineLogo"
            priority
            imgClassName="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Navegación Desktop */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 lg:flex"
        >
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1.5 py-1 text-base transition-colors ${
                isServiceActive
                  ? "font-medium text-gold-accessible"
                  : "text-obsidian-ink hover:text-gold-accessible"
              }`}
            >
              <span>Servicios</span>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className={`transition-transform duration-200 ${
                  servicesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {servicesOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-4 w-80 border-t border-gold-accent/40 bg-travertine-bright py-3 shadow-[0_20px_44px_-24px_rgba(22,21,20,0.28)]"
              >
                {SERVICE_MENU_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    role="menuitem"
                    className={({ isActive }) =>
                      `block px-6 py-3 transition-colors ${
                        isActive
                          ? "bg-sand/55 text-gold-accessible"
                          : "text-obsidian-ink hover:bg-sand/40 hover:text-gold-accessible"
                      }`
                    }
                  >
                    <span className="block text-base font-medium">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-graphite">
                      {item.detail}
                    </span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/for-men"
            className={({ isActive }) =>
              `py-1 text-base transition-colors ${
                isActive
                  ? "font-medium text-gold-accessible"
                  : "text-obsidian-ink hover:text-gold-accessible"
              }`
            }
          >
            For Men
          </NavLink>

          <NavLink
            to="/boutique"
            className={({ isActive }) =>
              `py-1 text-base transition-colors ${
                isActive
                  ? "font-medium text-gold-accessible"
                  : "text-obsidian-ink hover:text-gold-accessible"
              }`
            }
          >
            Boutique
          </NavLink>

          <Link
            to="/#espacio"
            className="py-1 text-base text-obsidian-ink transition-colors hover:text-gold-accessible"
          >
            Visítanos
          </Link>
        </nav>

        {/* Acción Principal + Toggle Móvil */}
        <div className="flex items-center gap-3">
          <a
            href={bookingWa.href}
            target={bookingWa.target}
            rel={bookingWa.rel}
            className="hidden items-center gap-2.5 bg-obsidian-ink px-5 py-2.5 text-sm font-medium tracking-wide text-travertine-bright transition-colors hover:bg-graphite sm:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Agendar cita</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-atelier-nav"
            aria-label={
              mobileOpen ? "Cerrar menú principal" : "Abrir menú principal"
            }
            className="inline-flex items-center justify-center p-2 text-obsidian-ink transition-colors hover:text-gold-accessible lg:hidden"
          >
            {mobileOpen ? (
              <X size={22} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú Móvil */}
      {mobileOpen && (
        <nav
          id="mobile-atelier-nav"
          aria-label="Navegación móvil"
          className="border-t border-gold-accent/25 bg-travertine-bright px-5 py-6 sm:px-8 lg:hidden"
        >
          <div className="space-y-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Especialidades
              </p>
              <ul className="mt-3 divide-y divide-gold-accent/20">
                {SERVICE_MENU_ITEMS.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `block py-3 text-base ${
                          isActive
                            ? "font-medium text-gold-accessible"
                            : "text-obsidian-ink"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="divide-y divide-gold-accent/20 border-t border-gold-accent/25">
              <NavLink
                to="/for-men"
                className={({ isActive }) =>
                  `block py-3.5 text-base ${
                    isActive
                      ? "font-medium text-gold-accessible"
                      : "text-obsidian-ink"
                  }`
                }
              >
                For Men
              </NavLink>
              <NavLink
                to="/boutique"
                className={({ isActive }) =>
                  `block py-3.5 text-base ${
                    isActive
                      ? "font-medium text-gold-accessible"
                      : "text-obsidian-ink"
                  }`
                }
              >
                Boutique
              </NavLink>
              <Link
                to="/#espacio"
                className="block py-3.5 text-base text-obsidian-ink"
              >
                Nuestro espacio en Zipaquirá
              </Link>
            </div>

            <div className="pt-1">
              <a
                href={bookingWa.href}
                target={bookingWa.target}
                rel={bookingWa.rel}
                className="inline-flex w-full items-center justify-center gap-2.5 bg-obsidian-ink px-5 py-3.5 text-base font-medium text-travertine-bright transition-colors hover:bg-graphite"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Agendar por WhatsApp</span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;