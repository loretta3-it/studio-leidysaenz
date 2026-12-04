import { getForMenServices, getPublicSiteData } from "../config/publicData";
import { GovernedImage } from "../components/media/GovernedImage";
import { WhatsAppIcon } from "../components/ui/WhatsAppIcon";
import { formatCop } from "../lib/formatters";
import { buildWhatsAppLink } from "../lib/whatsapp";

export function ForMenPage() {
  const { studio } = getPublicSiteData();
  const forMenServices = getForMenServices();

  const capilarServices = forMenServices.filter((s) =>
    s.id.startsWith("fm-capilar-")
  );
  const browsAndBeardServices = forMenServices.filter(
    (s) => !s.id.startsWith("fm-capilar-") && !s.isMaintenance
  );
  const facialTouchups = forMenServices.filter(
    (s) => !s.id.startsWith("fm-capilar-") && s.isMaintenance
  );

  const privateValuationWa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, deseo solicitar valoración privada para la línea For Men en Zipaquirá."
  );

  return (
    <div>
      <section className="bg-for-men-surface text-[#F2EFEA] border-b border-gold-accent/35">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-accent">
              {studio.brandName} · Línea Masculina
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#F2EFEA]">
              Más densidad, más confianza, más tú
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-[#F2EFEA]/80 leading-relaxed">
              Soluciones de micropigmentación capilar, densidad de barba y
              diseño de cejas pelo a pelo con atención reservada por sesiones
              independientes en Zipaquirá.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={privateValuationWa.href}
                target={privateValuationWa.target}
                rel={privateValuationWa.rel}
                className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#F2EFEA] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-for-men-surface hover:bg-sand transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4 text-for-men-surface" />
                <span>Valoración privada</span>
              </a>
            </div>

            <nav
              aria-label="Secciones For Men"
              className="flex flex-wrap gap-2 pt-3"
            >
              <a
                href="#capilar"
                className="inline-flex min-h-11 items-center border border-gold-accent/40 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#F2EFEA] hover:bg-[#F2EFEA]/10"
              >
                Micropigmentación Capilar
              </a>
              <a
                href="#cejas-barba"
                className="inline-flex min-h-11 items-center border border-gold-accent/40 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#F2EFEA] hover:bg-[#F2EFEA]/10"
              >
                Cejas y Barba
              </a>
              <a
                href="#retoques"
                className="inline-flex min-h-11 items-center border border-gold-accent/40 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#F2EFEA] hover:bg-[#F2EFEA]/10"
              >
                Retoques
              </a>
            </nav>
          </div>

          <div className="lg:col-span-5">
            <GovernedImage
              mediaId="ed-formen-hero"
              priority
              aspectClass="aspect-[4/3]"
              tone="dark"
              fallbackLabel="For Men · Micropigmentación Capilar y Facial"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 space-y-14">
        <section id="capilar" className="scroll-mt-24 space-y-6">
          <div className="border-b border-gold-accent/40 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-accessible">
                Sesiones Individuales según Valoración
              </p>
              <h2 className="font-display text-3xl font-medium text-obsidian-ink">
                Micropigmentación Capilar
              </h2>
            </div>
            <p className="text-xs text-graphite">{studio.priceValidityLabel}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {capilarServices.map((item) => {
              const wa = buildWhatsAppLink(item.whatsappPrefill);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border border-gold-accent/40 bg-sand/55 p-6 ring-1 ring-gold-accent/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <h3 className="font-display text-2xl font-medium text-obsidian-ink">
                      {item.name}
                    </h3>
                    {item.priceCop !== null && (
                      <p className="text-lg font-semibold tabular-nums text-obsidian-ink">
                        {formatCop(item.priceCop)}
                      </p>
                    )}
                    <p className="text-sm text-graphite leading-relaxed">
                      {item.shortDescription}
                    </p>

                    {item.includes && item.includes.length > 0 && (
                      <ul className="space-y-1.5 border-t border-gold-accent/25 pt-3 text-xs text-graphite">
                        {item.includes.map((inc) => (
                          <li key={inc} className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-gold-accent"
                            />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-2">
                    <a
                      href={wa.href}
                      target={wa.target}
                      rel={wa.rel}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-obsidian-ink bg-obsidian-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-travertine hover:bg-graphite transition-colors"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                      <span>Consultar sesión</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="cejas-barba" className="scroll-mt-24 space-y-6">
          <div className="border-b border-gold-accent/40 pb-3">
            <h2 className="font-display text-3xl font-medium text-obsidian-ink">
              Cejas y Densidad de Barba
            </h2>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="divide-y divide-gold-accent/30 lg:col-span-7">
              {browsAndBeardServices.map((item) => {
                const wa = buildWhatsAppLink(item.whatsappPrefill);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between py-6 first:pt-2"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl font-medium text-obsidian-ink">
                          {item.name}
                        </h3>
                        {item.priceCop !== null && (
                          <span className="shrink-0 text-base font-semibold tabular-nums text-obsidian-ink">
                            {formatCop(item.priceCop)}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-graphite leading-relaxed">
                        {item.shortDescription}
                      </p>
                    </div>
                    <div className="mt-4">
                      <a
                        href={wa.href}
                        target={wa.target}
                        rel={wa.rel}
                        className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-accessible hover:text-obsidian-ink"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>Agendar / Consultar</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="lg:col-span-5">
              <GovernedImage
                mediaId="ed-formen-detalle"
                framed
                aspectClass="aspect-[4/3]"
                fallbackLabel="Densidad de Barba y Cejas Men"
              />
            </div>
          </div>
        </section>

        <section id="retoques" className="scroll-mt-24 space-y-4">
          <div className="border-b border-gold-accent/40 pb-3">
            <h2 className="font-display text-3xl font-medium text-obsidian-ink">
              Retoques Cejas y Barba
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {facialTouchups.map((item) => {
              const wa = buildWhatsAppLink(item.whatsappPrefill);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border border-gold-accent/30 bg-[#FAF7F2] p-5 ring-1 ring-gold-accent/15"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-medium text-obsidian-ink">
                      {item.name}
                    </h3>
                    {item.priceCop !== null && (
                      <span className="shrink-0 text-base font-semibold tabular-nums text-obsidian-ink">
                        {formatCop(item.priceCop)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-graphite">
                    {item.shortDescription}
                  </p>
                  <div className="mt-4">
                    <a
                      href={wa.href}
                      target={wa.target}
                      rel={wa.rel}
                      className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-accessible hover:text-obsidian-ink"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Agendar retoque</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}