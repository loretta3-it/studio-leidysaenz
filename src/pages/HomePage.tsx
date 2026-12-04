import { Link } from "react-router";
import type { PublicRoutePath } from "../config/schema";
import { getPublicSiteData, getServicesByRoute } from "../config/publicData";
import { formatCop } from "../lib/formatters";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { GovernedImage } from "../components/media/GovernedImage";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";

function getStartingPriceForRoute(routePath: PublicRoutePath): number | null {
  const { officialPriced } = getServicesByRoute(routePath);
  const baseItems = officialPriced.filter(
    (s) => !s.isMaintenance && typeof s.priceCop === "number"
  );
  if (baseItems.length === 0) return null;
  return Math.min(...baseItems.map((s) => s.priceCop as number));
}

const STUDIO_PILLARS = [
  {
    number: "01",
    title: "Diseño personalizado con medidas",
    body: "Cada procedimiento parte de la fisonomía y armonía natural de tu rostro.",
  },
  {
    number: "02",
    title: "Atención directa y sin afanes",
    body: "Citas programadas para dedicarte tiempo real en valoración y detalle.",
  },
  {
    number: "03",
    title: "Un espacio pensado para ti",
    body: "Ambiente cálido y barra de café en Zipaquirá para que disfrutes tu visita.",
  },
  {
    number: "04",
    title: "Acompañamiento real",
    body: "Claridad en técnicas, tarifas de referencia y seguimiento en tus sesiones de retoque.",
  },
] as const;

