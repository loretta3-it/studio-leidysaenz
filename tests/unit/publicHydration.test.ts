import { afterEach, describe, expect, it } from "vitest";
import {
  getLiveSeoRoute,
  getPublicSiteData,
  resetLivePublicSiteData,
  setLivePublicSiteData,
} from "../../src/config/publicData";
import { MediaAssetSchema } from "../../src/config/schema";

describe("Stage 6 — Live Hydration & Firebase Storage Media Contract", () => {
  afterEach(() => {
    resetLivePublicSiteData();
  });

  it("accepts both relative /assets paths and HTTPS Firebase Storage URLs in MediaAssetSchema", () => {
    const localAsset = MediaAssetSchema.safeParse({
      id: "ed-local",
      src: "/assets/editorial/cejas-editorial.webp",
      alt: "Referencia editorial",
      assetOrigin: "editorial_licensed",
      representsRealStudio: false,
    });

    const storageAsset = MediaAssetSchema.safeParse({
      id: "med-storage-1",
      src: "https://firebasestorage.googleapis.com/v0/b/studio-leidysaenz.firebasestorage.app/o/test.webp?alt=media",
      alt: "Trabajo real subido desde el panel",
      assetOrigin: "client_authorized",
      representsRealStudio: true,
    });

    const insecureAsset = MediaAssetSchema.safeParse({
      id: "med-bad",
      src: "http://insecure.example.com/a.webp",
      alt: "No permitido",
      assetOrigin: "studio_real",
      representsRealStudio: true,
    });

    expect(localAsset.success).toBe(true);
    expect(storageAsset.success).toBe(true);
    expect(insecureAsset.success).toBe(false);
  });

  it("updates selectors in-place via setLivePublicSiteData and restores static baseline on reset", () => {
    const baseline = getPublicSiteData();
    const updatedSlogan = "Belleza natural que resalta tu esencia";

    setLivePublicSiteData(
      {
        ...baseline,
        studio: {
          ...baseline.studio,
          slogan: updatedSlogan,
        },
      },
      [
        {
          pageKey: "home",
          routePath: "/",
          title: "Studio Leidy Sáenz | Prueba Dinámica SEO",
          description:
            "Descripción de prueba para validar la sincronización dinámica de metadatos SEO en vivo.",
          robots: "index, follow",
          breadcrumbName: "Inicio",
          updatedAt: "2026-12-14T16:00:00.000Z",
        },
      ]
    );

    expect(getPublicSiteData().studio.slogan).toBe(updatedSlogan);
    expect(getLiveSeoRoute("/")?.title).toBe(
      "Studio Leidy Sáenz | Prueba Dinámica SEO"
    );

    resetLivePublicSiteData();
    expect(getPublicSiteData().studio.slogan).toBe(baseline.studio.slogan);
    expect(getLiveSeoRoute("/")).toBeUndefined();
  });
});