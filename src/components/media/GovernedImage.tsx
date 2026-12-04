import { useState } from "react";
import { getMediaAsset } from "../../config/publicData";

export interface GovernedImageProps {
  readonly mediaId: string;
  readonly className?: string;
  readonly priority?: boolean;
  readonly aspectClass?: string;
  readonly fallbackLabel?: string;
  readonly variant?: "card" | "inlineLogo";
  readonly tone?: "light" | "dark";
  readonly framed?: boolean;
}

export function GovernedImage({
  mediaId,
  className = "",
  priority = false,
  aspectClass = "aspect-[4/3]",
  fallbackLabel,
  variant = "card",
  tone = "light",
  framed = false,
}: GovernedImageProps) {
  const asset = getMediaAsset(mediaId);
  const [hasError, setHasError] = useState(false);

  const showFallback = !asset || hasError;
  const isEditorialReference =
    asset?.assetOrigin === "editorial_licensed" &&
    asset.representsRealStudio === false;
  const isDark = tone === "dark";

  if (variant === "inlineLogo") {
    if (showFallback) {
      return (
        <span
          className={`font-display text-2xl sm:text-3xl font-semibold tracking-wide text-current ${className}`}
        >
          {fallbackLabel ?? "Studio Leidy Sáenz"}
        </span>
      );
    }

    return (
      <img
        src={asset.src}
        alt={asset.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  return (
    <figure className="w-full">
      <div
        className={`relative w-full overflow-hidden border ${
          isDark
            ? "border-gold-accent/45 bg-[#1E1D1B]"
            : "border-gold-accent/40 bg-sand"
        } ${
          framed
            ? "ring-1 ring-gold-accent/25 ring-offset-4 ring-offset-travertine shadow-xl shadow-obsidian-ink/10"
            : "shadow-sm"
        } ${aspectClass}`}
      >
        {showFallback ? (
          <div
            role="img"
            aria-label={asset?.alt ?? fallbackLabel ?? "Studio Leidy Sáenz"}
            className="flex h-full w-full flex-col items-center justify-center p-6 text-center select-none bg-architectural-grid"
          >
            <span className="mb-3 h-px w-10 bg-gold-accent/80" aria-hidden="true" />
            <span
              className={`font-display text-lg sm:text-xl italic ${
                isDark ? "text-[#F2EFEA]" : "text-obsidian-ink"
              }`}
            >
              {fallbackLabel ?? "Studio Leidy Sáenz"}
            </span>
            <span
              className={`mt-1 text-[11px] uppercase tracking-[0.2em] ${
                isDark ? "text-[#F2EFEA]/75" : "text-graphite"
              }`}
            >
              Zipaquirá
            </span>
          </div>
        ) : (
          <img
            src={asset.src}
            alt={asset.alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={() => setHasError(true)}
            className={`h-full w-full object-cover object-center transition-transform duration-500 ${className}`}
          />
        )}
      </div>

      {isEditorialReference && (
        <figcaption
          className={`mt-2 text-xs ${
            isDark ? "text-[#F2EFEA]/75" : "text-graphite"
          }`}
        >
          Imagen editorial de referencia
        </figcaption>
      )}
    </figure>
  );
}