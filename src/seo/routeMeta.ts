import { getPublicRoutes, getPublicSiteData } from "../config/publicData";
import type { PublicRoutePath } from "../config/schema";

export interface RouteSeoMetadata {
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly robots: "index, follow" | "noindex, follow";
  readonly ogType: "website";
  readonly jsonLd: readonly Record<string, unknown>[];
}

interface RouteCopySpec {
  readonly title: string;
  readonly description: string;
  readonly breadcrumbName: string;
}

const ROUTE_COPY: Record<PublicRoutePath, RouteCopySpec> = {
  "/": {
    title: "Studio Leidy Sáenz | Micropigmentación y Pestañas en Zipaquirá",
    description:
      "Studio Leidy Sáenz en Zipaquirá (Calle 3 #15-69). Micropigmentación de cejas, labios (Microlips) y párpados, extensiones de pestañas, depilación facial y línea For Men.",
    breadcrumbName: "Inicio",
  },
  "/micropigmentacion-de-cejas-zipaquira": {
    title:
      "Micropigmentación de Cejas, Labios y Párpados en Zipaquirá | Studio Leidy Sáenz",
    description:
      "Micropigmentación en Zipaquirá: cejas efecto polvo y pelo a pelo, Micropigmentación de Labios (Microlips), Delineado de Párpados y retoques.",
    breadcrumbName: "Micropigmentación",
  },
  "/extensiones-de-pestanas-zipaquira": {
    title: "Extensiones de Pestañas en Zipaquirá | Studio Leidy Sáenz",
    description:
      "Extensiones de pestañas en Zipaquirá: técnica Clásica, Efecto 2D, Efecto 3D, retoques, retiro profesional en cabina y técnicas sujetas a valoración.",
    breadcrumbName: "Extensiones de Pestañas",
  },
  "/depilacion-facial-zipaquira": {
    title:
      "Depilación Facial y Diseño con Henna en Zipaquirá | Studio Leidy Sáenz",
    description:
      "Depilación de cejas con toma de medidas, diseño con henna y depilación facial localizada (frente, bozo y patillas) en Studio Leidy Sáenz, Zipaquirá.",
    breadcrumbName: "Depilación Facial y Henna",
  },
  "/for-men": {
    title:
      "For Men · Micropigmentación Capilar, Barba y Cejas | Studio Leidy Sáenz",
    description:
      "Línea masculina en Zipaquirá: micropigmentación capilar por sesiones independientes, densidad de barba y diseño de cejas pelo a pelo.",
    breadcrumbName: "For Men",
  },
  "/boutique": {
    title: "Boutique · Cuidado en Casa | Studio Leidy Sáenz",
    description:
      "Vitrina de referencia de artículos para el cuidado cotidiano de pestañas, cejas y post-micropigmentación en Studio Leidy Sáenz, Zipaquirá.",
    breadcrumbName: "Boutique",
  },
};

function buildBeautySalonJsonLd(): Record<string, unknown> {
  const { studio } = getPublicSiteData();

  return {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "@id": `${studio.domain}/#organization`,
    name: studio.brandName,
    slogan: studio.slogan,
    url: studio.domain,
    telephone: studio.whatsappE164,
    currenciesAccepted: studio.currency,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Calle 3 #15-69",
      addressLocality: "Zipaquirá",
      addressRegion: "Cundinamarca",
      addressCountry: "CO",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "10:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "09:00",
        closes: "15:00",
      },
    ],
    sameAs: [studio.instagramUrl],
  };
}

function buildBreadcrumbJsonLd(
  path: PublicRoutePath,
  breadcrumbName: string
): Record<string, unknown> {
  const { studio } = getPublicSiteData();
  const items: Array<Record<string, unknown>> = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Inicio",
      item: `${studio.domain}/`,
    },
  ];

  if (path !== "/") {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: breadcrumbName,
      item: `${studio.domain}${path}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}

export function getRouteSeoMetadata(pathname: string): RouteSeoMetadata {
  const { studio } = getPublicSiteData();
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  const isKnownRoute = Object.prototype.hasOwnProperty.call(
    ROUTE_COPY,
    normalizedPath
  );

  if (!isKnownRoute) {
    return {
      title: "Página no encontrada (404) | Studio Leidy Sáenz",
      description:
        "La página solicitada no existe. Regresa al inicio de Studio Leidy Sáenz en Zipaquirá o contáctanos por WhatsApp.",
      canonicalUrl: `${studio.domain}/`,
      robots: "noindex, follow",
      ogType: "website",
      jsonLd: [buildBeautySalonJsonLd()],
    };
  }

  const typedPath = normalizedPath as PublicRoutePath;
  const copy = ROUTE_COPY[typedPath];
  const canonicalUrl =
    typedPath === "/" ? `${studio.domain}/` : `${studio.domain}${typedPath}`;

  const jsonLd: Record<string, unknown>[] =
    typedPath === "/"
      ? [buildBeautySalonJsonLd(), buildBreadcrumbJsonLd("/", copy.breadcrumbName)]
      : [buildBreadcrumbJsonLd(typedPath, copy.breadcrumbName)];

  return {
    title: copy.title,
    description: copy.description,
    canonicalUrl,
    robots: "index, follow",
    ogType: "website",
    jsonLd,
  };
}

export function generateSitemapXml(): string {
  const { studio } = getPublicSiteData();
  const routes = getPublicRoutes();

  const urlEntries = routes
    .map((r) => {
      const loc = r.path === "/" ? `${studio.domain}/` : `${studio.domain}${r.path}`;
      const priority = r.path === "/" ? "1.0" : r.path === "/boutique" ? "0.7" : "0.9";
      return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
}

export function generateRobotsTxt(): string {
  const { studio } = getPublicSiteData();
  return `User-agent: *\nAllow: /\n\nSitemap: ${studio.domain}/sitemap.xml\n`;
}