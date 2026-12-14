import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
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
  type TenantDoc,
} from "../config/cmsSchema";
import {
  PublicSiteDataSchema,
  VALID_PUBLIC_PATHS,
  type PublicRoutePath,
} from "../config/schema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";
import { listRecentAuditLogs, recordAuditLog, type AuditLogRecord } from "./auditRepo";

export interface DashboardOverviewData {
  readonly tenant: TenantDoc;
  readonly counts: {
    readonly servicesPublished: number;
    readonly servicesDraft: number;
    readonly boutiquePublished: number;
    readonly boutiqueProposed: number;
    readonly galleryPublished: number;
    readonly galleryDraft: number;
    readonly mediaTotal: number;
    readonly pagesTotal: number;
    readonly activeSocialCount: number;
  };
  readonly recentLogs: readonly AuditLogRecord[];
}

export interface PublishResult {
  readonly version: number;
  readonly publishedAt: string;
  readonly publishedServices: number;
  readonly publishedGallery: number;
}

const ROUTE_ORDER = new Map<PublicRoutePath, number>(
  VALID_PUBLIC_PATHS.map((p, idx) => [p, idx])
);

function parseDocs<T>(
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

export async function getDashboardOverview(): Promise<DashboardOverviewData> {
  const db = getFirebaseDb();
  const rootRef = doc(db, "tenants", TENANT_ID);

  const [
    tenantSnap,
    servicesSnap,
    boutiqueSnap,
    gallerySnap,
    mediaSnap,
    pagesSnap,
    recentLogs,
  ] = await Promise.all([
    getDoc(rootRef),
    getDocs(collection(rootRef, "services")),
    getDocs(collection(rootRef, "boutique_products")),
    getDocs(collection(rootRef, "gallery_items")),
    getDocs(collection(rootRef, "media")),
    getDocs(collection(rootRef, "pages")),
    listRecentAuditLogs(8),
  ]);

  if (!tenantSnap.exists()) {
    throw new Error("No se encontró el documento principal del Studio en Firestore.");
  }

  const tenant = TenantDocSchema.parse(tenantSnap.data());
  const services = parseDocs<CmsServiceDoc>(servicesSnap.docs, CmsServiceDocSchema);
  const boutique = parseDocs<CmsBoutiqueDoc>(boutiqueSnap.docs, CmsBoutiqueDocSchema);
  const gallery = parseDocs<CmsGalleryDoc>(gallerySnap.docs, CmsGalleryDocSchema);

  return {
    tenant,
    counts: {
      servicesPublished: services.filter((s) => s.status === "published" && s.isActive).length,
      servicesDraft: services.filter((s) => s.status === "draft").length,
      boutiquePublished: boutique.filter((b) => b.status === "published" && b.isActive).length,
      boutiqueProposed: boutique.filter((b) => b.commercialStatus === "proposed_research").length,
      galleryPublished: gallery.filter((g) => g.status === "published" && g.consentVerified).length,
      galleryDraft: gallery.filter((g) => g.status === "draft").length,
      mediaTotal: mediaSnap.size,
      pagesTotal: pagesSnap.size,
      activeSocialCount: tenant.socialLinks.filter((s) => s.status === "active").length,
    },
    recentLogs,
  };
}

export async function publishLiveSnapshot(actor: {
  readonly uid: string;
  readonly email: string;
}): Promise<PublishResult> {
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

  if (!tenantSnap.exists()) {
    throw new Error("No se encontró la configuración del Studio para publicar.");
  }

  const tenant = TenantDocSchema.parse(tenantSnap.data());
  const services = parseDocs<CmsServiceDoc>(servicesSnap.docs, CmsServiceDocSchema)
    .filter((s) => s.status === "published" && s.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const boutiqueProducts = parseDocs<CmsBoutiqueDoc>(
    boutiqueSnap.docs,
    CmsBoutiqueDocSchema
  )
    .filter((b) => b.status === "published" && b.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const galleryItems = parseDocs<CmsGalleryDoc>(gallerySnap.docs, CmsGalleryDocSchema)
    .filter((g) => g.status === "published" && g.consentVerified)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const mediaDocs = parseDocs<MediaDoc>(mediaSnap.docs, MediaDocSchema);
  const pages = parseDocs<PageDoc>(pagesSnap.docs, PageDocSchema);
  const seoRoutes = parseDocs<SeoRouteDoc>(seoSnap.docs, SeoRouteDocSchema);

  const instagram = tenant.socialLinks.find((s) => s.platform === "instagram");
  const boutiquePage = pages.find((p) => p.pageKey === "boutique");
  const boutiqueNotice =
    boutiquePage?.sections.statusNotice?.body ??
    "Selección de referencia en validación comercial con el Studio. Precios sugeridos sujetos a confirmación; consulta disponibilidad directamente por WhatsApp.";

  const boutiqueCategoriesMap = new Map<string, { id: string; name: string; description: string }>();
  for (const prod of boutiqueProducts) {
    if (!boutiqueCategoriesMap.has(prod.categoryId)) {
      boutiqueCategoriesMap.set(prod.categoryId, {
        id: prod.categoryId,
        name: prod.categoryName,
        description: `Artículos de ${prod.categoryName.toLowerCase()}.`,
      });
    }
  }

  const seoByKey = new Map(seoRoutes.map((s) => [s.pageKey, s]));
  const routes = pages
    .map((p) => ({
      key: p.pageKey,
      path: p.routePath,
      label: seoByKey.get(p.pageKey)?.breadcrumbName ?? p.hero.headline,
    }))
    .sort(
      (a, b) => (ROUTE_ORDER.get(a.path) ?? 99) - (ROUTE_ORDER.get(b.path) ?? 99)
    );

  // Validate core public projection contract strictly against V1 PublicSiteDataSchema
  const validatedCore = PublicSiteDataSchema.parse({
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
    routes,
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
      statusNotice: boutiqueNotice,
      categories: Array.from(boutiqueCategoriesMap.values()),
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

  const now = new Date().toISOString();
  const nextVersion = tenant.publishing.currentVersion + 1;

  const livePayload = {
    ...validatedCore,
    pages,
    seoRoutes,
    publishedAt: now,
    version: nextVersion,
  };

  const batch = writeBatch(db);
  batch.set(doc(rootRef, "public_projection", "live"), livePayload);
  batch.set(doc(rootRef, "publish_history", `v${nextVersion}`), livePayload);
  batch.update(rootRef, {
    "publishing.hasUnpublishedChanges": false,
    "publishing.lastPublishedAt": now,
    "publishing.lastPublishedBy": actor.uid,
    "publishing.currentVersion": nextVersion,
    updatedAt: now,
  });

  await batch.commit();

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "publish",
    collection: "public_projection",
    documentId: "live",
    summary: `Publicación v${nextVersion} completada (${validatedCore.services.length} servicios, ${validatedCore.galleryItems.length} trabajos en portafolio).`,
  });

  return {
    version: nextVersion,
    publishedAt: now,
    publishedServices: validatedCore.services.length,
    publishedGallery: validatedCore.galleryItems.length,
  };
}