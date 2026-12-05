import { getPublicSiteData, getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ConsultOnlyBlock } from "../components/services/ConsultOnlyBlock";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function LashesPage() {
  const { studio } = getPublicSiteData();
  const { officialPriced, consultOnly } = getServicesByRoute(
    "/extensiones-de-pestanas-zipaquira"
  );

  return (
    <div className="bg-travertine-bright">
      {/* Encabezado Editorial con ed-pestanas-2 */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
              Diseño de Mirada en Zipaquirá
            </p>
            <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-obsidian-ink sm:text-6xl">
              Extensiones de Pestañas
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-graphite">
              Aplicación cuidadosa en sets Clásica, Efecto 2D y Efecto 3D con tarifas transparentes de retoque, además de técnicas especializadas sujetas a valoración en cabina.
            </p>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="ed-pestanas-2"
              aspectClass="aspect-[4/5]"
              priority
            />
          </div>
        </div>
      </section>

      {/* Carta Oficial de Pestañas */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
        <ServicePriceList
          eyebrow="Nuevos Sets, Retoques y Retiro"
          title="Carta de extensiones de pestañas"
          subtitle="Cada diseño se adapta a la longitud y curvatura de tu pestaña natural para conservar ligereza y confort."
          priceValidityLabel={studio.priceValidityLabel}
          services={officialPriced}
        />
      </section>

      {/* Técnicas Sujetas a Valoración */}
      <ConsultOnlyBlock
        eyebrow="Técnicas Especializadas"
        title="Volumen Ruso y Fibras Tecnológicas"
        subtitle="Estas aplicaciones se evalúan de forma personalizada según las características de tus pestañas naturales y el efecto deseado."
        services={consultOnly}
      />
    </div>
  );
}

export default LashesPage;