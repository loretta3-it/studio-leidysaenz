import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { z } from "zod";
import {
  CmsBoutiqueDocSchema,
  CmsGalleryDocSchema,
  CmsServiceDocSchema,
  MediaDocSchema,
  PageDocSchema,
  SeoRouteDocSchema,
  TenantDocSchema,
  type CmsBoutiqueDoc,
  type CmsGalleryDoc,
  type CmsServiceDoc,
  type MediaDoc,
  type PageDoc,
  type SeoRouteDoc,
} from "../config/cmsSchema";
import {
  PublicSiteDataSchema,
  VALID_PUBLIC_PATHS,
  type PublicRoutePath,
  type PublicSiteData,
} from "../config/schema";
import {
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
  TENANT_ID,
} from "./firebase";

export interface HydratedPublicPayload {
  readonly data: PublicSiteData;
  readonly seoRoutes: readonly SeoRouteDoc[];
  readonly isPreview: boolean;
}

const ROUTE_ORDER = new Map<PublicRoutePath, number>(
  VALID_PUBLIC_PATHS.map((p, idx) => [p, idx])
);

function parseList<T>(
  docs: readonly { data: () => unknown }[],
  schema: { safeParse: (d: unknown) => { success: true; data: T } | { success: false } }
): T[] {
  const out: T[] = [];
  for (const d of docs) {
    const res = schema.safeParse(d.data());
    if (res.success) out.push(res.data);
  }
  return out;
}

