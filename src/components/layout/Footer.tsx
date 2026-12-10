import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import {
  getActiveSocialLinks,
  getPublicRoutes,
  getPublicSiteData,
} from "../../config/publicData";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function Footer() {
  const { studio } = getPublicSiteData();
  const routes = getPublicRoutes();
  const activeSocialLinks = getActiveSocialLinks();
  const wa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo información para agendar una cita en Zipaquirá."
  );

  return (
    <footer className="surface-mineral-light border-t border-gold-accent/30 bg-travertine text-obsidian-ink">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 lg:gap-16">
          <div className="md:col-span-5">
            <GovernedImage
              mediaId="brand-logo-firma"
              variant="inlineLogo"
              imgClassName="h-10 w-auto object-contain"
            />
            <p className="type-display-polish mt-4 font-display text-2xl font-light italic text-obsidian-ink">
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

          <div className="md:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Navegación
            </p>
            <ul className="mt-4 space-y-3 text-base">
              {routes.map((route) => (
                <li key={route.key}>
                  <Link
                    to={route.path}
                    className="link-editorial-gold inline-block pb-0.5 text-obsidian-ink transition-colors hover:text-gold-accessible"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Atención Directa y Redes
            </p>
            <div className="mt-4 space-y-3.5 text-base">
              <p>
                <a
                  href={wa.href}
                  target={wa.target}
                  rel={wa.rel}
                  className="link-editorial-gold inline-flex items-center gap-2 pb-0.5 text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="numeric-editorial">+57 313 295 3200</span>
                </a>
              </p>

              {activeSocialLinks.map((social) => (
                <p key={social.platform}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-editorial-gold inline-flex items-center gap-1 pb-0.5 text-obsidian-ink transition-colors hover:text-gold-accessible"
                  >
                    <span>
                      {social.platform === "instagram"
                        ? social.handle
                        : `${social.label} · ${social.handle}`}
                    </span>
                    <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </p>
              ))}
            </div>
          </div>
        </div>

        <hr className="divider-hairline-gold mt-14" />
        <div className="flex flex-col items-start justify-between gap-3 pt-8 text-sm text-graphite sm:flex-row sm:items-center">
          <p>© {studio.brandName} · Zipaquirá, Cundinamarca.</p>
          <p>{studio.priceValidityLabel}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;