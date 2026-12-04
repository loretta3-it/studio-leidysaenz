import { useState } from "react";
import { getBoutiqueCatalog } from "../../config/publicData";
import { formatCop } from "../../lib/formatters";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function BoutiqueCatalog() {
  const { statusNotice, categories, products } = getBoutiqueCatalog();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  const filteredProducts =
    selectedCategoryId === "all"
      ? products
      : products.filter((p) => p.categoryId === selectedCategoryId);

  return (
    <div className="space-y-8">
      <aside
        aria-label="Estado comercial de la Boutique"
        className="border-l-2 border-gold-accent bg-sand/85 p-4 sm:p-5 text-sm text-obsidian-ink ring-1 ring-gold-accent/20"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-accessible">
          Vitrina de Referencia · Sin compra en línea
        </p>
        <p className="mt-1 text-graphite leading-relaxed">{statusNotice}</p>
      </aside>

      <div
        role="group"
        aria-label="Filtrar productos por categoría"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={selectedCategoryId === "all"}
          onClick={() => setSelectedCategoryId("all")}
          className={`min-h-11 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-colors ${
            selectedCategoryId === "all"
              ? "border-obsidian-ink bg-obsidian-ink text-travertine"
              : "border-gold-accent/45 bg-[#FAF7F2] text-obsidian-ink hover:bg-sand"
          }`}
        >
          Todas ({products.length})
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategoryId === cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`min-h-11 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-colors ${
              selectedCategoryId === cat.id
                ? "border-obsidian-ink bg-obsidian-ink text-travertine"
                : "border-gold-accent/45 bg-[#FAF7F2] text-obsidian-ink hover:bg-sand"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => {
          const wa = buildWhatsAppLink(product.whatsappPrefill);
          const isProposed = product.commercialStatus === "proposed_research";

          return (
            <article
              key={product.id}
              className="flex flex-col justify-between border border-gold-accent/35 bg-[#FAF7F2] p-4 sm:p-5 ring-1 ring-gold-accent/20 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <GovernedImage
                  mediaId={product.mediaId ?? product.id}
                  aspectClass="aspect-square"
                  fallbackLabel={product.name}
                />

                <div className="mt-4 space-y-2">
                  {isProposed && (
                    <span className="inline-block border border-gold-accent/50 bg-sand px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-gold-accessible">
                      Propuesta comercial · Sujeta a confirmación
                    </span>
                  )}

                  <h3 className="font-display text-xl font-medium text-obsidian-ink">
                    {product.name}
                  </h3>

                  <p className="text-sm text-graphite leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-gold-accent/25 pt-4 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-graphite">Precio sugerido</span>
                  <span className="text-base font-semibold tabular-nums text-obsidian-ink">
                    {formatCop(product.priceCop)}
                  </span>
                </div>

                <a
                  href={wa.href}
                  target={wa.target}
                  rel={wa.rel}
                  className="flex min-h-11 w-full items-center justify-center gap-2 border border-obsidian-ink bg-obsidian-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-travertine hover:bg-graphite transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
                  <span>Consultar</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}