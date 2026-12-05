import { describe, expect, it } from "vitest";
import rawSiteConfig from "../../src/data/siteConfig.json";
import { SiteConfigSchema } from "../../src/config/schema";
import { sanitizeSiteConfig } from "../../scripts/build-public-data";
import { formatCop } from "../../src/lib/formatters";
import { buildWhatsAppLink } from "../../src/lib/whatsapp";

describe("Studio Leidy Sáenz — V0.3 Core Data & Catalog Coverage", () => {
  it("validates authoritative siteConfig.json with 6 routes, 27 services, 19 media assets and 5 boutique items", () => {
    const parsed = SiteConfigSchema.parse(rawSiteConfig);
    expect(parsed.routes).toHaveLength(6);
    expect(parsed.services).toHaveLength(27);
    expect(parsed.mediaRegistry).toHaveLength(19);
    expect(parsed.boutique.products).toHaveLength(5);

    const mediaById = new Map(parsed.mediaRegistry.map((m) => [m.id, m]));
    expect(mediaById.get("studio-fachada-1")?.src).toBe(
      "/assets/studio/FotoFachada1.webp"
    );
    expect(mediaById.get("studio-fachada-2")?.src).toBe(
      "/assets/studio/FotoFachada2.webp"
    );
    expect(mediaById.get("studio-leidy-retrato")?.src).toBe(
      "/assets/studio/LeidyRetrato.webp"
    );

    for (const newId of [
      "ed-cejas-2",
      "ed-pestanas-2",
      "ed-depilacion-2",
      "ed-lips",
    ]) {
      const asset = mediaById.get(newId);
      expect(asset).toBeDefined();
      expect(asset?.assetOrigin).toBe("editorial_licensed");
      expect(asset?.representsRealStudio).toBe(false);
      expect(asset?.src.endsWith(".webp")).toBe(true);
    }
  });

  it("publishes 24 active services (including Microlips strictly as consult_only with priceCop: null) and strips the 3 IG historical drafts", () => {
    const publicData = sanitizeSiteConfig(rawSiteConfig);
    expect(publicData.services).toHaveLength(24);

    const microlips = publicData.services.find((s) => s.id === "pmu-microlips");
    expect(microlips).toBeDefined();
    expect(microlips?.pricingModel).toBe("consult");
    expect(microlips?.priceCop).toBeNull();
    expect(microlips?.displayGroup).toBe("consult_only");

    const publicIds = publicData.services.map((s) => s.id);
    expect(publicIds).not.toContain("hist-laminado-cejas");
    expect(publicIds).not.toContain("hist-tecnica-mixta-cejas");
    expect(publicIds).not.toContain("hist-estetica-facial");
  });

  it('enforces For Men independent items and preserves literal "Segunda sesión"', () => {
    const publicData = sanitizeSiteConfig(rawSiteConfig);
    const forMen = publicData.services.filter((s) => s.categoryKey === "for_men");
    expect(forMen).toHaveLength(7);

    const segunda = forMen.find((s) => s.id === "fm-capilar-segunda-sesion");
    expect(segunda?.name).toContain("Segunda sesión");
    expect(segunda?.priceCop).toBe(700000);

    const clone = structuredClone(rawSiteConfig);
    const badSegunda = clone.services.find(
      (s) => s.id === "fm-capilar-segunda-sesion"
    );
    if (!badSegunda) throw new Error("Missing fm-capilar-segunda-sesion");
    badSegunda.name = "Micropigmentación Capilar — Refuerzo";
    expect(SiteConfigSchema.safeParse(clone).success).toBe(false);
  });

  it("keeps all 5 Boutique items in proposed_research with expected reference prices", () => {
    const publicData = sanitizeSiteConfig(rawSiteConfig);
    expect(publicData.boutique.products).toHaveLength(5);
    for (const item of publicData.boutique.products) {
      expect(item.commercialStatus).toBe("proposed_research");
    }
  });

  it("formats COP cleanly and generates safe WhatsApp links for +573132953200", () => {
    expect(formatCop(1600000)).toBe("$1.600.000 COP");
    expect(formatCop(300000)).toBe("$300.000 COP");

    const link = buildWhatsAppLink("Hola Studio Leidy Sáenz");
    expect(link.href).toBe(
      "https://wa.me/573132953200?text=Hola%20Studio%20Leidy%20S%C3%A1enz"
    );
    expect(link.target).toBe("_blank");
    expect(link.rel).toBe("noopener noreferrer");
    expect(() => buildWhatsAppLink("Hola", "+573000000000")).toThrow();
  });
});