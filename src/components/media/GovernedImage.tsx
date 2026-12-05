import { getMediaAsset } from "../../config/publicData";

export interface GovernedImageProps {
  readonly mediaId: string;
  readonly variant?: "default" | "inlineLogo";
  readonly aspectClass?: string;
  readonly aspectClassName?: string;
  readonly shape?: "rect" | "arch";
  readonly objectPosition?: string;
  readonly hideCaption?: boolean;
  readonly zoomOnHover?: boolean;
  readonly priority?: boolean;
  readonly tone?: "light" | "dark";
  readonly className?: string;
  readonly imgClassName?: string;
}

export function GovernedImage({
  mediaId,
  variant = "default",
  aspectClass,
  aspectClassName,
  shape = "rect",
  objectPosition = "object-center",
  hideCaption = false,
  zoomOnHover = false,
  priority = false,
  tone = "light",
  className = "",
  imgClassName = "",
}: GovernedImageProps) {
  const asset = getMediaAsset(mediaId);

  if (variant === "inlineLogo") {
    if (!asset) {
      return (
        <span className="font-display text-2xl font-normal tracking-wide text-obsidian-ink">
          Studio Leidy Sáenz
        </span>
      );
    }

    return (
      <img
        src={asset.src}
        alt={asset.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={imgClassName || className || "h-9 w-auto object-contain"}
      />
    );
  }

  const resolvedAspect = aspectClass ?? aspectClassName ?? "aspect-[4/5]";
  const shapeClass = shape === "arch" ? "rounded-t-full" : "rounded-none";
  const surfaceBg =
    tone === "dark" ? "bg-[#1D1C1A]" : "bg-sand/60";
  const captionColor =
    tone === "dark" ? "text-travertine/65" : "text-graphite";

  if (!asset) {
    return (
      <div
        role="img"
        aria-label="Espacio visual Studio Leidy Sáenz"
        className={`flex items-center justify-center ${shapeClass} ${resolvedAspect} ${surfaceBg} ${className}`.trim()}
      >
        <span className="font-display text-sm italic tracking-wide text-graphite">
          Studio Leidy Sáenz
        </span>
      </div>
    );
  }

  const showEditorialNote =
    asset.assetOrigin === "editorial_licensed" &&
    !asset.representsRealStudio &&
    !hideCaption;

  return (
    <figure className={`m-0 ${className}`.trim()}>
      <div className={`overflow-hidden ${shapeClass} ${resolvedAspect} ${surfaceBg}`}>
        <img
          src={asset.src}
          alt={asset.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          className={`h-full w-full object-cover ${objectPosition} ${
            zoomOnHover
              ? "transition-transform duration-700 ease-out group-hover:scale-[1.03] hover:scale-[1.03]"
              : ""
          } ${imgClassName}`.trim()}
        />
      </div>

      {showEditorialNote && (
        <figcaption
          className={`mt-2.5 text-xs leading-relaxed tracking-wide ${captionColor}`}
        >
          Imagen editorial de referencia. No corresponde a un resultado clínico del Studio.
        </figcaption>
      )}
    </figure>
  );
}

export default GovernedImage;