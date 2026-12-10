import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import {
  getPublicSiteData,
  getServicesByCategory,
} from "../config/publicData";
import { formatCop } from "../lib/formatters";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { BeforeAfterReveal } from "../components/media/BeforeAfterReveal";
import { GovernedImage } from "../components/media/GovernedImage";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";

interface EditorialServiceColumn {
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  mediaId: string;
  to: string;
  fromPriceCop: number | null;
}

interface AtelierPillar {
  number: string;
  title: string;
  description: string;
}

const ATELIER_PILLARS: readonly AtelierPillar[] = [
  {
    number: "01",
    title: "Diseño personalizado con medidas",
    description:
      "Cada procedimiento parte de la estructura y proporciones reales de tu rostro antes de definir trazos, curvaturas o densidad.",
  },
  {
    number: "02",
    title: "Atención directa y sin afanes",
    description:
      "Sesiones programadas con dedicación exclusiva para valorar tu piel, escuchar tus expectativas y trabajar con precisión.",
  },
  {
    number: "03",
    title: "Un espacio pensado para ti",
    description:
      "Un ambiente cálido, sereno y privado con barra de café en Zipaquirá, concebido para que disfrutes tu cita con total calma.",
  },
  {
    number: "04",
    title: "Acompañamiento real",
    description:
      "Orientación clara antes de tu cita y seguimiento cercano durante tu proceso de cuidado posterior y sesiones de control.",
  },
];

const GOOGLE_EXPERIENCES_URL = "https://share.google/jsjXvzkfnWg4kloGH";

function getMinimumFixedPrice(
  prices: readonly (number | null)[],
): number | null {
  const valid = prices.filter(
    (price): price is number => typeof price === "number" && price > 0,
  );
  if (valid.length === 0) {
    return null;
  }
  return Math.min(...valid);
}

