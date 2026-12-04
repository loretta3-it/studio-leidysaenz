import type { ServiceItem } from "../../config/schema";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export interface ConsultOnlyBlockProps {
  readonly consultOnly: readonly ServiceItem[];
  readonly sectionId?: string;
}

export function ConsultOnlyBlock({
  consultOnly,
  sectionId = "otras-tecnicas",
}: ConsultOnlyBlockProps) {
  if (consultOnly.length === 0) {
    return null;
  }

  return (
    <section
      id={sectionId}
      className="scroll-mt-24 border border-gold-accent/45 bg-sand/85 p-6 sm:p-8 ring-1 ring-gold-accent/25 shadow-sm"
    >
      <div className="border-b border-gold-accent/35 pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-accessible">
          Valoración Personalizada
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-obsidian-ink">
          Otras técnicas · Consultar
        </h2>
      </div>

      <div className="mt-4 divide-y divide-gold-accent/30">
        {consultOnly.map((item) => {
          const wa = buildWhatsAppLink(item.whatsappPrefill);
          return (
            <article
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-xl sm:text-2xl font-medium text-obsidian-ink">
                    {item.name}
                  </h3>
                  <span className="border border-gold-accent/50 bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-accessible">
                    Consultar
                  </span>
                </div>
                <p className="text-sm text-graphite max-w-xl">
                  {item.shortDescription}
                </p>
              </div>

              <a
                href={wa.href}
                target={wa.target}
                rel={wa.rel}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-obsidian-ink bg-[#FAF7F2] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian-ink hover:bg-obsidian-ink hover:text-travertine transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Consultar</span>
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}