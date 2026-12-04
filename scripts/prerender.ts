import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { VALID_PUBLIC_PATHS } from "../src/config/schema.js";
import {
  generateRobotsTxt,
  generateSitemapXml,
  type RouteSeoMetadata,
} from "../src/seo/routeMeta.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const SSR_DIR = path.join(ROOT_DIR, ".ssr");

interface ServerEntryModule {
  renderRoute: (urlPath: string) => {
    appHtml: string;
    seo: RouteSeoMetadata;
  };
}

const DRAFT_HISTORICAL_PATTERNS: readonly RegExp[] = [
  /laminado\s+de\s+cejas/i,
  /t[eé]cnica\s+mixta\s+de\s+cejas/i,
  /est[eé]tica\s+facial/i,
];

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildHeadTags(seo: RouteSeoMetadata): string {
  const jsonLdScripts = seo.jsonLd
    .map(
      (schemaObj) =>
        `<script type="application/ld+json">${JSON.stringify(schemaObj)}</script>`
    )
    .join("\n    ");

  return [
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    `<meta property="og:locale" content="es_CO" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`,
    `<meta property="og:site_name" content="Studio Leidy Sáenz" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    jsonLdScripts,
  ]
    .filter(Boolean)
    .join("\n    ");
}

function injectRouteIntoTemplate(
  templateHtml: string,
  appHtml: string,
  seo: RouteSeoMetadata
): string {
  let html = templateHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlAttr(seo.title)}</title>`
  );

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`
  );

  html = html.replace("<!--app-head-->", buildHeadTags(seo));
  html = html.replace("<!--app-html-->", appHtml);

  return html;
}

async function runPrerender(): Promise<void> {
  const templatePath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("Missing dist/index.html. Run `vite build` before prerender.");
  }

  const ssrEntryCandidates = [
    path.join(SSR_DIR, "entry-server.js"),
    path.join(SSR_DIR, "entry-server.mjs"),
  ];
  const ssrEntryPath = ssrEntryCandidates.find((p) => fs.existsSync(p));
  if (!ssrEntryPath) {
    throw new Error("Missing .ssr/entry-server.js. Run Vite SSR build first.");
  }

  const templateHtml = fs.readFileSync(templatePath, "utf-8");
  const serverModule = (await import(
    pathToFileURL(ssrEntryPath).href
  )) as ServerEntryModule;

  for (const routePath of VALID_PUBLIC_PATHS) {
    const { appHtml, seo } = serverModule.renderRoute(routePath);

    // Ensure none of the 3 historical IG draft services leak into HTML
    for (const rx of DRAFT_HISTORICAL_PATTERNS) {
      if (rx.test(appHtml)) {
        throw new Error(
          `Governance violation: draft IG service matching ${rx.toString()} leaked into ${routePath}.`
        );
      }
    }

    // Ensure disputed COP $350.000 price is never published while Microlips is consult_only
    if (/350\.000/.test(appHtml)) {
      throw new Error(
        `Governance violation: unapproved $350.000 COP price detected in ${routePath}.`
      );
    }

    const finalHtml = injectRouteIntoTemplate(templateHtml, appHtml, seo);
    const outFile =
      routePath === "/"
        ? path.join(DIST_DIR, "index.html")
        : path.join(DIST_DIR, routePath.replace(/^\/+/, ""), "index.html");

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, finalHtml, "utf-8");
  }

  const notFoundRender = serverModule.renderRoute("/404");
  const notFoundHtml = injectRouteIntoTemplate(
    templateHtml,
    notFoundRender.appHtml,
    notFoundRender.seo
  );
  fs.writeFileSync(path.join(DIST_DIR, "404.html"), notFoundHtml, "utf-8");

  fs.writeFileSync(
    path.join(DIST_DIR, "sitemap.xml"),
    generateSitemapXml(),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(DIST_DIR, "robots.txt"),
    generateRobotsTxt(),
    "utf-8"
  );

  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  console.log(
    `[OK] Prerendered ${VALID_PUBLIC_PATHS.length} public routes + 404.html + sitemap.xml + robots.txt into dist/.`
  );
}

runPrerender().catch((err) => {
  console.error("[FAIL] Prerender failed:", err);
  process.exit(1);
});