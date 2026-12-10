import { getPublicSiteData, getServicesByRoute } from "../config/publicData";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { ServicePriceList } from "../components/services/ServicePriceList";
import { GovernedImage } from "../components/media/GovernedImage";
import { PortfolioGallery } from "../components/media/PortfolioGallery";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";

export function FacialWaxPage() {
  const { studio } = getPublicSiteData();
  const { officialPriced } = getServicesByRoute("/depilacion-facial-zipaquira");

  const heroWhatsApp = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo agendar una cita de Diseño y Depilación Facial en Zipaquirá.",
  );

  return (
    <div className="bg-travertine text-obsidian-ink">
      {/* Hero Editorial */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-20 xl:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Armonía &amp; Cuidado Facial · Zipaquirá
            </p>
            <h1 className="mt-3 font-display text-4xl font-light tracking-wide text-obsidian-ink sm:text-5xl">
              Diseño de Cejas y Depilación Facial en Zipaquirá
            </h1>
            <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-graphite">
              Perfilado de cejas con toma de medidas, sombreado temporal en
              henna y depilación localizada delicada para mantener tu rostro
              limpio y armónico.
            </p>

            <div className="mt-8">
              <a
                href={heroWhatsApp.href}
                target={heroWhatsApp.target}
                rel={heroWhatsApp.rel}
                className="inline-flex min-h-12 items-center gap-2.5 bg-obsidian-ink px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine transition-colors hover:bg-for-men-surface"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                <span>Agendar cita</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <GovernedImage
              mediaId="ed-depilacion"
              aspectClass="aspect-[4/5]"
              priority
            />
          </div>
        </div>
      </section>

      {/* Lista Tarifaria Oficial */}
      <section className="border-t border-gold-accent/25 bg-travertine-bright py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-6 xl:px-8">
          <div className="mb-10">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
              Tarifario de Referencia
            </p>
            <h2 className="mt-2 font-display text-3xl font-light tracking-wide text-obsidian-ink">
              Zonas Faciales y Diseño con Henna
            </h2>
            <p className="mt-2 font-sans text-sm text-graphite">
              {studio.priceValidityLabel}.
            </p>
          </div>

          <ServicePriceList services={officialPriced} />
        </div>
      </section>

      {/* Portafolio CMS Loretta */}
      <PortfolioGallery categoryKey="facial_wax" />
    </div>
  );
}

export default FacialWaxPage;