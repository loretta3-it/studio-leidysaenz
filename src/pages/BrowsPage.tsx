import { getServicesByRoute } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { ConsultOnlyBlock } from "../components/services/ConsultOnlyBlock";
import { ServicePriceList } from "../components/services/ServicePriceList";

export function BrowsPage() {
  const { officialPriced, consultOnly } = getServicesByRoute(
    "/micropigmentacion-de-cejas-zipaquira"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      <header className="grid grid-cols-1 items-center gap-8 border-b border-gold-accent/35 pb-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
            Studio Leidy Sáenz · Zipaquirá
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian-ink">
            Micropigmentación: Cejas, Labios y Párpados
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-graphite leading-relaxed">
            Diseño armónico de cejas en efecto polvo o pelo a pelo, junto con
            Micropigmentación de Labios (Microlips), Delineado de Párpados y
            sesiones de retoque mediante valoración personalizada.
          </p>

          <nav
            aria-label="Secciones de la página"
            className="flex flex-wrap gap-2 pt-2"
          >
            <a
              href="#servicios"
              className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/70 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
            >
              Técnicas de Cejas
            </a>
            <a
              href="#retoques"
              className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/70 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
            >
              Retoques
            </a>
            {consultOnly.length > 0 && (
              <a
                href="#otras-tecnicas"
                className="inline-flex min-h-11 items-center border border-gold-accent/45 bg-sand/70 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-sand"
              >
                Labios (Microlips) y Párpados
              </a>
            )}
          </nav>
        </div>

        <div className="lg:col-span-5">
          <GovernedImage
            mediaId="ed-cejas"
            priority
            framed
            aspectClass="aspect-[4/3]"
            fallbackLabel="Micropigmentación de Cejas, Labios y Párpados"
          />
        </div>
      </header>

      <ServicePriceList
        services={officialPriced}
        mainTitle="Técnicas Oficiales de Cejas"
      />

      <ConsultOnlyBlock consultOnly={consultOnly} />
    </div>
  );
}