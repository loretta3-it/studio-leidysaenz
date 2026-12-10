import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALLOWED_WHATSAPP_E164,
  PublicSiteDataSchema,
  SiteConfigSchema,
  VALID_PUBLIC_PATHS,
  type PublicSiteData,
  type SiteConfig,
} from "../../src/config/schema";
import { getPublicSiteData } from "../../src/config/publicData";
import { formatCop } from "../../src/lib/formatters";
import { buildWhatsAppLink } from "../../src/lib/whatsapp";

const SITE_CONFIG_PATH = path.resolve(
  process.cwd(),
  "src/data/siteConfig.json",
);

function loadRawSiteConfig(): unknown {
  const raw = fs.readFileSync(SITE_CONFIG_PATH, "utf-8");
  return JSON.parse(raw) as unknown;
}

function sanitizeSiteConfig(parsed: SiteConfig): PublicSiteData {
  const publishedServices = parsed.services.filter(
    (s) => s.status === "published" && s.isActive === true,
  );
  const publishedProducts = parsed.boutique.products.filter(
    (p) => p.status === "published" && p.isActive === true,
  );
  const publishedGalleryItems = parsed.galleryItems.filter(
    (g) => g.status === "published" && g.consentVerified === true,
  );

  return PublicSiteDataSchema.parse({
    schemaVersion: parsed.schemaVersion,
    studio: parsed.studio,
    routes: parsed.routes,
    mediaRegistry: parsed.mediaRegistry,
    services: publishedServices,
    boutique: {
      ...parsed.boutique,
      products: publishedProducts,
    },
    galleryItems: publishedGalleryItems,
  });
}

describe("Studio Leidy Sáenz — SiteConfig & PublicSiteData Governance (V0.4)", () => {
  it("validates siteConfig.json with 6 routes, 27 services, and 22 governed media assets", () => {
    const parsed = SiteConfigSchema.parse(loadRawSiteConfig());

    expect(parsed.studio.whatsappE164).toBe(ALLOWED_WHATSAPP_E164);
    expect(parsed.routes).toHaveLength(6);
    expect(parsed.routes.map((r) => r.path)).toEqual([...VALID_PUBLIC_PATHS]);
    expect(parsed.services).toHaveLength(27);
    expect(parsed.mediaRegistry).toHaveLength(22);

    const requiredV04EditorialIds = [
      "ed-hero-mujer-antes",
      "ed-hero-mujer-despues",
      "ed-formen-split",
    ] as const;

    for (const id of requiredV04EditorialIds) {
      const asset = parsed.mediaRegistry.find((m) => m.id === id);
      expect(asset, `Expected media asset "${id}" to exist`).toBeDefined();
      expect(asset?.assetOrigin).toBe("editorial_licensed");
      expect(asset?.representsRealStudio).toBe(false);
      expect(asset?.src.endsWith(".webp")).toBe(true);
    }
  });

  it("publishes exactly 24 active services and excludes the 3 draft items from PublicSiteData", () => {
    const parsed = SiteConfigSchema.parse(loadRawSiteConfig());
    const draftServices = parsed.services.filter((s) => s.status === "draft");
    expect(draftServices).toHaveLength(3);

    const publicData = getPublicSiteData();
    expect(publicData.services).toHaveLength(24);
    expect(
      publicData.services.every(
        (s) => s.status === "published" && s.isActive === true,
      ),
    ).toBe(true);

    for (const draft of draftServices) {
      expect(
        publicData.services.some((s) => s.id === draft.id),
      ).toBe(false);
    }
  });

  it("enforces pmu-microlips price governance lock (consult + priceCop: null)", () => {
    const publicData = getPublicSiteData();
    const microlips = publicData.services.find((s) => s.id === "pmu-microlips");

    expect(microlips).toBeDefined();
    expect(microlips?.pricingModel).toBe("consult");
    expect(microlips?.priceCop).toBeNull();
    expect(microlips?.displayGroup).toBe("consult_only");
  });

  it('preserves literal "Segunda sesión" on For Men capilar progression and 5 proposed_research boutique products', () => {
    const publicData = getPublicSiteData();

    const segundaSesion = publicData.services.find(
      (s) => s.id === "fm-capilar-segunda-sesion",
    );
    expect(segundaSesion).toBeDefined();
    expect(segundaSesion?.name).toContain("Segunda sesión");

    expect(publicData.boutique.products).toHaveLength(5);
    expect(
      publicData.boutique.products.every(
        (p) => p.commercialStatus === "proposed_research",
      ),
    ).toBe(true);
  });

  it("filters out draft or unconsented galleryItems during sanitization and only publishes consented+published items", () => {
    const parsed = SiteConfigSchema.parse(loadRawSiteConfig());

    const simulatedConfig: SiteConfig = {
      ...parsed,
      galleryItems: [
        {
          id: "gal-draft-consented",
          mediaType: "image",
          src: "/assets/studio/sample-draft.webp",
          alt: "Borrador con consentimiento",
          stage: "after",
          serviceIds: ["pmu-sombreado-polvo"],
          categoryKeys: ["brows"],
          consentVerified: true,
          status: "draft",
        },
        {
          id: "gal-published-unconsented",
          mediaType: "image",
          src: "/assets/studio/sample-unconsented.webp",
          alt: "Publicado sin consentimiento verificado",
          stage: "before_after",
          serviceIds: ["pmu-pelo-a-pelo"],
          categoryKeys: ["brows"],
          consentVerified: false,
          status: "published",
        },
        {
          id: "gal-valid-published-consented",
          mediaType: "image",
          src: "/assets/studio/sample-approved.webp",
          alt: "Resultado cicatrizado con consentimiento verificado",
          stage: "healed",
          serviceIds: ["pmu-sombreado-polvo"],
          categoryKeys: ["brows"],
          consentVerified: true,
          status: "published",
        },
      ],
    };

    const sanitized = sanitizeSiteConfig(simulatedConfig);

    expect(sanitized.galleryItems).toHaveLength(1);
    expect(sanitized.galleryItems[0]?.id).toBe(
      "gal-valid-published-consented",
    );
  });

  it("formats COP currency cleanly and builds governed WhatsApp links to +573132953200", () => {
    const formatted = formatCop(300000);
    expect(formatted).toMatch(/300[.,]000/);

    const link = buildWhatsAppLink("Hola Studio Leidy Sáenz");
    expect(link.href).toContain("573132953200");
    expect(link.href).toContain(encodeURIComponent("Hola Studio Leidy Sáenz"));
    expect(link.target).toBe("_blank");
    expect(link.rel).toContain("noopener");
  });
});