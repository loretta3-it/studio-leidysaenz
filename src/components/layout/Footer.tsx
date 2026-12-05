import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { getPublicRoutes, getPublicSiteData } from "../../config/publicData";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function Footer() {
  const { studio } = getPublicSiteData();
  const routes = getPublicRoutes();
  const wa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo información para agendar una cita en Zipaquirá."
  );

  return (
    <footer className="border-t border-gold-accent/30 bg-travertine text-obsidian-ink">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 lg:gap-16">
          {/* Identidad */}
          <div className="md:col-span-5">
            <GovernedImage
              mediaId="brand-logo-firma"
              variant="inlineLogo"
              imgClassName="h-10 w-auto object-contain"
            />
            <p className="mt-4 font-display text-2xl font-light italic text-obsidian-ink">
              {studio.slogan}
            </p>
            <p className="mt-3 max-w-sm text-base leading-relaxed text-graphite">
              {studio.address}
            </p>
            <div className="mt-4 space-y-1 text-sm text-graphite">
              {studio.hours.map((slot) => (
                <p key={slot.days}>
                  <span className="font-medium text-obsidian-ink">
                    {slot.days}:
                  </span>{" "}
                  {slot.hours}
                </p>
              ))}
            </div>
          </div>

          {/* Navegación Oficial */}
          <div className="md:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Navegación
            </p>
            <ul className="mt-4 space-y-3 text-base">
              {routes.map((route) => (
                <li key={route.key}>
                  <Link
                    to={route.path}
                    className="text-obsidian-ink transition-colors hover:text-gold-accessible"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Canales Directos */}
          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Atención Directa
            </p>
            <div className="mt-4 space-y-3.5 text-base">
              <p>
                <a
                  href={wa.href}
                  target={wa.target}
                  rel={wa.rel}
                  className="inline-flex items-center gap-2 text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="tabular-nums">+57 313 295 3200</span>
                </a>
              </p>
              <p>
                <a
                  href={studio.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <span>{studio.instagramHandle}</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-gold-accent/25 pt-8 text-sm text-graphite sm:flex-row sm:items-center">
          <p>© {studio.brandName} · Zipaquirá, Cundinamarca.</p>
          <p>{studio.priceValidityLabel}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;