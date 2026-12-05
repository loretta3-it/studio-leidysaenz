import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import {
  getPublicSiteData,
  getServicesByRoute,
} from "../config/publicData";
import type { PublicRoutePath, ServiceItem } from "../config/schema";
import { formatCop } from "../lib/formatters";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { GovernedImage } from "../components/media/GovernedImage";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";

function getStartingPrice(items: readonly ServiceItem[]): number | null {
  const prices = items
    .map((item) => item.priceCop)
    .filter((p): p is number => typeof p === "number" && p > 0);
  if (prices.length === 0) return null;
  return Math.min(...prices);
}

const VERIFIED_PILLARS = [
  {
    numeral: "01",
    title: "Diseño personalizado con medidas",
    description:
      "Cada procedimiento parte de las proporciones reales de tu rostro para lograr trazos equilibrados y un acabado fiel a tu expresión.",
  },
  {
    numeral: "02",
    title: "Atención directa y sin afanes",
    description:
      "Trabajamos con agenda programada para dedicar el tiempo que cada detalle requiere, en una sesión tranquila y enfocada en ti.",
  },
  {
    numeral: "03",
    title: "Un espacio pensado para ti",
    description:
      "Disfruta un ambiente cálido y acogedor con barra de café en Zipaquirá, concebido para que tu cita sea una pausa de bienestar.",
  },
  {
    numeral: "04",
    title: "Acompañamiento real",
    description:
      "Recibes orientación clara en tu valoración previa y seguimiento cercano para tus cuidados posteriores y sesiones de retoque.",
  },
] as const;

