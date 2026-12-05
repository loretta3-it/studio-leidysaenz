import { getForMenServices, getPublicSiteData } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function ForMenPage() {
  const { studio } = getPublicSiteData();
  const forMenServices = getForMenServices();

  const capilarServices = forMenServices.filter((s) =>
    s.id.startsWith("fm-capilar-")
  );
  const facialMenServices = forMenServices.filter(
    (s) => !s.id.startsWith("fm-capilar-")
  );

  return (
    <div className="bg-for-men-surface text-travertine-bright">
      {/* Hero Oscuro Editorial */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-accent">
              {studio.brandName} · Línea Masculina
            </p>
            <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-travertine-bright sm:text-6xl">
              For Men
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-travertine/75">
              Micropigmentación capilar por sesiones independientes y diseño masculino de densidad en cejas y barba con acabado discreto y natural en Zipaquirá.
            </p>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="ed-formen-hero"
              aspectClass="aspect-[4/5]"
              tone="dark"
              priority
            />
          </div>
        </div>
      </section>

      {/* Micropigmentación Capilar — Sesiones Independientes */}
      <section className="border-t border-gold-accent/25 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <GovernedImage
                mediaId="ed-formen-detalle"
                aspectClass="aspect-[4/5]"
                tone="dark"
              />
            </div>

            <div className="lg:col-span-8">
              <ServicePriceList
                eyebrow="Sesiones Independientes"
                title="Micropigmentación Capilar"
                subtitle="Cada etapa se agenda de manera individual según valoración y evolución: Diseño inicial, Segunda sesión y sesiones independientes de mantenimiento."
                priceValidityLabel={studio.priceValidityLabel}
                services={capilarServices}
                tone="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Cejas, Barba y Retoques For Men */}
      <section className="border-t border-gold-accent/25 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <ServicePriceList
            eyebrow="Definición Facial Masculina"
            title="Densidad en cejas, barba y mantenimiento"
            subtitle="Procedimientos enfocados en definir estructura y densidad visual conservando trazos masculinos naturales."
            priceValidityLabel={studio.priceValidityLabel}
            services={facialMenServices}
            tone="dark"
          />
        </div>
      </section>
    </div>
  );
}

export default ForMenPage;