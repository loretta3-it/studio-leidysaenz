import { getPublicSiteData, getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ConsultOnlyBlock } from "../components/services/ConsultOnlyBlock";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function BrowsPage() {
  const { studio } = getPublicSiteData();
  const { officialPriced, consultOnly } = getServicesByRoute(
    "/micropigmentacion-de-cejas-zipaquira"
  );

  return (
    <div className="bg-travertine-bright">
      {/* Encabezado Editorial con ed-cejas-2 */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Micropigmentación en Zipaquirá
            </p>
            <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-obsidian-ink sm:text-6xl">
              Micropigmentación de Cejas, Labios y Párpados
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-graphite">
              Procedimientos diseñados sobre las medidas y facciones de tu rostro, desde sombreado efecto polvo y trazos pelo a pelo en cejas hasta valoraciones personalizadas para Microlips y delineado de párpados.
            </p>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="ed-cejas-2"
              aspectClass="aspect-[4/5]"
              priority
            />
          </div>
        </div>
      </section>

      {/* Carta de Cejas y Retoques Oficiales */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
        <ServicePriceList
          eyebrow="Tarifas Oficiales"
          title="Micropigmentación de cejas y sesiones de retoque"
          subtitle="Selecciona el procedimiento o mantenimiento requerido para coordinar tu cita por WhatsApp."
          priceValidityLabel={studio.priceValidityLabel}
          services={officialPriced}
        />
      </section>

      {/* Bloque Consult-Only con ed-lips junto a Microlips y Delineado de Párpados */}
      <ConsultOnlyBlock
        eyebrow="Labios y Párpados · Valoración Previa"
        title="Microlips y Delineado de Párpados"
        subtitle="La micropigmentación de labios (Microlips) y el delineado de párpados requieren valoración previa personalizada en el Studio antes de definir plan y tarifa."
        services={consultOnly}
        mediaId="ed-lips"
      />
    </div>
  );
}

export default BrowsPage;