export function HomePage() {
  const { studio } = getPublicSiteData();

  const browsRoute = getServicesByRoute("/micropigmentacion-de-cejas-zipaquira");
  const lashesRoute = getServicesByRoute("/extensiones-de-pestanas-zipaquira");
  const waxRoute = getServicesByRoute("/depilacion-facial-zipaquira");

  const serviceTriptych: ReadonlyArray<{
    readonly numeral: string;
    readonly title: string;
    readonly path: PublicRoutePath;
    readonly mediaId: string;
    readonly fromCop: number | null;
    readonly summary: string;
  }> = [
    {
      numeral: "01",
      title: "Micropigmentación",
      path: "/micropigmentacion-de-cejas-zipaquira",
      mediaId: "ed-cejas",
      fromCop: getStartingPrice(
        browsRoute.officialPriced.filter((s) => !s.isMaintenance)
      ),
      summary:
        "Técnicas sombreado efecto polvo y pelo a pelo para cejas, además de valoración personalizada en Microlips y línea de párpados.",
    },
    {
      numeral: "02",
      title: "Extensiones de Pestañas",
      path: "/extensiones-de-pestanas-zipaquira",
      mediaId: "ed-pestanas",
      fromCop: getStartingPrice(
        lashesRoute.officialPriced.filter((s) => !s.isMaintenance)
      ),
      summary:
        "Sets pelo a pelo Clásica, Efecto 2D, Efecto 3D y técnicas avanzadas por valoración para realzar tu mirada con ligereza.",
    },
    {
      numeral: "03",
      title: "Depilación Facial y Henna",
      path: "/depilacion-facial-zipaquira",
      mediaId: "ed-depilacion",
      fromCop: getStartingPrice(waxRoute.officialPriced),
      summary:
        "Depilación de cejas con medidas, diseño con sombreado temporal en henna y perfilado suave de frente, bozo y patillas.",
    },
  ];

  const heroWa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo orientación para agendar una cita en Zipaquirá."
  );
  const forMenWa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo solicitar una valoración privada para la línea For Men."
  );
  const visitWa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo agendar una cita en el Studio (Calle 3 #15-69, Zipaquirá)."
  );

  return (
    <div>
      {/* SECCIÓN 1 — HERO EDITORIAL */}
      <section className="bg-travertine-bright pb-20 pt-10 sm:pb-24 sm:pt-14 lg:pb-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-accessible">
                {studio.brandName} · Zipaquirá
              </p>

              <h1 className="mt-5 font-display text-[clamp(2.75rem,6.5vw,5.75rem)] font-light leading-[1.02] tracking-[-0.015em] text-obsidian-ink">
                Belleza que resalta tu{" "}
                <em className="font-light italic">esencia</em>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-graphite">
                Especialistas en micropigmentación, extensiones de pestañas, diseño de cejas con medidas y línea masculina For Men en un espacio sereno y dedicado.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href={heroWa.href}
                  target={heroWa.target}
                  rel={heroWa.rel}
                  className="inline-flex items-center gap-2.5 bg-obsidian-ink px-7 py-4 text-sm font-medium tracking-wide text-travertine-bright transition-colors hover:bg-graphite"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Agendar cita</span>
                </a>

                <a
                  href="#servicios"
                  className="group inline-flex items-center gap-2 py-2 text-base text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <span>Explorar servicios</span>
                  <ArrowRight
                    size={17}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="ed-depilacion-2"
                aspectClass="aspect-[4/5]"
                shape="arch"
                priority
                hideCaption
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2 — TRÍPTICO EDITORIAL DE SERVICIOS (#servicios) */}
      <section
        id="servicios"
        aria-labelledby="home-servicios-heading"
        className="border-t border-gold-accent/25 bg-travertine py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Carta del Studio
              </p>
              <h2
                id="home-servicios-heading"
                className="mt-3 font-display text-4xl font-light text-obsidian-ink sm:text-5xl"
              >
                Especialidades de mirada y rostro
              </h2>
            </div>
            <p className="max-w-md text-base leading-relaxed text-graphite">
              Procedimientos trabajados sobre proporciones individuales para lograr resultados sutiles y armónicos.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-3 lg:gap-x-12">
            {serviceTriptych.map((card, index) => (
              <article
                key={card.path}
                className={`group flex flex-col ${index === 1 ? "md:mt-12" : ""}`}
              >
                <Link to={card.path} className="block">
                  <GovernedImage
                    mediaId={card.mediaId}
                    aspectClass="aspect-[4/5]"
                    hideCaption
                    zoomOnHover
                  />
                </Link>

                <div className="mt-6 flex flex-1 flex-col">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-base italic text-gold-accessible">
                      {card.numeral}
                    </span>
                    {typeof card.fromCop === "number" && (
                      <span className="text-xs uppercase tracking-[0.16em] text-graphite tabular-nums">
                        Desde {formatCop(card.fromCop)}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-normal text-obsidian-ink sm:text-3xl">
                    <Link
                      to={card.path}
                      className="transition-colors hover:text-gold-accessible"
                    >
                      {card.title}
                    </Link>
                  </h3>

                  <p className="mt-3 flex-1 text-base leading-relaxed text-graphite">
                    {card.summary}
                  </p>

                  <div className="mt-5 pt-1">
                    <Link
                      to={card.path}
                      className="inline-flex items-center gap-2 text-sm font-medium tracking-wide text-obsidian-ink transition-colors hover:text-gold-accessible"
                    >
                      <span>Ver procedimientos y tarifas</span>
                      <ArrowRight
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-14 border-t border-gold-accent/25 pt-5 text-xs leading-relaxed text-graphite">
            Imágenes editoriales de referencia. No corresponden a resultados clínicos del Studio.
          </p>
        </div>
      </section>

      {/* SECCIÓN 3 — ¿POR QUÉ ELEGIR STUDIO LEIDY SÁENZ? (Plano Arena #EFE7DA) */}
      <section
        aria-labelledby="home-pilares-heading"
        className="bg-sand py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="studio-leidy-retrato"
                aspectClass="aspect-[3/4]"
                objectPosition="object-[50%_20%]"
              />
              <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                Leidy Sáenz · Zipaquirá
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Nuestra Esencia
              </p>
              <h2
                id="home-pilares-heading"
                className="mt-3 font-display text-4xl font-light text-obsidian-ink sm:text-5xl"
              >
                ¿Por qué elegir Studio Leidy Sáenz?
              </h2>

              <div className="mt-10 divide-y divide-gold-accent/30 border-y border-gold-accent/30">
                {VERIFIED_PILLARS.map((pillar) => (
                  <div
                    key={pillar.numeral}
                    className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-6 sm:py-7"
                  >
                    <div className="sm:col-span-2">
                      <span className="font-display text-3xl font-light italic text-gold-accessible sm:text-4xl">
                        {pillar.numeral}
                      </span>
                    </div>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-2xl font-normal text-obsidian-ink">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-base leading-relaxed text-graphite">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PUENTE TONAL SUAVE (#EFE7DA -> #141413) */}
      <div
        aria-hidden="true"
        className="h-16 w-full bg-gradient-to-b from-sand via-[#7A736A]/40 to-for-men-surface sm:h-24"
      />

      {/* SECCIÓN 4 — TRANSICIÓN EDITORIAL FOR MEN */}
      <section
        aria-labelledby="home-formen-heading"
        className="bg-for-men-surface py-20 text-travertine-bright sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-accent">
                Línea Masculina Especializada
              </p>
              <h2
                id="home-formen-heading"
                className="mt-4 font-display text-4xl font-light text-travertine-bright sm:text-5xl lg:text-6xl"
              >
                For Men: micropigmentación capilar, densidad de barba y cejas
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-travertine/75">
                Sesiones independientes de micropigmentación capilar masculina y diseño natural en cejas y barba, atendidas con privacidad y criterio técnico.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  to="/for-men"
                  className="group inline-flex items-center gap-2 bg-travertine-bright px-6 py-3.5 text-sm font-medium tracking-wide text-for-men-surface transition-colors hover:bg-sand"
                >
                  <span>Explorar For Men</span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <a
                  href={forMenWa.href}
                  target={forMenWa.target}
                  rel={forMenWa.rel}
                  className="inline-flex items-center gap-2 py-2 text-base text-travertine-bright transition-colors hover:text-gold-accent"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Solicitar valoración privada</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="ed-formen-hero"
                aspectClass="aspect-[4/5]"
                tone="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* BANDA DEDICADA A BOUTIQUE */}
      <section
        aria-labelledby="home-boutique-heading"
        className="border-b border-gold-accent/30 bg-sand/55 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-3 lg:col-span-2">
              <GovernedImage
                mediaId="ed-btq-serum-cejas"
                aspectClass="aspect-square"
                hideCaption
              />
            </div>

            <div className="md:col-span-6 lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Cuidado en Casa · Selección de Referencia
              </p>
              <h2
                id="home-boutique-heading"
                className="mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl"
              >
                Boutique Studio Leidy Sáenz
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-graphite">
                Explora nuestra vitrina de cuidado diario para pestañas, descanso nocturno y rutina posterior a micropigmentación.
              </p>
            </div>

            <div className="md:col-span-3 md:text-right">
              <Link
                to="/boutique"
                className="group inline-flex items-center gap-2 border-b border-obsidian-ink/45 pb-1 text-base font-medium text-obsidian-ink transition-colors hover:border-gold-accessible hover:text-gold-accessible"
              >
                <span>Ir a Boutique</span>
                <ArrowRight
                  size={17}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 5 — NUESTRO ESPACIO EN ZIPAQUIRÁ */}
      <section
        id="espacio"
        aria-labelledby="home-espacio-heading"
        className="bg-travertine-bright py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="grid grid-cols-2 gap-5 sm:gap-8 lg:col-span-7">
              <div>
                <GovernedImage
                  mediaId="studio-fachada-1"
                  aspectClass="aspect-[3/4]"
                />
              </div>
              <div className="mt-10 sm:mt-16">
                <GovernedImage
                  mediaId="studio-fachada-2"
                  aspectClass="aspect-[3/4]"
                />
              </div>
            </div>

            <div className="lg:col-span-5 lg:pt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                Visítanos en Zipaquirá
              </p>
              <h2
                id="home-espacio-heading"
                className="mt-3 font-display text-4xl font-light text-obsidian-ink sm:text-5xl"
              >
                Nuestro espacio en Zipaquirá
              </h2>
              <p className="mt-4 text-base leading-relaxed text-graphite">
                Te esperamos en nuestro estudio con atención personalizada y cita programada para brindarte una experiencia cómoda desde tu llegada.
              </p>

              <dl className="mt-8 divide-y divide-gold-accent/30 border-y border-gold-accent/30">
                <div className="flex items-start gap-4 py-5">
                  <MapPin
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-gold-accessible"
                  />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                      Dirección
                    </dt>
                    <dd className="mt-1 text-base text-obsidian-ink">
                      {studio.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <Clock
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-gold-accessible"
                  />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                      Horarios de Atención
                    </dt>
                    {studio.hours.map((slot) => (
                      <dd
                        key={slot.days}
                        className="mt-1 text-base text-obsidian-ink"
                      >
                        <span className="font-medium">{slot.days}:</span>{" "}
                        <span className="text-graphite">{slot.hours}</span>
                      </dd>
                    ))}
                  </div>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href={visitWa.href}
                  target={visitWa.target}
                  rel={visitWa.rel}
                  className="inline-flex items-center gap-2.5 bg-obsidian-ink px-6 py-3.5 text-sm font-medium tracking-wide text-travertine-bright transition-colors hover:bg-graphite"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Agendar visita</span>
                </a>

                <a
                  href={studio.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-base text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <span>{studio.instagramHandle}</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;