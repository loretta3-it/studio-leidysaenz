import { z } from "zod";

export const ALLOWED_WHATSAPP_E164 = "+573132953200" as const;

export const VALID_PUBLIC_PATHS = [
  "/",
  "/micropigmentacion-de-cejas-zipaquira",
  "/extensiones-de-pestanas-zipaquira",
  "/depilacion-facial-zipaquira",
  "/for-men",
  "/boutique",
] as const;

export const PublicRoutePathSchema = z.enum(VALID_PUBLIC_PATHS);

export const RouteKeySchema = z.enum([
  "home",
  "brows",
  "lashes",
  "facial_wax",
  "for_men",
  "boutique",
]);

export const ServiceCategorySchema = z.enum([
  "brows",
  "lashes",
  "facial_wax",
  "for_men",
]);

export const CategoryKeySchema = ServiceCategorySchema;

export const LifecycleStatusSchema = z.enum(["published", "draft"]);
export const PricingModelSchema = z.enum(["fixed", "consult"]);
export const DisplayGroupSchema = z.enum(["official_priced", "consult_only"]);
export const BoutiqueCommercialStatusSchema = z.enum([
  "proposed_research",
  "confirmed_by_client",
]);
export const AssetOriginSchema = z.enum([
  "brand_official",
  "studio_real",
  "editorial_licensed",
  "client_authorized",
]);

export const GalleryMediaTypeSchema = z.enum(["image", "video"]);

export const GalleryStageSchema = z.enum([
  "before",
  "after",
  "before_after",
  "healed",
  "process",
  "editorial",
]);

export const GalleryItemSchema = z.object({
  id: z.string().min(1),
  mediaType: GalleryMediaTypeSchema,
  src: z.string().min(1),
  alt: z.string().min(1),
  stage: GalleryStageSchema,
  serviceIds: z.array(z.string()),
  categoryKeys: z.array(CategoryKeySchema),
  consentVerified: z.boolean(),
  status: LifecycleStatusSchema,
});

export const SocialPlatformSchema = z.enum([
  "instagram",
  "pinterest",
  "tiktok",
  "facebook",
  "youtube",
  "google",
]);

export const SocialLinkSchema = z.object({
  platform: SocialPlatformSchema,
  label: z.string().min(1),
  handle: z.string().min(1),
  url: z.string().url().optional(),
  status: z.enum(["active", "planned"]),
});

export const StudioHoursItemSchema = z.object({
  days: z.string().min(1),
  hours: z.string().min(1),
});

export const StudioInfoSchema = z.object({
  brandName: z.literal("Studio Leidy Sáenz"),
  slogan: z.literal("Belleza que resalta tu esencia"),
  domain: z.literal("https://studioleidysaenz.com"),
  currency: z.literal("COP"),
  address: z.literal("Calle 3 #15-69, Zipaquirá, Cundinamarca, Colombia"),
  hours: z.array(StudioHoursItemSchema).min(1),
  whatsappE164: z.literal(ALLOWED_WHATSAPP_E164),
  instagramHandle: z.literal("@studio.leidysaenz"),
  instagramUrl: z.literal("https://www.instagram.com/studio.leidysaenz/"),
  priceValidityLabel: z
    .string()
    .min(5)
    .refine((val) => !/\b20\d{2}\b/.test(val), {
      message: "priceValidityLabel must not include unverified dates or years.",
    }),
  socialLinks: z.array(SocialLinkSchema).default([]),
});

export const RouteItemSchema = z.object({
  key: RouteKeySchema,
  path: PublicRoutePathSchema,
  label: z.string().min(1),
});

export const MediaAssetSchema = z
  .object({
    id: z.string().min(1),
    src: z.string().startsWith("/"),
    alt: z.string().min(1),
    assetOrigin: AssetOriginSchema,
    representsRealStudio: z.boolean(),
  })
  .superRefine((asset, ctx) => {
    if (
      asset.assetOrigin === "editorial_licensed" &&
      asset.representsRealStudio
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["representsRealStudio"],
        message: `Editorial asset "${asset.id}" cannot set representsRealStudio: true.`,
      });
    }
  });

