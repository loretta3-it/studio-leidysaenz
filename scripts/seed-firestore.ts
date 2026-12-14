import fs from "node:fs";
import path from "node:path";
import { cert, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import {
  CmsBoutiqueDocSchema,
  CmsGalleryDocSchema,
  CmsServiceDocSchema,
  MediaDocSchema,
  PageDocSchema,
  SeoRouteDocSchema,
  ServiceCategoryDocSchema,
  TenantDocSchema,
} from "../src/config/cmsSchema.js";
import { SiteConfigSchema } from "../src/config/schema.js";
import { getRouteSeoMetadata } from "../src/seo/routeMeta.js";
import { sanitizeSiteConfig } from "./build-public-data.js";

const TENANT_ID = "studio-leidysaenz";
const SITE_CONFIG_PATH = path.resolve(process.cwd(), "src/data/siteConfig.json");

const APPLY = process.argv.includes("--apply");
const FORCE = process.argv.includes("--force");

function buildSeedPayload() {
  const now = new Date().toISOString();
  const raw = JSON.parse(fs.readFileSync(SITE_CONFIG_PATH, "utf-8")) as unknown;
  const cfg = SiteConfigSchema.parse(raw);
  const publicSnapshot = sanitizeSiteConfig(raw);

  const tenantDoc = TenantDocSchema.parse({
    schemaVersion: "2.0.0",
    urn: "node:tenant:studio-leidysaenz",
    vertical: "beauty_personal_care",
    identity: {
      brandName: cfg.studio.brandName,
      slogan: cfg.studio.slogan,
      description:
        "Studio especializado en micropigmentación de cejas, labios (Microlips) y párpados, extensiones de pestañas, diseño facial y línea masculina For Men en Zipaquirá.",
      domain: cfg.studio.domain,
      currency: cfg.studio.currency,
      locale: "es-CO",
    },
    brand: {
      logoMediaId: "brand-logo",
      signatureMediaId: "brand-logo-firma",
      themePreset: "warm-architectural-luxury",
    },
    contact: {
      address: cfg.studio.address,
      city: "Zipaquirá",
      region: "Cundinamarca",
      countryCode: "CO",
      whatsappE164: cfg.studio.whatsappE164,
      defaultWhatsappPrefill:
        "Hola Studio Leidy Sáenz, deseo orientación para agendar una cita en Zipaquirá.",
      hours: cfg.studio.hours,
    },
    socialLinks: cfg.studio.socialLinks,
    pricing: {
      pricePrefix: "Desde",
      priceValidityLabel: cfg.studio.priceValidityLabel,
    },
    publishing: {
      hasUnpublishedChanges: false,
      lastPublishedAt: now,
      lastPublishedBy: "seed",
      currentVersion: 1,
    },
    updatedAt: now,
  });

  const categories = [
    {
      key: "brows" as const,
      name: "Micropigmentación",
      shortLabel: "Micropigmentación",
      routePath: "/micropigmentacion-de-cejas-zipaquira" as const,
      eyebrow: "Diseño de Mirada & PMU",
      description:
        "Diseño de cejas en técnica sombreado efecto polvo y pelo a pelo, junto con Microlips y delineado de párpados.",
      heroMediaId: "ed-cejas-2",
      cardMediaId: "ed-cejas",
      tone: "light" as const,
      displayOrder: 0,
      isActive: true,
      updatedAt: now,
    },
    {
      key: "lashes" as const,
      name: "Extensiones de Pestañas",
      shortLabel: "Pestañas",
      routePath: "/extensiones-de-pestanas-zipaquira" as const,
      eyebrow: "Diseño & Extensión Ocular",
      description:
        "Sets Clásica, Efecto 2D, Efecto 3D y técnicas avanzadas sujetas a valoración para realzar tu mirada con ligereza.",
      heroMediaId: "ed-pestanas-2",
      cardMediaId: "ed-pestanas",
      tone: "light" as const,
      displayOrder: 1,
      isActive: true,
      updatedAt: now,
    },
    {
      key: "facial_wax" as const,
      name: "Depilación Facial y Henna",
      shortLabel: "Depilación Facial",
      routePath: "/depilacion-facial-zipaquira" as const,
      eyebrow: "Armonía & Perfilado",
      description:
        "Depilación de cejas con toma de medidas, diseño con sombreado temporal en henna y perfilado delicado de zonas faciales.",
      heroMediaId: "ed-depilacion",
      cardMediaId: "ed-depilacion",
      tone: "light" as const,
      displayOrder: 2,
      isActive: true,
      updatedAt: now,
    },
    {
      key: "for_men" as const,
      name: "For Men",
      shortLabel: "For Men",
      routePath: "/for-men" as const,
      eyebrow: "Línea Especializada Masculina",
      description:
        "Sesiones independientes de micropigmentación capilar masculina y diseño natural en cejas y barba.",
      heroMediaId: "ed-formen-split",
      cardMediaId: "ed-formen-split",
      tone: "dark" as const,
      displayOrder: 3,
      isActive: true,
      updatedAt: now,
    },
  ].map((c) => ServiceCategoryDocSchema.parse(c));

  const services = cfg.services.map((svc, idx) =>
    CmsServiceDocSchema.parse({
      ...svc,
      displayOrder: idx,
      priceDisplayPrefix: "Desde",
      updatedAt: now,
    })
  );

  const categoryNameMap = new Map(
    cfg.boutique.categories.map((c) => [c.id, c.name])
  );
  const boutiqueProducts = cfg.boutique.products.map((prod, idx) =>
    CmsBoutiqueDocSchema.parse({
      ...prod,
      categoryName: categoryNameMap.get(prod.categoryId) ?? "Cuidado en Casa",
      displayOrder: idx,
      updatedAt: now,
    })
  );

  const mediaDocs = cfg.mediaRegistry.map((m) =>
    MediaDocSchema.parse({
      id: m.id,
      mediaType: "image",
      assetOrigin: m.assetOrigin,
      representsRealStudio: m.representsRealStudio,
      sourceType: "static_bundle",
      storagePath: null,
      downloadUrl: m.src,
      thumbnailUrl: m.src,
      alt: m.alt,
      mimeType: m.src.endsWith(".png") ? "image/png" : "image/webp",
      fileSizeBytes: 0,
      optimizationStatus: "legacy_static",
      usedBy: [],
      uploadedBy: "seed",
      createdAt: now,
    })
  );

  const galleryDocs = cfg.galleryItems.map((g, idx) =>
    CmsGalleryDocSchema.parse({
      ...g,
      mediaId: g.id,
      displayOrder: idx,
      updatedAt: now,
    })
  );

  const seoDocs = cfg.routes.map((r) => {
    const meta = getRouteSeoMetadata(r.path);
    return SeoRouteDocSchema.parse({
      pageKey: r.key,
      routePath: r.path,
      title: meta.title,
      description: meta.description,
      robots: meta.robots,
      breadcrumbName: r.label,
      updatedAt: now,
    });
  });

  const pages = [
    PageDocSchema.parse({
      pageKey: "home",
      routePath: "/",
      status: "published",
      hero: {
        eyebrow: `${cfg.studio.brandName} · Zipaquirá`,
        headline: "Belleza que resalta tu",
        headlineEmphasis: "esencia",
        subtitle:
          "Micropigmentación de cejas, labios (Microlips) y párpados, extensiones de pestañas y diseño facial en Zipaquirá.",
        primaryCtaLabel: "Agendar cita",
        secondaryCtaLabel: "Explorar servicios",
        beforeMediaId: "ed-hero-mujer-antes",
        afterMediaId: "ed-hero-mujer-despues",
        disclaimer:
          "Visual editorial de referencia · No corresponde a un trabajo real del Studio.",
      },
      sections: {
        atelier: {
          visible: true,
          eyebrow: "El Atelier · Zipaquirá",
          title: "¿Por qué elegir Studio Leidy Sáenz?",
          body: "Criterio técnico en diseño facial unido a una atención serena, transparente y cercana en cada etapa de tu visita.",
        },
        forMenBand: {
          visible: true,
          eyebrow: "FOR MEN · LÍNEA ESPECIALIZADA MASCULINA",
          title: "Definición capilar, barba y cejas con acabado natural",
        },
        boutiqueBand: {
          visible: true,
          eyebrow: "Boutique del Studio",
          title: "Cuidado diario y mantenimiento en casa",
        },
        googleReviewsBand: {
          visible: true,
          eyebrow: "Reseñas en Google",
          title: "Experiencias en Google",
        },
      },
      updatedAt: now,
    }),
    ...cfg.routes
      .filter((r) => r.key !== "home")
      .map((r) =>
        PageDocSchema.parse({
          pageKey: r.key,
          routePath: r.path,
          status: "published",
          hero: {
            eyebrow: `${r.label} · Zipaquirá`,
            headline: r.label,
            subtitle: getRouteSeoMetadata(r.path).description,
            primaryCtaLabel: "Agendar cita",
          },
          sections:
            r.key === "boutique"
              ? {
                  statusNotice: {
                    visible: true,
                    eyebrow: "Propuesta Comercial en Validación",
                    body: cfg.boutique.statusNotice,
                  },
                }
              : {},
          updatedAt: now,
        })
      ),
  ];

  return {
    tenantDoc,
    categories,
    services,
    boutiqueProducts,
    mediaDocs,
    galleryDocs,
    seoDocs,
    pages,
    publicProjection: {
      ...publicSnapshot,
      publishedAt: now,
      version: 1,
    },
  };
}

async function main(): Promise<void> {
  const payload = buildSeedPayload();

  console.log("=== Studio Leidy Sáenz — Firestore Seed Plan ===");
  console.log(`Mode: ${APPLY ? (FORCE ? "APPLY (--force)" : "APPLY (skip existing)") : "DRY-RUN (no writes)"}`);
  console.log(`- Tenant root: tenants/${TENANT_ID}`);
  console.log(`- Service categories: ${payload.categories.length}`);
  console.log(`- Services: ${payload.services.length} (${payload.publicProjection.services.length} published)`);
  console.log(`- Boutique products: ${payload.boutiqueProducts.length}`);
  console.log(`- Pages: ${payload.pages.length}`);
  console.log(`- SEO routes: ${payload.seoDocs.length}`);
  console.log(`- Media registry: ${payload.mediaDocs.length}`);
  console.log(`- Gallery items: ${payload.galleryDocs.length}`);
  console.log(`- Public projection size: ~${(JSON.stringify(payload.publicProjection).length / 1024).toFixed(1)} KB`);

  if (!APPLY) {
    console.log("\n[DRY-RUN OK] All documents passed strict Zod validation. Re-run with --apply to write to Firestore.");
    return;
  }

  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyPath || !fs.existsSync(keyPath)) {
    throw new Error("Missing GOOGLE_APPLICATION_CREDENTIALS pointing to local service account JSON.");
  }

  const serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf-8")) as ServiceAccount;
  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();
  const root = db.collection("tenants").doc(TENANT_ID);

  const writeIfAllowed = async (
    ref: FirebaseFirestore.DocumentReference,
    data: Record<string, unknown>
  ): Promise<"written" | "skipped"> => {
    if (!FORCE) {
      const snap = await ref.get();
      if (snap.exists) return "skipped";
    }
    await ref.set(data);
    return "written";
  };

  let written = 0;
  let skipped = 0;
  const track = (r: "written" | "skipped") => (r === "written" ? (written += 1) : (skipped += 1));

  track(await writeIfAllowed(root, payload.tenantDoc));
  for (const c of payload.categories) track(await writeIfAllowed(root.collection("service_categories").doc(c.key), c));
  for (const s of payload.services) track(await writeIfAllowed(root.collection("services").doc(s.id), s));
  for (const b of payload.boutiqueProducts) track(await writeIfAllowed(root.collection("boutique_products").doc(b.id), b));
  for (const p of payload.pages) track(await writeIfAllowed(root.collection("pages").doc(p.pageKey), p));
  for (const seo of payload.seoDocs) track(await writeIfAllowed(root.collection("seo_routes").doc(seo.pageKey), seo));
  for (const m of payload.mediaDocs) track(await writeIfAllowed(root.collection("media").doc(m.id), m));
  for (const g of payload.galleryDocs) track(await writeIfAllowed(root.collection("gallery_items").doc(g.id), g));
  track(await writeIfAllowed(root.collection("public_projection").doc("live"), payload.publicProjection));

  await root.collection("audit_logs").add({
    actorUid: "seed",
    actorEmail: "admin@studioleidysaenz.com",
    action: "seed",
    collection: "tenants",
    documentId: TENANT_ID,
    summary: `Migración inicial desde V1 (${written} documentos creados, ${skipped} omitidos).`,
    timestamp: new Date().toISOString(),
  });

  console.log(`\n[OK] Firestore seed complete — written: ${written}, skipped: ${skipped}.`);
}

main().catch((err: unknown) => {
  console.error("[FAIL] Seed failed:", err);
  process.exit(1);
});