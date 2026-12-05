import { getPublicSiteData, getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function FacialWaxPage() {
  const { studio } = getPublicSiteData();
  const { officialPriced } = getServicesByRoute("/depilacion-facial-zipaquira");

  return (
    <div className="bg-travertine-bright">
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Perfilado y Cuidado Facial
            </p>
            <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-obsidian-ink sm:text-6xl">
              Depilación Facial y Diseño con Henna
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-graphite">
              Diseño de cejas con toma de medidas, sombreado temporal en henna y depilación delicada por zonas faciales en Zipaquirá.
            </p>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="ed-depilacion"
              aspectClass="aspect-[4/5]"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-12">
        <ServicePriceList
          eyebrow="Zonas y Diseño"
          title="Carta de depilación facial y henna"
          subtitle="Puedes agendar una zona individual o combinar varios servicios en una misma cita por WhatsApp."
          priceValidityLabel={studio.priceValidityLabel}
          services={officialPriced}
        />
      </section>
    </div>
  );
}

export default FacialWaxPage;