export function HomePage() {
  const { studio } = getPublicSiteData();
  const heroWa = buildWhatsAppLink(
    `Hola ${studio.brandName}, deseo agendar una valoración en el Studio de Zipaquirá.`
  );
  const closingWa = buildWhatsAppLink(
    `Hola ${studio.brandName}, quisiera consultar disponibilidad de agenda esta semana.`
  );

  const femaleLines: ReadonlyArray<{
    title: string;
    route: PublicRoutePath;
    mediaId: string;
    summary: string;
    startingCop: number | null;
  }> = [
    {
      title: "Micropigmentación: Cejas, Labios y Párpados",
      route: "/micropigmentacion-de-cejas-zipaquira",
      mediaId: "ed-cejas",
      summary:
        "Cejas en efecto polvo o pelo a pelo, Micropigmentación de Labios (Microlips), Delineado de Párpados y sesiones de mantenimiento.",
      startingCop: getStartingPriceForRoute(
        "/micropigmentacion-de-cejas-zipaquira"
      ),
    },
    {
      title: "Extensiones de Pestañas",
      route: "/extensiones-de-pestanas-zipaquira",
      mediaId: "ed-pestanas",
      summary:
        "Técnica Clásica, Efecto 2D, Efecto 3D, Volumen Ruso y fibras Hawaiana / Tecnológica con valoración en cabina.",
      startingCop: getStartingPriceForRoute(
        "/extensiones-de-pestanas-zipaquira"
      ),
    },
    {
      title: "Depilación Facial y Henna",
      route: "/depilacion-facial-zipaquira",
      mediaId: "ed-depilacion",
      summary:
        "Diseño de cejas con toma de medidas, sombreado temporal con henna y depilación facial localizada.",
      startingCop: getStartingPriceForRoute("/depilacion-facial-zipaquira"),
    },
  ];

  const hoursSummary = studio.hours
    .map((h) => `${h.days}: ${h.hours}`)
    .join(" · ");

  return (
    <div>
      {/* 1. HERO EDITORIAL CON GRADIENTE CÁLIDO Y MARCO ARQUITECTÓNICO */}
      <section className="relative border-b border-gold-accent/40 bg-hero-luxe">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-8 bg-gold-accent" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-accessible">
                {studio.brandName} · Zipaquirá
              </p>
            </div>

            <h1 className="font-display text-4xl leading-[1.06] font-medium text-obsidian-ink sm:text-5xl lg:text-6xl">
              {studio.slogan}
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-graphite leading-relaxed">
              Micropigmentación de cejas, labios (Microlips) y párpados,
              extensiones de pestañas, diseño facial y línea especializada For
              Men mediante cita previa.
            </p>

            <p className="text-xs text-graphite border-l-2 border-gold-accent bg-[#FAF7F2]/75 py-1.5 pl-3 pr-2">
              {studio.address} · {hoursSummary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={heroWa.href}
                target={heroWa.target}
                rel={heroWa.rel}
                className="inline-flex min-h-11 items-center justify-center gap-2.5 bg-obsidian-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-travertine shadow-md shadow-obsidian-ink/15 hover:bg-graphite transition-all"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                <span>Agendar cita</span>
              </a>
              <a
                href="#servicios"
                className="inline-flex min-h-11 items-center justify-center border border-obsidian-ink bg-[#FAF7F2]/80 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian-ink hover:bg-sand transition-colors"
              >
                Explorar servicios
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="studio-fachada-2"
              priority
              framed
              aspectClass="aspect-[4/3] max-h-[48svh]"
              fallbackLabel="Studio Leidy Sáenz · Sede Zipaquirá"
            />
          </div>
        </div>
      </section>

      {/* 2. EXPLORADOR DE SERVICIOS FEMENINOS — PLANO LUMINOSO (#FAF7F2) */}
      <section id="servicios" className="scroll-mt-20 bg-[#FAF7F2] border-b border-gold-accent/25">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
              Portafolio Especializado
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian-ink">
              Micropigmentación, Mirada y Cuidado Facial
            </h2>
            <p className="text-sm text-graphite">{studio.priceValidityLabel}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
            {femaleLines.map((line) => (
              <article
                key={line.route}
                className="flex flex-col justify-between border border-gold-accent/35 bg-sand/45 p-5 sm:p-6 ring-1 ring-gold-accent/20 transition-all duration-200 hover:-translate-y-1 hover:bg-sand/75 hover:shadow-md"
              >
                <div className="space-y-4">
                  <GovernedImage
                    mediaId={line.mediaId}
                    aspectClass="aspect-[4/3]"
                    fallbackLabel={line.title}
                  />

                  <div className="space-y-2.5 pt-1">
                    {line.startingCop !== null && (
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-accessible tabular-nums">
                        Desde {formatCop(line.startingCop)}
                      </p>
                    )}
                    <h3 className="font-display text-2xl font-medium text-obsidian-ink">
                      {line.title}
                    </h3>
                    <p className="text-sm text-graphite leading-relaxed">
                      {line.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-gold-accent/25 pt-4">
                  <Link
                    to={line.route}
                    className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.14em] text-obsidian-ink underline underline-offset-4 hover:text-gold-accessible"
                  >
                    Ver técnicas y tarifas →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ¿POR QUÉ ELEGIR STUDIO LEIDY SÁENZ? — PLANO ARENA CHAMPAGNE (#EFE7DA) */}
      <section className="border-b border-gold-accent/35 bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="studio-leidy-retrato"
                framed
                aspectClass="aspect-[3/4]"
                fallbackLabel="Leidy Sáenz · Especialista"
              />
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
                  Esencia y Cuidado en Detalle
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian-ink">
                  ¿Por qué elegir Studio Leidy Sáenz?
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {STUDIO_PILLARS.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="border border-gold-accent/35 bg-[#FAF7F2] p-5 ring-1 ring-gold-accent/15 shadow-sm"
                  >
                    <span className="font-display text-lg font-semibold text-gold-accessible">
                      {pillar.number}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-medium text-obsidian-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-graphite leading-relaxed">
                      {pillar.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PUERTA EDITORIAL FOR MEN — BANDA OBSIDIANA (#141413) */}
      <section className="bg-for-men-surface text-[#F2EFEA] border-b border-gold-accent/35">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-accent">
                Studio Leidy Sáenz · For Men
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F2EFEA]">
                Micropigmentación Capilar, Densidad de Barba y Cejas Men
              </h2>
              <p className="max-w-2xl text-sm sm:text-base text-[#F2EFEA]/80 leading-relaxed">
                Atención discreta por sesiones independientes para definir línea
                frontal capilar, proyectar mayor densidad visual en barba o
                estructurar cejas masculinas con naturalidad.
              </p>

              <div className="pt-1">
                <Link
                  to="/for-men"
                  className="inline-flex min-h-11 items-center justify-center border border-gold-accent/75 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F2EFEA] hover:bg-[#F2EFEA] hover:text-for-men-surface transition-colors"
                >
                  Explorar línea For Men →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="ed-formen-hero"
                aspectClass="aspect-[4/3]"
                tone="dark"
                fallbackLabel="For Men · Studio Leidy Sáenz"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. SEDE EN ZIPAQUIRÁ + BOUTIQUE + CIERRE DE AGENDA */}
      <section className="bg-[#FAF7F2] bg-architectural-grid">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 border border-gold-accent/35 bg-[#FAF7F2]/95 p-6 sm:p-10 ring-1 ring-gold-accent/20 shadow-md lg:grid-cols-12">
            <div className="lg:col-span-6">
              <GovernedImage
                mediaId="studio-fachada-1"
                framed
                aspectClass="aspect-[4/3]"
                fallbackLabel="Fachada Studio Leidy Sáenz"
              />
            </div>

            <div className="space-y-4 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-accessible">
                Visítanos en Zipaquirá
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian-ink">
                Agenda tu valoración o conoce nuestra Boutique
              </h2>
              <p className="text-sm sm:text-base text-graphite leading-relaxed">
                Te esperamos en {studio.address} ({hoursSummary}). Escríbenos
                para orientarte según la técnica que buscas o explorar nuestra
                vitrina de cuidado en casa.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={closingWa.href}
                  target={closingWa.target}
                  rel={closingWa.rel}
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-obsidian-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-travertine hover:bg-graphite transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                  <span>Agendar valoración</span>
                </a>

                <Link
                  to="/boutique"
                  className="inline-flex min-h-11 items-center justify-center border border-obsidian-ink/45 bg-sand/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian-ink hover:bg-sand transition-colors"
                >
                  Explorar Vitrina Boutique →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}