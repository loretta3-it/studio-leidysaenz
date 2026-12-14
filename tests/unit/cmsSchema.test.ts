import { describe, expect, it } from "vitest";
import {
  CmsGalleryDocSchema,
  CmsServiceDocSchema,
  MediaDocSchema,
  TenantDocSchema,
} from "../../src/config/cmsSchema";

const NOW = "2026-12-13T15:00:00.000Z";

describe("Stage 4 — CMS Firestore Zod Governance", () => {
  it("blocks publishing a gallery item when consentVerified is false", () => {
    const res = CmsGalleryDocSchema.safeParse({
      id: "gal-test",
      mediaId: "gal-test",
      mediaType: "image",
      src: "/assets/gallery/test.webp",
      alt: "Resultado real de cejas en Studio Leidy Sáenz",
      stage: "after",
      categoryKeys: ["brows"],
      serviceIds: ["pmu-sombreado-polvo"],
      consentVerified: false,
      status: "published",
      displayOrder: 0,
      updatedAt: NOW,
    });
    expect(res.success).toBe(false);
  });

  it("enforces For Men independent capilar sessions and literal Segunda sesión", () => {
    const badName = CmsServiceDocSchema.safeParse({
      id: "fm-capilar-segunda-sesion",
      slug: "micropigmentacion-capilar-segunda-sesion",
      name: "Micropigmentación Capilar — Refuerzo",
      categoryKey: "for_men",
      routePath: "/for-men",
      status: "published",
      isActive: true,
      displayOrder: 1,
      pricingModel: "fixed",
      priceCop: 700000,
      displayGroup: "official_priced",
      shortDescription: "Sesión independiente capilar.",
      whatsappPrefill: "Hola Studio Leidy Sáenz.",
      updatedAt: NOW,
    });
    expect(badName.success).toBe(false);
  });

  it("rejects editorial media flagged as representsRealStudio: true", () => {
    const badMedia = MediaDocSchema.safeParse({
      id: "ed-fake",
      mediaType: "image",
      assetOrigin: "editorial_licensed",
      representsRealStudio: true,
      sourceType: "static_bundle",
      storagePath: null,
      downloadUrl: "/assets/editorial/cejas-editorial.webp",
      alt: "Editorial reference",
      mimeType: "image/webp",
      fileSizeBytes: 50000,
      optimizationStatus: "legacy_static",
      usedBy: [],
      uploadedBy: "seed",
      createdAt: NOW,
    });
    expect(badMedia.success).toBe(false);
  });

  it("validates Colombian E.164 WhatsApp format in TenantDocSchema", () => {
    const badTenant = TenantDocSchema.safeParse({
      schemaVersion: "2.0.0",
      urn: "node:tenant:studio-leidysaenz",
      vertical: "beauty_personal_care",
      identity: {
        brandName: "Studio Leidy Sáenz",
        slogan: "Belleza que resalta tu esencia",
        description: "Estudio especializado en Zipaquirá.",
        domain: "https://studioleidysaenz.com",
        currency: "COP",
        locale: "es-CO",
      },
      brand: {
        logoMediaId: "brand-logo",
        signatureMediaId: "brand-logo-firma",
        themePreset: "warm-architectural-luxury",
      },
      contact: {
        address: "Calle 3 #15-69, Zipaquirá",
        city: "Zipaquirá",
        region: "Cundinamarca",
        countryCode: "CO",
        whatsappE164: "3132953200",
        defaultWhatsappPrefill: "Hola Studio Leidy Sáenz",
        hours: [{ days: "Lunes a Viernes", hours: "10:00 am – 7:00 pm" }],
      },
      socialLinks: [],
      pricing: {
        pricePrefix: "Desde",
        priceValidityLabel: "Precios desde · Sujetos a valoración",
      },
      publishing: {
        hasUnpublishedChanges: false,
        lastPublishedAt: null,
        lastPublishedBy: null,
        currentVersion: 1,
      },
      updatedAt: NOW,
    });
    expect(badTenant.success).toBe(false);
  });
});