import { getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ConsultOnlyBlock } from "../components/services/ConsultOnlyBlock";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function LashesPage() {
  const { officialPriced, consultOnly } = getServicesByRoute(
    "/extensiones-de-pestanas-zipaquira"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      <header className="grid grid-cols-1 items-center gap-8 border-b border-gold-accent/35 pb-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
            Studio Leidy Sáenz · Zipaquirá
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian-ink">
            Extensiones de Pestañas
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-graphite leading-relaxed">
            Sets personalizados desde acabado clásico natural hasta efectos 2D,
            3D y técnicas avanzadas sujetas a valoración en cabina.
          </p>

          <nav
            aria-label="Secciones de la página"
            className="flex flex-wrap gap-2 pt-2"
          >
            <a
              href="#servicios"
              className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/60 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
            >
              Nuevos Sets y Retoques
            </a>
            <a
              href="#retoques"
              className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/60 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
            >
              Retiro en Cabina
            </a>
            {consultOnly.length > 0 && (
              <a
                href="#otras-tecnicas"
                className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/60 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
              >
                Otras técnicas
              </a>
            )}
          </nav>
        </div>

        <div className="lg:col-span-5">
          <GovernedImage
            mediaId="ed-pestanas"
            priority
            aspectClass="aspect-[4/3]"
            fallbackLabel="Extensiones de Pestañas"
          />
        </div>
      </header>

      <ServicePriceList
        services={officialPriced}
        mainTitle="Sets de Pestañas"
        maintenanceTitle="Cuidado y Retiro en Cabina"
      />

      <ConsultOnlyBlock consultOnly={consultOnly} />
    </div>
  );
}