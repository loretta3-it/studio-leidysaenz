import { Link } from "react-router";
import { getPublicRoutes, getPublicSiteData } from "../../config/publicData";
import { GovernedImage } from "../media/GovernedImage";

export function Footer() {
  const { studio } = getPublicSiteData();
  const routes = getPublicRoutes();

  const mapsQueryUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${studio.brandName}, ${studio.address}`
  )}`;

  return (
    <footer className="border-t border-gold-accent/35 bg-sand text-obsidian-ink pb-24 sm:pb-16">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Brand & Slogan */}
          <div className="space-y-3">
            <Link
              to="/"
              aria-label={`${studio.brandName} — Inicio`}
              className="inline-flex min-h-11 items-center"
            >
              <GovernedImage
                mediaId="brand-logo-firma"
                variant="inlineLogo"
                fallbackLabel={studio.brandName}
                className="h-9 w-auto max-w-[190px] object-contain"
              />
            </Link>
            <p className="font-display text-xl italic text-obsidian-ink">
              {studio.slogan}
            </p>
            <p className="text-xs text-graphite leading-relaxed">
              {studio.priceValidityLabel}
            </p>
          </div>

          {/* Column 2: Location, Hours & Social */}
          <div className="space-y-3 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-accessible">
              Ubicación y Horarios
            </h2>
            <p className="text-obsidian-ink font-medium">{studio.address}</p>
            <ul className="space-y-1 text-graphite">
              {studio.hours.map((item) => (
                <li key={item.days}>
                  <span className="font-medium text-obsidian-ink">{item.days}:</span>{" "}
                  {item.hours}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-medium text-gold-accessible underline underline-offset-4 hover:text-obsidian-ink"
              >
                Cómo llegar en Google Maps ↗
              </a>
              <a
                href={studio.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-medium text-gold-accessible underline underline-offset-4 hover:text-obsidian-ink"
              >
                Instagram {studio.instagramHandle} ↗
              </a>
            </div>
          </div>

          {/* Column 3: Closed Set of 6 Public Routes */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-accessible">
              Explorar el Studio
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-1">
              {routes.map((route) => (
                <li key={route.key}>
                  <Link
                    to={route.path}
                    className="inline-flex min-h-11 items-center text-sm text-obsidian-ink hover:text-gold-accessible underline-offset-4 hover:underline"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gold-accent/30 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-graphite">
          <p>
            © {studio.brandName} · Zipaquirá, Cundinamarca, Colombia.
          </p>
          <p>Atención mediante cita previa · WhatsApp {studio.whatsappE164}</p>
        </div>
      </div>
    </footer>
  );
}