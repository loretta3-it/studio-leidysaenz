import type { ServiceItem } from "../../config/schema";
import { getPublicSiteData } from "../../config/publicData";
import { formatCop } from "../../lib/formatters";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export interface ServicePriceListProps {
  readonly services: readonly ServiceItem[];
  readonly mainTitle?: string;
  readonly mainSectionId?: string;
  readonly maintenanceTitle?: string;
  readonly maintenanceSectionId?: string;
  readonly theme?: "light" | "dark";
}

function ServiceCardItem({
  service,
  isDark,
}: {
  readonly service: ServiceItem;
  readonly isDark: boolean;
}) {
  const wa = buildWhatsAppLink(service.whatsappPrefill);

  return (
    <article
      className={`flex flex-col justify-between border p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isDark
          ? "border-gold-accent/25 bg-[#1C1B19]"
          : "border-gold-accent/30 bg-[#FAF7F2] ring-1 ring-gold-accent/15"
      }`}
    >
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3
            className={`font-display text-xl sm:text-2xl font-medium ${
              isDark ? "text-[#F2EFEA]" : "text-obsidian-ink"
            }`}
          >
            {service.name}
          </h3>
          {service.priceCop !== null && (
            <span
              className={`shrink-0 text-sm sm:text-base font-semibold tabular-nums ${
                isDark ? "text-[#F2EFEA]" : "text-obsidian-ink"
              }`}
            >
              {formatCop(service.priceCop)}
            </span>
          )}
        </div>

        <p
          className={`mt-2 text-sm leading-relaxed ${
            isDark ? "text-[#F2EFEA]/80" : "text-graphite"
          }`}
        >
          {service.shortDescription}
        </p>

        {service.touchupVariant && (
          <p
            className={`mt-2.5 inline-block border border-gold-accent/35 px-2.5 py-0.5 text-xs font-medium tabular-nums ${
              isDark ? "text-[#F2EFEA]/90" : "bg-sand/65 text-gold-accessible"
            }`}
          >
            {service.touchupVariant.label}:{" "}
            {formatCop(service.touchupVariant.priceCop)}
          </p>
        )}

        {service.includes && service.includes.length > 0 && (
          <ul
            className={`mt-3 space-y-1 text-xs ${
              isDark ? "text-[#F2EFEA]/80" : "text-graphite"
            }`}
          >
            {service.includes.map((inc) => (
              <li key={inc} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-gold-accent"
                />
                <span>{inc}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 border-t border-gold-accent/20 pt-3">
        <a
          href={wa.href}
          target={wa.target}
          rel={wa.rel}
          className={`inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
            isDark
              ? "text-[#F2EFEA] hover:text-gold-accent"
              : "text-gold-accessible hover:text-obsidian-ink"
          }`}
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>Agendar</span>
        </a>
      </div>
    </article>
  );
}

export function ServicePriceList({
  services,
  mainTitle = "Servicios Principales",
  mainSectionId = "servicios",
  maintenanceTitle = "Retoques y Mantenimiento",
  maintenanceSectionId = "retoques",
  theme = "light",
}: ServicePriceListProps) {
  const { studio } = getPublicSiteData();
  const isDark = theme === "dark";

  const primaryServices = services.filter((s) => !s.isMaintenance);
  const maintenanceServices = services.filter((s) => s.isMaintenance);

  return (
    <div className="space-y-12">
      {primaryServices.length > 0 && (
        <section id={mainSectionId} className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-gold-accent/40 pb-3">
            <h2
              className={`font-display text-2xl sm:text-3xl font-medium ${
                isDark ? "text-[#F2EFEA]" : "text-obsidian-ink"
              }`}
            >
              {mainTitle}
            </h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#F2EFEA]/75" : "text-graphite"
              }`}
            >
              {studio.priceValidityLabel}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {primaryServices.map((service) => (
              <ServiceCardItem
                key={service.id}
                service={service}
                isDark={isDark}
              />
            ))}
          </div>
        </section>
      )}

      {maintenanceServices.length > 0 && (
        <section id={maintenanceSectionId} className="scroll-mt-24 space-y-6">
          <div className="border-b border-gold-accent/40 pb-3">
            <h2
              className={`font-display text-2xl sm:text-3xl font-medium ${
                isDark ? "text-[#F2EFEA]" : "text-obsidian-ink"
              }`}
            >
              {maintenanceTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {maintenanceServices.map((service) => (
              <ServiceCardItem
                key={service.id}
                service={service}
                isDark={isDark}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}