export function HomePage() {
  const { studio } = getPublicSiteData();

  const browsServices = getServicesByCategory("brows");
  const lashesServices = getServicesByCategory("lashes");
  const facialWaxServices = getServicesByCategory("facial_wax");

  const serviceColumns: readonly EditorialServiceColumn[] = [
    {
      key: "brows",
      eyebrow: "Arquitectura de Mirada & PMU",
      title: "Micropigmentación",
      description:
        "Diseño de cejas en técnica sombreado efecto polvo y pelo a pelo, junto con valoración personalizada para Microlips y delineado de párpados.",
      mediaId: "ed-cejas",
      to: "/micropigmentacion-de-cejas-zipaquira",
      fromPriceCop: getMinimumFixedPrice(
        browsServices
          .filter((s) => !s.isMaintenance)
          .map((s) => s.priceCop),
      ),
    },
    {
      key: "lashes",
      eyebrow: "Diseño & Extensión Ocular",
      title: "Extensiones de Pestañas",
      description:
        "Aplicación cuidadosa en sets Clásica, Efecto 2D, Efecto 3D y técnicas avanzadas sujetas a valoración para realzar la expresión con ligereza.",
      mediaId: "ed-pestanas",
      to: "/extensiones-de-pestanas-zipaquira",
      fromPriceCop: getMinimumFixedPrice(
        lashesServices
          .filter((s) => !s.isMaintenance)
          .map((s) => s.priceCop),
      ),
    },
    {
      key: "facial_wax",
      eyebrow: "Armonía & Perfilado",
      title: "Depilación Facial",
      description:
        "Depilación de cejas con toma de medidas, diseño con sombreado temporal en henna y perfilado delicado de zonas faciales.",
      mediaId: "ed-depilacion",
      to: "/depilacion-facial-zipaquira",
      fromPriceCop: getMinimumFixedPrice(
        facialWaxServices
          .filter((s) => !s.isMaintenance)
          .map((s) => s.priceCop),
      ),
    },
  ];

  const heroWhatsApp = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo recibir orientación personalizada y agendar una cita en Zipaquirá.",
  );
  const visitWhatsApp = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo agendar una visita en el Studio en Zipaquirá.",
  );
  const forMenWhatsApp = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo solicitar una valoración privada para la línea For Men en Zipaquirá.",
  );

  return (
    <div className="bg-travertine text-obsidian-ink">
      {/* Sección 1 — Split Hero 45/55 Full-Bleed */}
      <section className="surface-mineral-dark lighting-obsidian-hero w-full overflow-hidden bg-for-men-surface text-[#F3EFE8]">
        <div className="grid w-full grid-cols-1 lg:h-[clamp(560px,calc(100svh-132px),680px)] lg:grid-cols-[45%_55%] lg:overflow-hidden">
          {/* Columna Derecha (55% Desktop, primera en móvil) */}
          <div className="order-first relative h-[50svh] min-h-[380px] w-full overflow-hidden lg:order-last lg:h-full lg:min-h-0">
            <BeforeAfterReveal
              beforeMediaId="ed-hero-mujer-antes"
              afterMediaId="ed-hero-mujer-despues"
              beforeLabel="Natural"
              afterLabel="Studio"
              priority
              className="h-full w-full"
            />
          </div>

          {/* Columna Izquierda (45% Desktop) */}
          <div className="flex min-h-0 flex-col justify-center px-6 py-10 sm:px-10 lg:pr-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accent">
              {studio.brandName} · Zipaquirá
            </p>

            <h1 className="type-display-polish mt-4 font-display text-[clamp(2.5rem,4.5vw,4.5rem)] leading-[1.03] font-light text-[#FAF7F2]">
              Belleza que resalta tu{" "}
              <em className="font-light italic">esencia</em>
            </h1>

            <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-[#D8D1C7]">
              Micropigmentación de cejas, labios (Microlips) y párpados,
              extensiones de pestañas y diseño facial en Zipaquirá.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={heroWhatsApp.href}
                target={heroWhatsApp.target}
                rel={heroWhatsApp.rel}
                className="btn-atelier shadow-atelier-warm inline-flex min-h-12 items-center gap-2.5 border border-transparent bg-travertine-bright px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-for-men-surface transition-colors duration-200 hover:bg-gold-accent hover:text-obsidian-ink"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Agendar cita</span>
              </a>

              <a
                href="#servicios"
                className="link-editorial-gold inline-flex min-h-12 items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors duration-200 hover:text-gold-accent"
              >
                <span>Explorar servicios</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </a>
            </div>

            <p className="mt-8 font-sans text-[11px] text-[#BEB6AA]">
              Visual editorial de referencia · No corresponde a un trabajo real del Studio.
            </p>
          </div>
        </div>
      </section>

      {/* Sección 2 — Tríptico Editorial de Servicios */}
      <section
        id="servicios"
        className="surface-mineral-light scroll-mt-20 bg-travertine py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 xl:px-8">
          <div className="flex flex-col gap-4 border-b border-gold-accent/25 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                Especialidades del Studio
              </p>
              <h2 className="mt-2 font-display text-3xl font-light tracking-wide text-obsidian-ink sm:text-4xl">
                Arquitectura Facial &amp; Mirada
              </h2>
            </div>
            <p className="max-w-md font-sans text-sm leading-relaxed text-graphite">
              Procedimientos ejecutados a partir de una valoración personalizada previa y
              tarifas transparentes en Zipaquirá.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8 lg:gap-10">
            {serviceColumns.map((column) => (
              <article
                key={column.key}
                className="group flex flex-col justify-between"
              >
                <div>
                  <Link
                    to={column.to}
                    className="media-atelier-frame block overflow-hidden bg-sand"
                    aria-label={column.title}
                  >
                    <GovernedImage
                      mediaId={column.mediaId}
                      aspectClass="aspect-[4/5]"
                      hideCaption
                      imgClassName="transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </Link>

                  <p className="mt-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                    {column.eyebrow}
                  </p>

                  <h3 className="mt-1.5 font-display text-2xl font-light text-obsidian-ink">
                    <Link
                      to={column.to}
                      className="transition-colors hover:text-gold-accessible"
                    >
                      {column.title}
                    </Link>
                  </h3>

                  <p className="mt-2.5 font-sans text-sm leading-relaxed text-graphite">
                    {column.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-gold-accent/25 pt-4">
                  {column.fromPriceCop !== null ? (
                    <span className="font-sans text-xs text-graphite">
                      Desde{" "}
                      <strong className="numeric-editorial font-medium text-obsidian-ink">
                        {formatCop(column.fromPriceCop)}
                      </strong>
                    </span>
                  ) : (
                    <span className="font-sans text-xs text-graphite">
                      Sujeto a valoración
                    </span>
                  )}

                  <Link
                    to={column.to}
                    className="link-editorial-gold inline-flex items-center gap-1.5 pb-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.15em] text-obsidian-ink transition-colors hover:text-gold-accessible"
                  >
                    <span>Ver tarifas</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-10 font-sans text-[11px] text-graphite/80">
            Imágenes editoriales de referencia estética · {studio.priceValidityLabel}.
          </p>
        </div>
      </section>

      {/* Sección 3 — El Atelier · ¿Por qué elegir Studio Leidy Sáenz? */}
      <section id="espacio" className="surface-mineral-light lighting-travertine-atelier scroll-mt-20 bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 xl:px-8">
          {/* Parte Superior: Retrato Real + 4 Pilares Verificados */}
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="studio-leidy-retrato"
                aspectClass="aspect-[3/4]"
                objectPosition="object-[50%_20%]"
              />
            </div>

            <div className="lg:col-span-7">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                El Atelier · Zipaquirá
              </p>
              <h2 className="mt-2 font-display text-3xl font-light tracking-wide text-obsidian-ink sm:text-4xl">
                ¿Por qué elegir Studio Leidy Sáenz?
              </h2>
              <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-graphite sm:text-base">
                Criterio técnico en arquitectura facial unido a una atención
                serena, transparente y cercana en cada etapa de tu visita.
              </p>

              <div className="mt-8 divide-y divide-gold-accent/30 border-y border-gold-accent/30">
                {ATELIER_PILLARS.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-4"
                  >
                    <span className="font-display text-lg text-gold-accessible">
                      {pillar.number}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-normal text-obsidian-ink">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 font-sans text-sm leading-relaxed text-graphite">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Parte Inferior: Par Asimétrico de Fachadas Reales + Ubicación y Horarios */}
          <div className="mt-16 border-t border-gold-accent/30 pt-16">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="grid grid-cols-2 items-start gap-4 sm:gap-6 lg:col-span-7">
                <div>
                  <GovernedImage
                    mediaId="studio-fachada-1"
                    aspectClass="aspect-[3/4]"
                  />
                </div>
                <div className="mt-8 sm:mt-12">
                  <GovernedImage
                    mediaId="studio-fachada-2"
                    aspectClass="aspect-[3/4]"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                  Ubicación &amp; Agenda
                </p>
                <h3 className="mt-2 font-display text-2xl font-light tracking-wide text-obsidian-ink sm:text-3xl">
                  Visítanos en Zipaquirá
                </h3>

                <dl className="mt-8 space-y-6 border-t border-gold-accent/30 pt-6">
                  <div className="flex items-start gap-3.5">
                    <MapPin
                      size={18}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-gold-accessible"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                        Dirección
                      </dt>
                      <dd className="mt-1 font-sans text-sm leading-relaxed text-graphite">
                        {studio.address}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock
                      size={18}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-gold-accessible"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                        Horario de atención
                      </dt>
                      <dd className="mt-1 space-y-1 font-sans text-sm text-graphite">
                        {studio.hours.map((item) => (
                          <p key={item.days}>
                            <span className="font-medium text-obsidian-ink">
                              {item.days}:
                            </span>{" "}
                            {item.hours}
                          </p>
                        ))}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={visitWhatsApp.href}
                    target={visitWhatsApp.target}
                    rel={visitWhatsApp.rel}
                    className="btn-atelier shadow-atelier-warm inline-flex min-h-12 items-center gap-2.5 border border-transparent bg-obsidian-ink px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine transition-colors hover:bg-for-men-surface"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                    <span>Agendar visita</span>
                  </a>

                  <a
                    href={studio.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-1.5 border border-obsidian-ink/25 px-5 py-3 font-sans text-xs font-medium uppercase tracking-[0.15em] text-obsidian-ink transition-colors hover:border-gold-accent hover:text-gold-accessible"
                  >
                    <span>{studio.instagramHandle}</span>
                    <ArrowUpRight size={15} strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 4 — Banda Editorial For Men */}
      <section className="surface-mineral-dark lighting-for-men bg-for-men-surface py-20 text-travertine sm:py-24">
        <div className="mx-auto max-w-7xl px-6 xl:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accent">
                FOR MEN · LÍNEA ESPECIALIZADA MASCULINA
              </p>

              <h2 className="mt-3 font-display text-3xl font-light tracking-wide text-travertine sm:text-4xl">
                Definición capilar, barba y cejas con acabado natural
              </h2>

              <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-travertine/80 sm:text-base">
                Sesiones discretas de micropigmentación capilar por sesiones
                independientes, densidad visual de barba y diseño masculino de
                cejas pelo a pelo en Zipaquirá.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/for-men"
                  className="btn-atelier shadow-atelier-warm inline-flex min-h-12 items-center gap-2 border border-transparent bg-travertine-bright px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-for-men-surface transition-colors hover:bg-gold-accent hover:text-obsidian-ink"
                >
                  <span>Explorar For Men</span>
                  <ArrowRight size={15} strokeWidth={1.6} />
                </Link>

                <a
                  href={forMenWhatsApp.href}
                  target={forMenWhatsApp.target}
                  rel={forMenWhatsApp.rel}
                  className="inline-flex min-h-12 items-center gap-2.5 border border-gold-accent/45 px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine transition-colors hover:border-gold-accent hover:text-gold-accent"
                >
                  <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                  <span>Solicitar valoración privada</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <GovernedImage
                mediaId="ed-formen-split"
                aspectClass="aspect-[4/5]"
                tone="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sección 5A — Banda Delgada Boutique */}
      <section className="surface-mineral-light bg-travertine py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 xl:px-8">
          <div className="grid grid-cols-1 items-center gap-8 border-y border-gold-accent/25 py-10 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-4 lg:col-span-3">
              <GovernedImage
                mediaId="ed-btq-serum-cejas"
                aspectClass="aspect-[4/3]"
                hideCaption
              />
            </div>

            <div className="md:col-span-8 lg:col-span-9">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                Boutique del Studio
              </p>
              <h2 className="mt-2 font-display text-2xl font-light tracking-wide text-obsidian-ink sm:text-3xl">
                Cuidado diario y mantenimiento en casa
              </h2>
              <p className="mt-2.5 max-w-2xl font-sans text-sm leading-relaxed text-graphite">
                Conoce nuestra selección de referencia en espuma limpiadora,
                sérum cosmético, bálsamo post-PMU y accesorios de descanso para
                acompañar tus resultados.
              </p>

              <div className="mt-6">
                <Link
                  to="/boutique"
                  className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-obsidian-ink transition-colors hover:text-gold-accessible"
                >
                  <span>Explorar catálogo Boutique</span>
                  <ArrowRight size={15} strokeWidth={1.6} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 5B — Bloque Sobrio de Experiencias en Google */}
      <section className="surface-mineral-light border-t border-gold-accent/25 bg-travertine-bright py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center xl:px-8">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
              Reseñas en Google
            </p>
            <h2 className="mt-2 font-display text-2xl font-light tracking-wide text-obsidian-ink sm:text-3xl">
              Experiencias en Google
            </h2>
            <p className="mt-2 max-w-xl font-sans text-sm leading-relaxed text-graphite">
              Conoce las opiniones reales de quienes nos han visitado en
              Zipaquirá o comparte tu experiencia directamente en nuestro perfil
              de Google.
            </p>
          </div>

          <a
            href={GOOGLE_EXPERIENCES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 border border-obsidian-ink/25 px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.16em] text-obsidian-ink transition-colors hover:border-gold-accent hover:text-gold-accessible"
          >
            <span>Ver o compartir experiencia en Google</span>
            <ArrowUpRight size={15} strokeWidth={1.6} />
          </a>
        </div>
      </section>
    </div>
  );
}

export default HomePage;