import { useMemo, useState } from "react";
import { getGalleryItems } from "../../config/publicData";
import type {
  GalleryItem,
  GalleryStage,
  ServiceCategory,
} from "../../config/schema";

export interface PortfolioGalleryProps {
  categoryKey?: ServiceCategory;
  tone?: "light" | "dark";
  title?: string;
  eyebrow?: string;
}

type StageFilterKey = "all" | "before_after" | "after" | "healed";

interface StageFilterOption {
  key: StageFilterKey;
  label: string;
}

const STAGE_FILTERS: readonly StageFilterOption[] = [
  { key: "all", label: "Todos" },
  { key: "before_after", label: "Antes y Después" },
  { key: "after", label: "Resultado" },
  { key: "healed", label: "Cicatrizado" },
];

const STAGE_BADGE_LABELS: Record<GalleryStage, string> = {
  before: "Antes",
  after: "Resultado",
  before_after: "Antes y Después",
  healed: "Cicatrizado",
  process: "Proceso",
  editorial: "Editorial",
};

function matchesStageFilter(
  item: GalleryItem,
  filter: StageFilterKey,
): boolean {
  if (filter === "all") return true;
  return item.stage === filter;
}

export function PortfolioGallery({
  categoryKey,
  tone = "light",
  title = "Evidencia Clínica y Resultados Reales",
  eyebrow = "Portafolio Verificado",
}: PortfolioGalleryProps) {
  const items = getGalleryItems(categoryKey);
  const [activeFilter, setActiveFilter] = useState<StageFilterKey>("all");

  const availableFilters = useMemo(() => {
    return STAGE_FILTERS.filter((filter) => {
      if (filter.key === "all") return true;
      return items.some((item) => matchesStageFilter(item, filter.key));
    });
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => matchesStageFilter(item, activeFilter));
  }, [items, activeFilter]);

  if (items.length === 0) {
    return null;
  }

  const isDark = tone === "dark";

  return (
    <section
      className={[
        "py-16 sm:py-20",
        isDark
          ? "bg-for-men-surface text-travertine"
          : "bg-travertine text-obsidian-ink",
      ].join(" ")}
    >
      <div className="mx-auto max-w-7xl px-6 xl:px-8">
        <div className="flex flex-col gap-6 border-b border-gold-accent/25 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              className={[
                "font-sans text-[11px] font-medium uppercase tracking-[0.2em]",
                isDark ? "text-gold-accent" : "text-gold-accessible",
              ].join(" ")}
            >
              {eyebrow}
            </p>
            <h2 className="mt-2 font-display text-2xl tracking-wide sm:text-3xl">
              {title}
            </h2>
          </div>

          {availableFilters.length > 1 && (
            <div
              role="tablist"
              aria-label="Filtrar resultados por etapa"
              className="flex flex-wrap items-center gap-2"
            >
              {availableFilters.map((filter) => {
                const isSelected = activeFilter === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFilter(filter.key)}
                    className={[
                      "border px-3.5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition-colors duration-200",
                      isSelected
                        ? isDark
                          ? "border-gold-accent bg-travertine text-obsidian-ink"
                          : "border-obsidian-ink bg-obsidian-ink text-travertine"
                        : isDark
                          ? "border-gold-accent/35 bg-transparent text-travertine/80 hover:border-gold-accent hover:text-travertine"
                          : "border-obsidian-ink/20 bg-transparent text-graphite hover:border-obsidian-ink hover:text-obsidian-ink",
                    ].join(" ")}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <figure key={item.id} className="group flex flex-col">
              <div
                className={[
                  "relative aspect-[4/5] w-full overflow-hidden",
                  isDark ? "bg-obsidian-ink" : "bg-sand",
                ].join(" ")}
              >
                {item.mediaType === "video" ? (
                  <video
                    src={item.src}
                    controls
                    preload="metadata"
                    playsInline
                    aria-label={item.alt}
                    className="block h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                )}

                <span className="pointer-events-none absolute bottom-3 left-3 border border-[#F3EFE8]/25 bg-for-men-surface/70 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#F3EFE8] backdrop-blur-sm">
                  {STAGE_BADGE_LABELS[item.stage]}
                </span>
              </div>

              <figcaption
                className={[
                  "mt-3 font-sans text-xs leading-relaxed",
                  isDark ? "text-travertine/75" : "text-graphite",
                ].join(" ")}
              >
                {item.alt}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PortfolioGallery;