async function fetchAdminPreviewPayload(): Promise<HydratedPublicPayload | null> {
  const auth = getFirebaseAuth();
  await auth.authStateReady();
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  const token = await currentUser.getIdTokenResult();
  if (
    token.claims.tenantId !== TENANT_ID ||
    token.claims.role !== "tenant_admin"
  ) {
    return null;
  }

  const db = getFirebaseDb();
  const rootRef = doc(db, "tenants", TENANT_ID);

  const [
    tenantSnap,
    servicesSnap,
    boutiqueSnap,
    gallerySnap,
    mediaSnap,
    pagesSnap,
    seoSnap,
  ] = await Promise.all([
    getDoc(rootRef),
    getDocs(collection(rootRef, "services")),
    getDocs(collection(rootRef, "boutique_products")),
    getDocs(collection(rootRef, "gallery_items")),
    getDocs(collection(rootRef, "media")),
    getDocs(collection(rootRef, "pages")),
    getDocs(collection(rootRef, "seo_routes")),
  ]);

  if (!tenantSnap.exists()) return null;

  const tenant = TenantDocSchema.parse(tenantSnap.data());
  const services = parseList<CmsServiceDoc>(servicesSnap.docs, CmsServiceDocSchema)
    .filter((s) => s.status === "published" && s.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const boutiqueProducts = parseList<CmsBoutiqueDoc>(
    boutiqueSnap.docs,
    CmsBoutiqueDocSchema
  )
    .filter((b) => b.status === "published" && b.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const galleryItems = parseList<CmsGalleryDoc>(
    gallerySnap.docs,
    CmsGalleryDocSchema
  )
    .filter((g) => g.status === "published" && g.consentVerified)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const mediaDocs = parseList<MediaDoc>(mediaSnap.docs, MediaDocSchema);
  const pages = parseList<PageDoc>(pagesSnap.docs, PageDocSchema);
  const seoRoutes = parseList<SeoRouteDoc>(seoSnap.docs, SeoRouteDocSchema);
  const seoByKey = new Map(seoRoutes.map((r) => [r.pageKey, r]));

  const instagram = tenant.socialLinks.find((s) => s.platform === "instagram");
  const boutiquePage = pages.find((p) => p.pageKey === "boutique");
  const categoriesMap = new Map<string, { id: string; name: string; description: string }>();
  for (const prod of boutiqueProducts) {
    if (!categoriesMap.has(prod.categoryId)) {
      categoriesMap.set(prod.categoryId, {
        id: prod.categoryId,
        name: prod.categoryName,
        description: `Artículos de ${prod.categoryName.toLowerCase()}.`,
      });
    }
  }

  const data = PublicSiteDataSchema.parse({
    schemaVersion: "1.0.0",
    studio: {
      brandName: tenant.identity.brandName,
      slogan: tenant.identity.slogan,
      domain: tenant.identity.domain,
      currency: tenant.identity.currency,
      address: tenant.contact.address,
      hours: tenant.contact.hours,
      whatsappE164: tenant.contact.whatsappE164,
      instagramHandle: instagram?.handle ?? "@studio.leidysaenz",
      instagramUrl:
        instagram?.url ?? "https://www.instagram.com/studio.leidysaenz/",
      priceValidityLabel: tenant.pricing.priceValidityLabel,
      socialLinks: tenant.socialLinks,
    },
    routes: pages
      .map((p) => ({
        key: p.pageKey,
        path: p.routePath,
        label: seoByKey.get(p.pageKey)?.breadcrumbName ?? p.hero.headline,
      }))
      .sort(
        (a, b) =>
          (ROUTE_ORDER.get(a.path) ?? 99) - (ROUTE_ORDER.get(b.path) ?? 99)
      ),
    mediaRegistry: mediaDocs.map((m) => ({
      id: m.id,
      src: m.downloadUrl,
      alt: m.alt,
      assetOrigin: m.assetOrigin,
      representsRealStudio: m.representsRealStudio,
    })),
    services: services.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      categoryKey: s.categoryKey,
      routePath: s.routePath,
      status: "published" as const,
      isActive: true,
      pricingModel: s.pricingModel,
      priceCop: s.priceCop,
      displayGroup: s.displayGroup,
      isMaintenance: s.isMaintenance,
      shortDescription: s.shortDescription,
      ...(s.includes ? { includes: s.includes } : {}),
      ...(s.touchupVariant ? { touchupVariant: s.touchupVariant } : {}),
      ...(s.mediaId ? { mediaId: s.mediaId } : {}),
      whatsappPrefill: s.whatsappPrefill,
    })),
    boutique: {
      routePath: "/boutique" as const,
      statusNotice:
        boutiquePage?.sections.statusNotice?.body ??
        "Selección de referencia en validación comercial con el Studio.",
      categories: Array.from(categoriesMap.values()),
      products: boutiqueProducts.map((b) => ({
        id: b.id,
        categoryId: b.categoryId,
        name: b.name,
        commercialStatus: b.commercialStatus,
        status: "published" as const,
        isActive: true,
        priceCop: b.priceCop,
        description: b.description,
        ...(b.mediaId ? { mediaId: b.mediaId } : {}),
        whatsappPrefill: b.whatsappPrefill,
      })),
    },
    galleryItems: galleryItems.map((g) => ({
      id: g.id,
      mediaType: g.mediaType,
      src: g.src,
      alt: g.alt,
      stage: g.stage,
      serviceIds: g.serviceIds,
      categoryKeys: g.categoryKeys,
      consentVerified: true,
      status: "published" as const,
    })),
  });

  return { data, seoRoutes, isPreview: true };
}

export async function fetchLivePublicSite(
  wantPreview: boolean
): Promise<HydratedPublicPayload | null> {
  if (!isFirebaseConfigured()) return null;

  if (wantPreview) {
    const preview = await fetchAdminPreviewPayload().catch(() => null);
    if (preview) return preview;
  }

  const db = getFirebaseDb();
  const snap = await getDoc(
    doc(db, "tenants", TENANT_ID, "public_projection", "live")
  );
  if (!snap.exists()) return null;

  const raw = snap.data() as Record<string, unknown>;
  const parsed = PublicSiteDataSchema.safeParse(raw);
  if (!parsed.success) return null;

  const seoParsed = z.array(SeoRouteDocSchema).safeParse(raw.seoRoutes ?? []);

  return {
    data: parsed.data,
    seoRoutes: seoParsed.success ? seoParsed.data : [],
    isPreview: false,
  };
}