export const ServiceVariantSchema = z.object({
  label: z.string().min(1),
  priceCop: z.number().int().positive(),
});

const FOR_MEN_CLOSED_PACKAGE_PATTERNS: readonly RegExp[] = [
  /programa\s+(cerrado\s+)?de\s+3\s+fases/i,
  /paquete\s+(cerrado\s+)?(de\s+)?3\s+sesiones/i,
  /plan\s+cerrado\s+capilar/i,
  /incluye\s+(las\s+)?3\s+sesiones/i,
];

export const ServiceItemSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    categoryKey: ServiceCategorySchema,
    routePath: PublicRoutePathSchema.optional(),
    status: LifecycleStatusSchema,
    isActive: z.boolean(),
    pricingModel: PricingModelSchema,
    priceCop: z.number().int().positive().nullable(),
    displayGroup: DisplayGroupSchema,
    isMaintenance: z.boolean().default(false),
    shortDescription: z.string().min(1),
    includes: z.array(z.string().min(1)).optional(),
    touchupVariant: ServiceVariantSchema.optional(),
    mediaId: z.string().min(1).optional(),
    whatsappPrefill: z.string().min(1).max(280),
  })
  .superRefine((svc, ctx) => {
    if (svc.pricingModel === "fixed") {
      if (typeof svc.priceCop !== "number" || svc.priceCop <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["priceCop"],
          message: `Fixed service "${svc.id}" requires priceCop > 0.`,
        });
      }
      if (svc.displayGroup !== "official_priced") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["displayGroup"],
          message: `Fixed service "${svc.id}" requires displayGroup "official_priced".`,
        });
      }
    }

    if (svc.pricingModel === "consult") {
      if (svc.priceCop !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["priceCop"],
          message: `Consult service "${svc.id}" requires priceCop: null.`,
        });
      }
      if (svc.displayGroup !== "consult_only") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["displayGroup"],
          message: `Consult service "${svc.id}" requires displayGroup "consult_only".`,
        });
      }
    }

    // Governance lock: Microlips price discrepancy (COP $300k vs $350k) must never publish a fixed price without sign-off
    if (
      svc.id === "pmu-microlips" &&
      (svc.pricingModel !== "consult" || svc.priceCop !== null)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["priceCop"],
        message: `"pmu-microlips" must remain pricingModel: "consult" and priceCop: null until price discrepancy is resolved.`,
      });
    }

    if (svc.status === "draft" && svc.isActive) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isActive"],
        message: `Draft service "${svc.id}" must keep isActive: false.`,
      });
    }

    if (svc.status === "published" && !svc.routePath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routePath"],
        message: `Published service "${svc.id}" requires routePath.`,
      });
    }

    if (
      svc.id === "fm-capilar-segunda-sesion" &&
      !svc.name.includes("Segunda sesión")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["name"],
        message: `"fm-capilar-segunda-sesion" must literally preserve "Segunda sesión".`,
      });
    }

    if (svc.categoryKey === "for_men") {
      const combined = [
        svc.name,
        svc.shortDescription,
        ...(svc.includes ?? []),
        svc.whatsappPrefill,
      ].join(" ");

      for (const rx of FOR_MEN_CLOSED_PACKAGE_PATTERNS) {
        if (rx.test(combined)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["shortDescription"],
            message: `For Men item "${svc.id}" cannot package Capilar as a closed multi-session bundle.`,
          });
        }
      }
    }
  });

export const BoutiqueCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
});

export const BoutiqueItemSchema = z
  .object({
    id: z.string().min(1),
    categoryId: z.string().min(1),
    name: z.string().min(1),
    commercialStatus: BoutiqueCommercialStatusSchema,
    status: LifecycleStatusSchema,
    isActive: z.boolean(),
    priceCop: z.number().int().positive(),
    description: z.string().min(1),
    mediaId: z.string().min(1).optional(),
    whatsappPrefill: z.string().min(1).max(280),
  })
  .superRefine((item, ctx) => {
    if (item.status === "draft" && item.isActive) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isActive"],
        message: `Draft boutique item "${item.id}" must keep isActive: false.`,
      });
    }
  });

