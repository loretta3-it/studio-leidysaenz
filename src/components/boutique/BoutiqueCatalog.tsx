import { useMemo, useState } from "react";
import { getBoutiqueCatalog } from "../../config/publicData";
import { formatCop } from "../../lib/formatters";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { GovernedImage } from "../media/GovernedImage";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function BoutiqueCatalog() {
  const { statusNotice, categories, products } = getBoutiqueCatalog();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") {
      return products;
    }
    return products.filter((item) => item.categoryId === selectedCategoryId);
  }, [products, selectedCategoryId]);

  return (
    <div className="space-y-12">
      {/* Banner Honesto de Estado Comercial */}
      <div
        role="note"
        aria-label="Aviso sobre catálogo de referencia Boutique"
        className="border-y border-gold-accent/35 bg-sand/60 px-6 py-5 sm:px-8"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
          Propuesta Comercial en Validación
        </p>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-graphite">
          {statusNotice}
        </p>
      </div>

      {/* Filtros por Categoría */}
      <div
        role="tablist"
        aria-label="Filtrar artículos por categoría"
        className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-gold-accent/25 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === "all"}
          onClick={() => setSelectedCategoryId("all")}
          className={`pb-2 text-base transition-colors ${
            selectedCategoryId === "all"
              ? "border-b-2 border-obsidian-ink font-medium text-obsidian-ink"
              : "text-graphite hover:text-obsidian-ink"
          }`}
        >
          Todos ({products.length})
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`pb-2 text-base transition-colors ${
                isSelected
                  ? "border-b-2 border-obsidian-ink font-medium text-obsidian-ink"
                  : "text-graphite hover:text-obsidian-ink"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Galería Abierta 1:1 Estilo Aesop */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => {
          const wa = buildWhatsAppLink(product.whatsappPrefill);
          const categoryLabel =
            categoryNameById.get(product.categoryId) ?? "Cuidado en Casa";

          return (
            <article key={product.id} className="group flex flex-col">
              {product.mediaId && (
                <GovernedImage
                  mediaId={product.mediaId}
                  aspectClass="aspect-square"
                  hideCaption
                  zoomOnHover
                />
              )}

              <div className="mt-5 flex flex-1 flex-col">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-accessible">
                  {categoryLabel}
                </p>

                <h2 className="mt-2 font-display text-2xl font-normal text-obsidian-ink sm:text-[1.65rem]">
                  {product.name}
                </h2>

                <p className="mt-2.5 flex-1 text-base leading-relaxed text-graphite">
                  {product.description}
                </p>

                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 border-t border-gold-accent/25 pt-4">
                  <div>
                    <span className="block text-[11px] uppercase tracking-[0.16em] text-graphite">
                      Precio sugerido
                    </span>
                    <span className="font-sans text-lg font-medium tabular-nums text-obsidian-ink">
                      {formatCop(product.priceCop)}
                    </span>
                  </div>

                  <a
                    href={wa.href}
                    target={wa.target}
                    rel={wa.rel}
                    className="inline-flex items-center gap-2 border-b border-obsidian-ink/40 pb-1 text-sm font-medium tracking-wide text-obsidian-ink transition-colors hover:border-gold-accessible hover:text-gold-accessible"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Consultar disponibilidad</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Nota consolidada de referencia visual */}
      <p className="border-t border-gold-accent/25 pt-6 text-xs leading-relaxed text-graphite">
        Imágenes editoriales de referencia. Los artículos y precios sugeridos están sujetos a confirmación directa con el Studio por WhatsApp.
      </p>
    </div>
  );
}

export default BoutiqueCatalog;