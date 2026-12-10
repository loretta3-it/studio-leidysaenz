import { PUBLIC_SITE_DATA } from "../data/publicSiteData.generated";
import type {
  BoutiqueItem,
  GalleryItem,
  MediaAsset,
  PublicRoutePath,
  PublicSiteData,
  RouteItem,
  ServiceCategory,
  ServiceItem,
  SocialLink,
} from "./schema";

export function getPublicSiteData(): Readonly<PublicSiteData> {
  return PUBLIC_SITE_DATA;
}

export function getPublicRoutes(): readonly RouteItem[] {
  return PUBLIC_SITE_DATA.routes;
}

export function getServicesByRoute(routePath: PublicRoutePath): {
  readonly officialPriced: readonly ServiceItem[];
  readonly consultOnly: readonly ServiceItem[];
} {
  const matching = PUBLIC_SITE_DATA.services.filter(
    (s) => s.routePath === routePath,
  );
  return {
    officialPriced: matching.filter(
      (s) => s.displayGroup === "official_priced",
    ),
    consultOnly: matching.filter((s) => s.displayGroup === "consult_only"),
  };
}

export function getServicesByCategory(
  categoryKey: ServiceCategory,
): readonly ServiceItem[] {
  return PUBLIC_SITE_DATA.services.filter((s) => s.categoryKey === categoryKey);
}

export function getForMenServices(): readonly ServiceItem[] {
  return getServicesByCategory("for_men");
}

export function getBoutiqueCatalog(): {
  readonly statusNotice: string;
  readonly categories: PublicSiteData["boutique"]["categories"];
  readonly products: readonly BoutiqueItem[];
} {
  return {
    statusNotice: PUBLIC_SITE_DATA.boutique.statusNotice,
    categories: PUBLIC_SITE_DATA.boutique.categories,
    products: PUBLIC_SITE_DATA.boutique.products,
  };
}

export function getMediaAsset(id: string): MediaAsset | undefined {
  return PUBLIC_SITE_DATA.mediaRegistry.find((m) => m.id === id);
}

export function getGalleryItems(
  categoryKey?: ServiceCategory,
): readonly GalleryItem[] {
  const items = PUBLIC_SITE_DATA.galleryItems ?? [];
  if (!categoryKey) {
    return items;
  }
  return items.filter((item) => item.categoryKeys.includes(categoryKey));
}

export function getActiveSocialLinks(): readonly SocialLink[] {
  return PUBLIC_SITE_DATA.studio.socialLinks.filter(
    (l) => l.status === "active" && Boolean(l.url),
  );
}