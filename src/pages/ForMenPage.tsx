import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { getForMenServices, getPublicSiteData } from "../config/publicData";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { ServicePriceList } from "../components/services/ServicePriceList";
import { GovernedImage } from "../components/media/GovernedImage";
import { PortfolioGallery } from "../components/media/PortfolioGallery";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";

export function ForMenPage() {
  const { studio } = getPublicSiteData();
  const forMenServices = getForMenServices();

  const capilarServices = forMenServices.filter((service) =>
    service.id.startsWith("fm-capilar-"),
  );
  const facialMenServices = forMenServices.filter(
    (service) => !service.id.startsWith("fm-capilar-"),
  );

  const heroWhatsApp = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo agendar una valoración privada para la línea For Men en Zipaquirá.",
  );

  return (
    <div className="surface-mineral-dark lighting-for-men bg-for-men-surface text-travertine">
      {/* Navegación discreta de retorno */}
      <div className="mx-auto max-w-7xl px-6 pt-8 xl:px-8">
        <Link
          to="/"
          className="link-editorial-gold inline-flex items-center gap-2 pb-0.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine/75 transition-colors hover:text-gold-accent"
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          <span>Volver al Studio principal</span>
        </Link>
      </div>

      {/* Hero Editorial For Men */}
      <section className="mx-auto max-w-7xl px-6 pt-8 pb-16 sm:pb-20 xl:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accent">
              FOR MEN · {studio.brandName}
            </p>
            <h1 className="type-display-polish mt-3 font-display text-4xl font-light tracking-wide text-travertine sm:text-5xl">
              Micropigmentación Capilar, Barba y Cejas para Hombre en Zipaquirá
            </h1>
            <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-travertine/80">
              Atención privada y diseño masculino sobrio. Trabajamos densidad
              visual y líneas frontales naturales mediante sesiones individuales
              transparentes, sin paquetes cerrados.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={heroWhatsApp.href}
                target={heroWhatsApp.target}
                rel={heroWhatsApp.rel}
                className="btn-atelier shadow-atelier-warm inline-flex min-h-12 items-center gap-2.5 border border-transparent bg-travertine-bright px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-for-men-surface transition-colors hover:bg-gold-accent hover:text-obsidian-ink"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Solicitar valoración privada</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <GovernedImage
              mediaId="ed-formen-split"
              aspectClass="aspect-[4/5]"
              tone="dark"
              priority
            />
          </div>
        </div>
      </section>

      {/* Sección Tarifaria 1: Micropigmentación Capilar */}
      <section className="border-t border-gold-accent/25 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-6 xl:px-8">
          <div className="mb-10">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accent">
              Micropigmentación Capilar por Sesión
            </p>
            <h2 className="mt-2 font-display text-3xl font-light tracking-wide text-travertine">
              Micropigmentación Capilar
            </h2>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-travertine/75">
              Cada fase se agenda de forma independiente según la progresión de
              densidad y ajuste tonal requeridos en tu valoración.
            </p>
          </div>

          <ServicePriceList services={capilarServices} tone="dark" />
        </div>
      </section>

      {/* Sección Tarifaria 2: Cejas, Barba y Mantenimiento */}
      <section className="border-t border-gold-accent/25 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-6 xl:px-8">
          <div className="mb-10">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accent">
              Arquitectura Facial Masculina
            </p>
            <h2 className="mt-2 font-display text-3xl font-light tracking-wide text-travertine">
              Cejas, Barba y Sesiones de Control
            </h2>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-travertine/75">
              Definición discreta adaptada a la dirección natural del vello
              masculino. {studio.priceValidityLabel}.
            </p>
          </div>

          <ServicePriceList services={facialMenServices} tone="dark" />
        </div>
      </section>

      {/* Portafolio CMS Loretta (retorna null si no hay ítems publicados) */}
      <PortfolioGallery categoryKey="for_men" tone="dark" />
    </div>
  );
}

export default ForMenPage;