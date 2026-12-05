import type { ServiceItem } from "../../config/schema";
import { formatCop } from "../../lib/formatters";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export interface ServicePriceListProps {
  readonly eyebrow?: string;
  readonly title?: string;
  readonly subtitle?: string;
  readonly priceValidityLabel?: string;
  readonly services: readonly ServiceItem[];
  readonly tone?: "light" | "dark";
}

export function ServicePriceList({
  eyebrow,
  title,
  subtitle,
  priceValidityLabel,
  services,
  tone = "light",
}: ServicePriceListProps) {
  if (services.length === 0) {
    return null;
  }

  const isDark = tone === "dark";
  const headingColor = isDark ? "text-travertine-bright" : "text-obsidian-ink";
  const bodyColor = isDark ? "text-travertine/75" : "text-graphite";
  const eyebrowColor = isDark ? "text-gold-accent" : "text-gold-accessible";
  const dividerClass = isDark
    ? "divide-gold-accent/25 border-gold-accent/25"
    : "divide-gold-accent/30 border-gold-accent/30";

  return (
    <section className="w-full">
      {(eyebrow || title || subtitle) && (
        <div className="mb-8 max-w-2xl">
          {eyebrow && (
            <p
              className={`text-[11px] font-medium uppercase tracking-[0.22em] ${eyebrowColor}`}
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h2
              className={`mt-2.5 font-display text-3xl font-light sm:text-4xl ${headingColor}`}
            >
              {title}
            </h2>
          )}
          {subtitle && (
            <p className={`mt-3 text-base leading-relaxed ${bodyColor}`}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      <ul className={`divide-y border-y ${dividerClass}`}>
        {services.map((service) => {
          const wa = buildWhatsAppLink(service.whatsappPrefill);

          return (
            <li key={service.id} className="py-6 sm:py-7">
              <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:justify-between md:gap-10">
                {/* Nombre, alcance y detalles */}
                <div className="max-w-2xl flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3
                      className={`font-display text-2xl font-normal sm:text-[1.65rem] ${headingColor}`}
                    >
                      {service.name}
                    </h3>
                    {service.isMaintenance && (
                      <span
                        className={`text-[11px] uppercase tracking-[0.18em] ${eyebrowColor}`}
                      >
                        Mantenimiento
                      </span>
                    )}
                  </div>

                  <p className={`mt-2 text-base leading-relaxed ${bodyColor}`}>
                    {service.shortDescription}
                  </p>

                  {service.includes && service.includes.length > 0 && (
                    <p className={`mt-2.5 text-sm ${bodyColor}`}>
                      <span className={`font-medium ${headingColor}`}>
                        Incluye:{" "}
                      </span>
                      {service.includes.join(" · ")}
                    </p>
                  )}

                  {service.touchupVariant && (
                    <p
                      className={`mt-2 text-sm tabular-nums ${
                        isDark ? "text-gold-accent" : "text-gold-accessible"
                      }`}
                    >
                      {service.touchupVariant.label}:{" "}
                      <span className="font-medium">
                        {formatCop(service.touchupVariant.priceCop)}
                      </span>
                    </p>
                  )}
                </div>

                {/* Tarifa oficial + acción WhatsApp */}
                <div className="flex flex-wrap items-center justify-between gap-5 pt-1 md:shrink-0 md:justify-end md:gap-8 md:pt-0">
                  <div className="text-left md:text-right">
                    {typeof service.priceCop === "number" ? (
                      <span
                        className={`font-sans text-lg font-medium tabular-nums tracking-tight ${headingColor}`}
                      >
                        {formatCop(service.priceCop)}
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-medium uppercase tracking-[0.18em] ${eyebrowColor}`}
                      >
                        Sujeto a valoración
                      </span>
                    )}
                  </div>

                  <a
                    href={wa.href}
                    target={wa.target}
                    rel={wa.rel}
                    aria-label={`Agendar ${service.name} por WhatsApp`}
                    className={`inline-flex items-center gap-2 border-b pb-1 text-sm font-medium tracking-wide transition-colors ${
                      isDark
                        ? "border-gold-accent/60 text-travertine-bright hover:border-gold-accent hover:text-gold-accent"
                        : "border-obsidian-ink/40 text-obsidian-ink hover:border-gold-accessible hover:text-gold-accessible"
                    }`}
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Agendar</span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {priceValidityLabel && (
        <p className={`mt-4 text-xs tracking-wide ${bodyColor}`}>
          {priceValidityLabel}
        </p>
      )}
    </section>
  );
}

export default ServicePriceList;