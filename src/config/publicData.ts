import { PUBLIC_SITE_DATA } from "../data/publicSiteData.generated";
import type { SeoRouteDoc } from "./cmsSchema";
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

let livePublicData: Readonly<PublicSiteData> = PUBLIC_SITE_DATA;
let liveSeoRoutes: readonly SeoRouteDoc[] = [];

export function setLivePublicSiteData(
  data: Readonly<PublicSiteData>,
  seoRoutes: readonly SeoRouteDoc[] = []
): void {
  livePublicData = data;
  liveSeoRoutes = seoRoutes;
}

export function resetLivePublicSiteData(): void {
  livePublicData = PUBLIC_SITE_DATA;
  liveSeoRoutes = [];
}

export function getLiveSeoRoute(
  routePath: string
): SeoRouteDoc | undefined {
  return liveSeoRoutes.find((r) => r.routePath === routePath);
}

export function getPublicSiteData(): Readonly<PublicSiteData> {
  return livePublicData;
}

export function getPublicRoutes(): readonly RouteItem[] {
  return livePublicData.routes;
}

export function getServicesByRoute(routePath: PublicRoutePath): {
  readonly officialPriced: readonly ServiceItem[];
  readonly consultOnly: readonly ServiceItem[];
} {
  const matching = livePublicData.services.filter(
    (s) => s.routePath === routePath
  );
  return {
    officialPriced: matching.filter(
      (s) => s.displayGroup === "official_priced"
    ),
    consultOnly: matching.filter((s) => s.displayGroup === "consult_only"),
  };
}

export function getServicesByCategory(
  categoryKey: ServiceCategory
): readonly ServiceItem[] {
  return livePublicData.services.filter((s) => s.categoryKey === categoryKey);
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
    statusNotice: livePublicData.boutique.statusNotice,
    categories: livePublicData.boutique.categories,
    products: livePublicData.boutique.products,
  };
}

export function getMediaAsset(id: string): MediaAsset | undefined {
  return livePublicData.mediaRegistry.find((m) => m.id === id);
}

export function getGalleryItems(
  categoryKey?: ServiceCategory
): readonly GalleryItem[] {
  const items = livePublicData.galleryItems ?? [];
  if (!categoryKey) {
    return items;
  }
  return items.filter((item) => item.categoryKeys.includes(categoryKey));
}

export function getActiveSocialLinks(): readonly SocialLink[] {
  return livePublicData.studio.socialLinks.filter(
    (l) => l.status === "active" && Boolean(l.url)
  );
}