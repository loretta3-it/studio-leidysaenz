import { getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function FacialWaxPage() {
  const { officialPriced } = getServicesByRoute("/depilacion-facial-zipaquira");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      <header className="grid grid-cols-1 items-center gap-8 border-b border-gold-accent/35 pb-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
            Studio Leidy Sáenz · Zipaquirá
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian-ink">
            Depilación Facial y Diseño con Henna
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-graphite leading-relaxed">
            Diseño de cejas con medidas faciales, sombreado temporal con henna y
            depilación localizada para armonizar el rostro con suavidad.
          </p>
        </div>

        <div className="lg:col-span-5">
          <GovernedImage
            mediaId="ed-depilacion"
            priority
            aspectClass="aspect-[4/3]"
            fallbackLabel="Depilación Facial y Diseño con Henna"
          />
        </div>
      </header>

      <ServicePriceList
        services={officialPriced}
        mainTitle="Tarifas de Depilación Facial y Henna"
      />
    </div>
  );
}