import { describe, expect, it } from "vitest";
import { VALID_PUBLIC_PATHS } from "../../src/config/schema";
import {
  generateRobotsTxt,
  generateSitemapXml,
  getRouteSeoMetadata,
} from "../../src/seo/routeMeta";

describe("Studio Leidy Sáenz — V0.2 SEO, JSON-LD & Sitemap Governance", () => {
  it("provides unique titles, descriptions and canonical URLs across all 6 public routes (covering Cejas, Labios y Párpados)", () => {
    const titles = new Set<string>();
    const canonicals = new Set<string>();

    for (const route of VALID_PUBLIC_PATHS) {
      const meta = getRouteSeoMetadata(route);
      expect(meta.robots).toBe("index, follow");
      expect(meta.title.length).toBeGreaterThan(15);
      expect(meta.description.length).toBeGreaterThan(40);

      titles.add(meta.title);
      canonicals.add(meta.canonicalUrl);
    }

    const pmuMeta = getRouteSeoMetadata("/micropigmentacion-de-cejas-zipaquira");
    expect(pmuMeta.title).toContain("Labios");
    expect(pmuMeta.description).toContain("Microlips");

    expect(titles.size).toBe(6);
    expect(canonicals.size).toBe(6);
  });

  it("marks unknown / 404 routes as noindex, follow", () => {
    const notFoundMeta = getRouteSeoMetadata("/ruta-inexistente");
    expect(notFoundMeta.robots).toBe("noindex, follow");
  });

  it("excludes unverified geo coordinates, fake ratings and disputed prices from BeautySalon JSON-LD", () => {
    const homeMeta = getRouteSeoMetadata("/");
    const serializedJsonLd = JSON.stringify(homeMeta.jsonLd);

    expect(serializedJsonLd).toContain("BeautySalon");
    expect(serializedJsonLd).toContain("+573132953200");
    expect(serializedJsonLd).toContain("Calle 3 #15-69");
    expect(serializedJsonLd).not.toContain('"geo"');
    expect(serializedJsonLd).not.toContain("AggregateRating");
    expect(serializedJsonLd).not.toContain("350000");
  });

  it("generates sitemap.xml with exact 6 canonical URLs (excluding /404) and valid robots.txt", () => {
    const sitemap = generateSitemapXml();
    const locMatches = sitemap.match(/<loc>/g) ?? [];

    expect(locMatches).toHaveLength(6);
    expect(sitemap).toContain("<loc>https://studioleidysaenz.com/</loc>");
    expect(sitemap).toContain(
      "<loc>https://studioleidysaenz.com/for-men</loc>"
    );
    expect(sitemap).not.toContain("404");

    const robots = generateRobotsTxt();
    expect(robots).toContain("Sitemap: https://studioleidysaenz.com/sitemap.xml");
  });
});