export const BoutiqueSectionSchema = z.object({
  routePath: z.literal("/boutique"),
  statusNotice: z.string().min(10),
  categories: z.array(BoutiqueCategorySchema).min(1),
  products: z.array(BoutiqueItemSchema).min(1),
});

export const SiteConfigSchema = z
  .object({
    schemaVersion: z.literal("1.0.0"),
    studio: StudioInfoSchema,
    routes: z.array(RouteItemSchema).length(6),
    mediaRegistry: z.array(MediaAssetSchema).min(1),
    services: z.array(ServiceItemSchema).length(27),
    boutique: BoutiqueSectionSchema,
    galleryItems: z.array(GalleryItemSchema).default([]),
  })
  .superRefine((cfg, ctx) => {
    const seenPaths = new Set<string>();
    for (const [idx, route] of cfg.routes.entries()) {
      if (seenPaths.has(route.path)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["routes", idx, "path"],
          message: `Duplicate route path "${route.path}".`,
        });
      }
      seenPaths.add(route.path);
    }

    const hasSegundaSesion = cfg.services.some(
      (s) => s.id === "fm-capilar-segunda-sesion",
    );
    if (!hasSegundaSesion) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["services"],
        message: `Missing required For Men item "fm-capilar-segunda-sesion".`,
      });
    }
  });

export const PublicSiteDataSchema = z.object({
  schemaVersion: z.literal("1.0.0"),
  studio: StudioInfoSchema,
  routes: z.array(RouteItemSchema).length(6),
  mediaRegistry: z.array(MediaAssetSchema).min(1),
  services: z.array(
    ServiceItemSchema.refine(
      (s) => s.status === "published" && s.isActive === true,
      { message: "Inactive or draft service leaked into PublicSiteData." },
    ),
  ),
  boutique: z.object({
    routePath: z.literal("/boutique"),
    statusNotice: z.string().min(10),
    categories: z.array(BoutiqueCategorySchema).min(1),
    products: z.array(
      BoutiqueItemSchema.refine(
        (p) => p.status === "published" && p.isActive === true,
        {
          message:
            "Inactive or draft boutique item leaked into PublicSiteData.",
        },
      ),
    ),
  }),
  galleryItems: z.array(
    GalleryItemSchema.refine(
      (g) => g.status === "published" && g.consentVerified === true,
      {
        message:
          "Draft or unconsented gallery item leaked into PublicSiteData.",
      },
    ),
  ),
});

export type PublicRoutePath = z.infer<typeof PublicRoutePathSchema>;
export type RouteKey = z.infer<typeof RouteKeySchema>;
export type ServiceCategory = z.infer<typeof ServiceCategorySchema>;
export type CategoryKey = z.infer<typeof CategoryKeySchema>;
export type LifecycleStatus = z.infer<typeof LifecycleStatusSchema>;
export type PricingModel = z.infer<typeof PricingModelSchema>;
export type DisplayGroup = z.infer<typeof DisplayGroupSchema>;
export type BoutiqueCommercialStatus = z.infer<
  typeof BoutiqueCommercialStatusSchema
>;
export type AssetOrigin = z.infer<typeof AssetOriginSchema>;
export type GalleryMediaType = z.infer<typeof GalleryMediaTypeSchema>;
export type GalleryStage = z.infer<typeof GalleryStageSchema>;
export type GalleryItem = z.infer<typeof GalleryItemSchema>;
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;
export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type StudioInfo = z.infer<typeof StudioInfoSchema>;
export type RouteItem = z.infer<typeof RouteItemSchema>;
export type MediaAsset = z.infer<typeof MediaAssetSchema>;
export type ServiceVariant = z.infer<typeof ServiceVariantSchema>;
export type ServiceItem = z.infer<typeof ServiceItemSchema>;
export type BoutiqueCategory = z.infer<typeof BoutiqueCategorySchema>;
export type BoutiqueItem = z.infer<typeof BoutiqueItemSchema>;
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
export type PublicSiteData = z.infer<typeof PublicSiteDataSchema>;