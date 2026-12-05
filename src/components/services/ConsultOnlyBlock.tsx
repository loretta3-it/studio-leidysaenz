import type { ServiceItem } from "../../config/schema";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export interface ConsultOnlyBlockProps {
  readonly eyebrow?: string;
  readonly title?: string;
  readonly subtitle?: string;
  readonly services: readonly ServiceItem[];
  readonly mediaId?: string;
}

export function ConsultOnlyBlock({
  eyebrow = "Valoración Personalizada",
  title = "Procedimientos sujetos a valoración previa",
  subtitle = "Por criterio técnico del Studio, estos procedimientos requieren evaluación individual antes de confirmar indicación y tarifa.",
  services,
  mediaId,
}: ConsultOnlyBlockProps) {
  if (services.length === 0) {
    return null;
  }

  return (
    <section className="border-y border-gold-accent/30 bg-sand/65 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {mediaId && (
            <div className="lg:col-span-5">
              <GovernedImage
                mediaId={mediaId}
                aspectClass="aspect-[4/5]"
                objectPosition="object-center"
              />
            </div>
          )}

          <div className={mediaId ? "lg:col-span-7" : "lg:col-span-12"}>
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                {eyebrow}
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
                {title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-graphite">
                {subtitle}
              </p>
            </div>

            <ul className="mt-8 divide-y divide-gold-accent/30 border-y border-gold-accent/30">
              {services.map((service) => {
                const wa = buildWhatsAppLink(service.whatsappPrefill);

                return (
                  <li key={service.id} className="py-6 sm:py-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                      <div className="max-w-xl flex-1">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                          Valoración en Studio
                        </span>
                        <h3 className="mt-1 font-display text-2xl font-normal text-obsidian-ink sm:text-[1.65rem]">
                          {service.name}
                        </h3>
                        <p className="mt-2 text-base leading-relaxed text-graphite">
                          {service.shortDescription}
                        </p>
                      </div>

                      <div className="pt-1 sm:shrink-0 sm:pt-0">
                        <a
                          href={wa.href}
                          target={wa.target}
                          rel={wa.rel}
                          aria-label={`Consultar valoración para ${service.name} por WhatsApp`}
                          className="inline-flex items-center gap-2.5 bg-obsidian-ink px-5 py-3 text-sm font-medium tracking-wide text-travertine-bright transition-colors hover:bg-graphite"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>Consultar valoración</span>
                        </a>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConsultOnlyBlock;