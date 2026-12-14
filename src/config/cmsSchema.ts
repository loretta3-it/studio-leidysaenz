import { z } from "zod";
import {
  AssetOriginSchema,
  BoutiqueCommercialStatusSchema,
  GalleryMediaTypeSchema,
  GalleryStageSchema,
  PricingModelSchema,
  PublicRoutePathSchema,
  RouteKeySchema,
  ServiceCategorySchema,
  ServiceVariantSchema,
  SocialLinkSchema,
  StudioHoursItemSchema,
} from "./schema";

export const CmsLifecycleStatusSchema = z.enum(["draft", "published", "archived"]);
export const MemberRoleSchema = z.enum(["tenant_admin", "editor", "viewer"]);

const FOR_MEN_CLOSED_PACKAGE_PATTERNS: readonly RegExp[] = [
  /programa\s+(cerrado\s+)?de\s+3\s+fases/i,
  /paquete\s+(cerrado\s+)?(de\s+)?3\s+sesiones/i,
  /plan\s+cerrado\s+capilar/i,
  /incluye\s+(las\s+)?3\s+sesiones/i,
];

export const TenantDocSchema = z.object({
  schemaVersion: z.literal("2.0.0"),
  urn: z.literal("node:tenant:studio-leidysaenz"),
  vertical: z.literal("beauty_personal_care"),
  identity: z.object({
    brandName: z.string().min(2).max(80),
    slogan: z.string().min(2).max(160),
    description: z.string().min(10).max(400),
    domain: z.string().url(),
    currency: z.literal("COP"),
    locale: z.literal("es-CO"),
  }),
  brand: z.object({
    logoMediaId: z.string().min(1),
    signatureMediaId: z.string().min(1),
    themePreset: z.literal("warm-architectural-luxury"),
  }),
  contact: z.object({
    address: z.string().min(5).max(200),
    city: z.string().min(2).max(80),
    region: z.string().min(2).max(80),
    countryCode: z.literal("CO"),
    whatsappE164: z.string().regex(/^\+57\d{10}$/, "Must be valid Colombian E.164 (+57XXXXXXXXXX)"),
    defaultWhatsappPrefill: z.string().min(5).max(280),
    hours: z.array(StudioHoursItemSchema).min(1),
  }),
  socialLinks: z.array(SocialLinkSchema).default([]),
  pricing: z.object({
    pricePrefix: z.string().min(1).max(24).default("Desde"),
    priceValidityLabel: z
      .string()
      .min(5)
      .refine((val) => !/\b20\d{2}\b/.test(val), {
        message: "priceValidityLabel must not include unverified years.",
      }),
  }),
  publishing: z.object({
    hasUnpublishedChanges: z.boolean(),
    lastPublishedAt: z.string().datetime().nullable(),
    lastPublishedBy: z.string().nullable(),
    currentVersion: z.number().int().nonnegative(),
  }),
  updatedAt: z.string().datetime(),
});

export const ServiceCategoryDocSchema = z.object({
  key: ServiceCategorySchema,
  name: z.string().min(2).max(80),
  shortLabel: z.string().min(2).max(40),
  routePath: PublicRoutePathSchema,
  eyebrow: z.string().min(2).max(80),
  description: z.string().min(10).max(320),
  heroMediaId: z.string().min(1),
  cardMediaId: z.string().min(1),
  tone: z.enum(["light", "dark"]),
  displayOrder: z.number().int().nonnegative(),
  isActive: z.boolean(),
  updatedAt: z.string().datetime(),
});

export const CmsServiceDocSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(2).max(120),
    categoryKey: ServiceCategorySchema,
    routePath: PublicRoutePathSchema.optional(),
    status: CmsLifecycleStatusSchema,
    isActive: z.boolean(),
    displayOrder: z.number().int().nonnegative(),
    pricingModel: PricingModelSchema,
    priceCop: z.number().int().positive().nullable(),
    priceDisplayPrefix: z.string().min(1).max(20).default("Desde"),
    displayGroup: z.enum(["official_priced", "consult_only"]),
    isMaintenance: z.boolean().default(false),
    shortDescription: z.string().min(5).max(320),
    benefits: z.array(z.string().min(2).max(140)).max(5).optional(),
    processSummary: z.string().max(400).optional(),
    durationLabel: z.string().max(40).optional(),
    includes: z.array(z.string().min(1)).optional(),
    touchupVariant: ServiceVariantSchema.optional(),
    mediaId: z.string().min(1).optional(),
    whatsappPrefill: z.string().min(5).max(280),
    updatedAt: z.string().datetime(),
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

    if (svc.status !== "published" && svc.isActive) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isActive"],
        message: `Non-published service "${svc.id}" must set isActive: false.`,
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
            message: `For Men item "${svc.id}" cannot bundle Capilar into a closed multi-session package.`,
          });
        }
      }
    }
  });

export const CmsBoutiqueDocSchema = z
  .object({
    id: z.string().min(1),
    categoryId: z.string().min(1),
    categoryName: z.string().min(2).max(80),
    name: z.string().min(2).max(120),
    description: z.string().min(5).max(320),
    commercialStatus: BoutiqueCommercialStatusSchema,
    status: CmsLifecycleStatusSchema,
    isActive: z.boolean(),
    priceCop: z.number().int().positive(),
    mediaId: z.string().min(1).optional(),
    whatsappPrefill: z.string().min(5).max(280),
    displayOrder: z.number().int().nonnegative(),
    updatedAt: z.string().datetime(),
  })
  .superRefine((item, ctx) => {
    if (item.status !== "published" && item.isActive) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isActive"],
        message: `Non-published boutique item "${item.id}" must set isActive: false.`,
      });
    }
  });

export const PageSectionBlockSchema = z.object({
  visible: z.boolean(),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(160).optional(),
  body: z.string().max(600).optional(),
  items: z
    .array(
      z.object({
        numeral: z.string().max(10).optional(),
        title: z.string().min(1).max(120),
        description: z.string().min(1).max(360),
      })
    )
    .optional(),
});

export const PageDocSchema = z.object({
  pageKey: RouteKeySchema,
  routePath: PublicRoutePathSchema,
  status: z.enum(["draft", "published"]),
  hero: z.object({
    eyebrow: z.string().min(2).max(100),
    headline: z.string().min(2).max(140),
    headlineEmphasis: z.string().max(60).optional(),
    subtitle: z.string().min(10).max(320),
    primaryCtaLabel: z.string().min(2).max(50),
    secondaryCtaLabel: z.string().max(50).optional(),
    beforeMediaId: z.string().optional(),
    afterMediaId: z.string().optional(),
    mediaId: z.string().optional(),
    disclaimer: z.string().max(220).optional(),
  }),
  sections: z.record(z.string(), PageSectionBlockSchema),
  updatedAt: z.string().datetime(),
});

export const SeoRouteDocSchema = z.object({
  pageKey: RouteKeySchema,
  routePath: PublicRoutePathSchema,
  title: z.string().min(15).max(80),
  description: z.string().min(40).max(180),
  ogImageMediaId: z.string().optional(),
  robots: z.enum(["index, follow", "noindex, follow"]),
  breadcrumbName: z.string().min(2).max(60),
  updatedAt: z.string().datetime(),
});

export const CmsGalleryDocSchema = z
  .object({
    id: z.string().min(1),
    mediaId: z.string().min(1),
    mediaType: GalleryMediaTypeSchema,
    src: z.string().min(1),
    thumbnailSrc: z.string().optional(),
    alt: z.string().min(10).max(240),
    stage: GalleryStageSchema,
    categoryKeys: z.array(ServiceCategorySchema).min(1),
    serviceIds: z.array(z.string()),
    consentVerified: z.boolean(),
    status: CmsLifecycleStatusSchema,
    displayOrder: z.number().int().nonnegative(),
    updatedAt: z.string().datetime(),
  })
  .superRefine((item, ctx) => {
    if (item.status === "published" && !item.consentVerified) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["consentVerified"],
        message: `Gallery item "${item.id}" cannot be published without consentVerified: true.`,
      });
    }
  });

export const MediaDocSchema = z
  .object({
    id: z.string().min(1),
    mediaType: GalleryMediaTypeSchema,
    assetOrigin: AssetOriginSchema,
    representsRealStudio: z.boolean(),
    sourceType: z.enum(["static_bundle", "firebase_storage"]),
    storagePath: z.string().nullable(),
    thumbnailStoragePath: z.string().nullable().optional(),
    downloadUrl: z.string().min(1),
    thumbnailUrl: z.string().nullable().optional(),
    alt: z.string().min(5).max(240),
    mimeType: z.string().min(3),
    fileSizeBytes: z.number().int().nonnegative(),
    originalSizeBytes: z.number().int().nonnegative().optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    durationSeconds: z.number().nonnegative().optional(),
    optimizationStatus: z.enum(["optimized", "passthrough_video", "legacy_static"]),
    sha256Hash: z.string().optional(),
    usedBy: z.array(z.string()),
    uploadedBy: z.string().min(1),
    createdAt: z.string().datetime(),
  })
  .superRefine((asset, ctx) => {
    if (asset.assetOrigin === "editorial_licensed" && asset.representsRealStudio) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["representsRealStudio"],
        message: `Editorial asset "${asset.id}" cannot set representsRealStudio: true.`,
      });
    }
  });

export const MemberDocSchema = z.object({
  uid: z.string().min(1),
  email: z.string().email(),
  displayName: z.string().min(2).max(80),
  tenantId: z.literal("studio-leidysaenz"),
  role: MemberRoleSchema,
  capabilities: z.array(z.string().min(3)).min(1),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
});

export const AuditLogDocSchema = z.object({
  actorUid: z.string().min(1),
  actorEmail: z.string().email(),
  action: z.enum(["create", "update", "delete", "publish", "media_upload", "seed"]),
  collection: z.string().min(1),
  documentId: z.string().min(1),
  summary: z.string().min(3).max(240),
  timestamp: z.string().datetime(),
});

export type TenantDoc = z.infer<typeof TenantDocSchema>;
export type ServiceCategoryDoc = z.infer<typeof ServiceCategoryDocSchema>;
export type CmsServiceDoc = z.infer<typeof CmsServiceDocSchema>;
export type CmsBoutiqueDoc = z.infer<typeof CmsBoutiqueDocSchema>;
export type PageDoc = z.infer<typeof PageDocSchema>;
export type SeoRouteDoc = z.infer<typeof SeoRouteDocSchema>;
export type CmsGalleryDoc = z.infer<typeof CmsGalleryDocSchema>;
export type MediaDoc = z.infer<typeof MediaDocSchema>;
export type MemberDoc = z.infer<typeof MemberDocSchema>;
export type AuditLogDoc = z.infer<typeof AuditLogDocSchema>;