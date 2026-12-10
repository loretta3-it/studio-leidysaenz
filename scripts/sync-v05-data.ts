import fs from "node:fs/promises";
import path from "node:path";
import {
  SiteConfigSchema,
  type GalleryItem,
  type SocialLink,
} from "../src/config/schema";

const SITE_CONFIG_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "siteConfig.json",
);

const V05_SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: "instagram",
    label: "Instagram",
    handle: "@studio.leidysaenz",
    url: "https://www.instagram.com/studio.leidysaenz/",
    status: "active",
  },
  {
    platform: "google",
    label: "Google",
    handle: "Reseñas en Google",
    url: "https://share.google/jsjXvzkfnWg4kloGH",
    status: "active",
  },
  {
    platform: "pinterest",
    label: "Pinterest",
    handle: "Próximamente",
    status: "planned",
  },
  {
    platform: "tiktok",
    label: "TikTok",
    handle: "Próximamente",
    status: "planned",
  },
  {
    platform: "facebook",
    label: "Facebook",
    handle: "Próximamente",
    status: "planned",
  },
];

const V05_GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: "gal-brows-after-01",
    mediaType: "image",
    src: "/assets/gallery/sls_01_brows_after_01.webp",
    alt: "Resultado de micropigmentación de cejas con técnica sombreado efecto polvo en Studio Leidy Sáenz",
    stage: "after",
    categoryKeys: ["brows"],
    serviceIds: ["pmu-sombreado-polvo"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-brows-before-01",
    mediaType: "image",
    src: "/assets/gallery/sls_01_brows_before_01.webp",
    alt: "Estado inicial de cejas previo a micropigmentación sombreado efecto polvo en Studio Leidy Sáenz",
    stage: "before",
    categoryKeys: ["brows"],
    serviceIds: ["pmu-sombreado-polvo"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-brows-ba-02",
    mediaType: "image",
    src: "/assets/gallery/sls_01_brows_before_after_02.webp",
    alt: "Comparativa antes y después de micropigmentación de cejas en Studio Leidy Sáenz",
    stage: "before_after",
    categoryKeys: ["brows"],
    serviceIds: ["pmu-sombreado-polvo", "pmu-pelo-a-pelo"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-eyeliner-02",
    mediaType: "image",
    src: "/assets/gallery/sls_02_eyeliner_photo_02.webp",
    alt: "Resultado de micropigmentación con delineado de párpados en Studio Leidy Sáenz",
    stage: "after",
    categoryKeys: ["brows"],
    serviceIds: ["pmu-delineado-parpados"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-lips-after-01",
    mediaType: "image",
    src: "/assets/gallery/sls_03_lips_after_01.webp",
    alt: "Resultado de micropigmentación labial en Studio Leidy Sáenz",
    stage: "after",
    categoryKeys: ["brows"],
    serviceIds: ["pmu-microlips"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-lashes-ba-02",
    mediaType: "image",
    src: "/assets/gallery/sls_04_lashes_before_after_02.webp",
    alt: "Comparativa antes y después de extensiones de pestañas clásica y efecto 2D en Studio Leidy Sáenz",
    stage: "before_after",
    categoryKeys: ["lashes"],
    serviceIds: ["lash-clasica", "lash-efecto-2d"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-lashes-set05-after-01",
    mediaType: "image",
    src: "/assets/gallery/sls_04_lashes_set05_after_01.webp",
    alt: "Resultado final de extensiones de pestañas efecto 2D en Studio Leidy Sáenz",
    stage: "after",
    categoryKeys: ["lashes"],
    serviceIds: ["lash-efecto-2d"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-lashes-set05-before-01",
    mediaType: "image",
    src: "/assets/gallery/sls_04_lashes_set05_before_01.webp",
    alt: "Pestañas naturales previas a aplicación de extensiones efecto 2D en Studio Leidy Sáenz",
    stage: "before",
    categoryKeys: ["lashes"],
    serviceIds: ["lash-efecto-2d"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-lashes-video-02",
    mediaType: "video",
    src: "/assets/gallery/sls_04_lashes_video_02.mp4",
    alt: "Video de resultado real en extensiones de pestañas efecto 2D y 3D en Studio Leidy Sáenz",
    stage: "after",
    categoryKeys: ["lashes"],
    serviceIds: ["lash-efecto-2d", "lash-efecto-3d"],
    consentVerified: true,
    status: "published",
  },
  {
    id: "gal-smp-ba-01",
    mediaType: "image",
    src: "/assets/gallery/sls_05_smp_before_after_01.webp",
    alt: "Comparativa antes y después de diseño y micropigmentación capilar masculina en Studio Leidy Sáenz",
    stage: "before_after",
    categoryKeys: ["for_men"],
    serviceIds: ["fm-capilar-diseno"],
    consentVerified: true,
    status: "published",
  },
];

async function main(): Promise<void> {
  const rawJson = await fs.readFile(SITE_CONFIG_PATH, "utf8");
  const currentConfig = JSON.parse(rawJson) as Record<string, unknown>;

  if (
    typeof currentConfig.studio !== "object" ||
    currentConfig.studio === null
  ) {
    throw new Error("Invalid siteConfig.json: missing 'studio' object.");
  }

  // Immutable guard over protected sections
  const protectedBefore = JSON.stringify({
    routes: currentConfig.routes,
    mediaRegistry: currentConfig.mediaRegistry,
    services: currentConfig.services,
    boutique: currentConfig.boutique,
  });

  const existingGallery = Array.isArray(currentConfig.galleryItems)
    ? (currentConfig.galleryItems as ReadonlyArray<Record<string, unknown>>)
    : [];
  const v05IdSet = new Set(V05_GALLERY_ITEMS.map((item) => item.id));
  const preservedItems = existingGallery.filter(
    (entry) => typeof entry.id === "string" && !v05IdSet.has(entry.id),
  );

  const candidateConfig: Record<string, unknown> = {
    ...currentConfig,
    studio: {
      ...(currentConfig.studio as Record<string, unknown>),
      socialLinks: V05_SOCIAL_LINKS,
    },
    galleryItems: [...V05_GALLERY_ITEMS, ...preservedItems],
  };

  const protectedAfter = JSON.stringify({
    routes: candidateConfig.routes,
    mediaRegistry: candidateConfig.mediaRegistry,
    services: candidateConfig.services,
    boutique: candidateConfig.boutique,
  });

  if (protectedBefore !== protectedAfter) {
    throw new Error(
      "Safety abort: routes, mediaRegistry, services, or boutique were altered.",
    );
  }

  const parsed = SiteConfigSchema.parse(candidateConfig);

  await fs.writeFile(
    SITE_CONFIG_PATH,
    `${JSON.stringify(parsed, null, 2)}\n`,
    "utf8",
  );

  console.log(
    `[sync-v05-data] OK — socialLinks: ${parsed.studio.socialLinks.length} | galleryItems: ${parsed.galleryItems.length} | services: ${parsed.services.length} | routes: ${parsed.routes.length}`,
  );
}

main().catch((error: unknown) => {
  console.error("[sync-v05-data] Error:", error);
  process.exitCode = 1;
});