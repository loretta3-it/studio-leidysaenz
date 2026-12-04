import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import { getRouteSeoMetadata } from "../../seo/routeMeta";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { StickyWhatsAppCTA } from "./StickyWhatsAppCTA";

function upsertMetaByName(name: string, content: string): void {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertMetaByProperty(property: string, content: string): void {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const meta = getRouteSeoMetadata(pathname);
    document.title = meta.title;
    upsertMetaByName("description", meta.description);
    upsertMetaByName("robots", meta.robots);
    upsertMetaByProperty("og:title", meta.title);
    upsertMetaByProperty("og:description", meta.description);
    upsertMetaByProperty("og:url", meta.canonicalUrl);
    upsertCanonical(meta.canonicalUrl);

    if (hash) {
      const target = document.getElementById(hash.replace(/^#/, ""));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export interface PageShellProps {
  readonly children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-travertine text-obsidian-ink">
      <RouteEffects />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-obsidian-ink focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-travertine"
      >
        Saltar al contenido principal
      </a>

      <Header />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <Footer />
      <StickyWhatsAppCTA />
    </div>
  );
}