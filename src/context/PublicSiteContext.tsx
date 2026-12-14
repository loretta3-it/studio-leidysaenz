import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router";
import { getLiveSeoRoute, setLivePublicSiteData } from "../config/publicData";

export interface PublicSiteContextValue {
  readonly hydrationRev: number;
  readonly isPreview: boolean;
}

const PublicSiteContext = createContext<PublicSiteContextValue>({
  hydrationRev: 0,
  isPreview: false,
});

export function PublicSiteProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  const { pathname, search } = useLocation();
  const [hydrationRev, setHydrationRev] = useState(0);
  const [isPreview, setIsPreview] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  const wantPreview =
    !isAdminRoute && new URLSearchParams(search).get("preview") === "1";

  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) return;
    let cancelled = false;

    import("../lib/publicHydration")
      .then(({ fetchLivePublicSite }) => fetchLivePublicSite(wantPreview))
      .then((result) => {
        if (cancelled || !result) return;
        setLivePublicSiteData(result.data, result.seoRoutes);
        setIsPreview(result.isPreview);
        setHydrationRev((prev) => prev + 1);
      })
      .catch(() => {
        // Offline or unreachable Firestore: keep static V1 baseline seamlessly
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminRoute, wantPreview]);

  // Sync dynamic CMS SEO head metadata on live public routes
  useEffect(() => {
    if (typeof document === "undefined" || isAdminRoute || hydrationRev === 0) {
      return;
    }
    const seo = getLiveSeoRoute(pathname);
    if (!seo) return;

    document.title = seo.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", seo.description);
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) robots.setAttribute("content", seo.robots);
  }, [pathname, isAdminRoute, hydrationRev]);

  const value = useMemo<PublicSiteContextValue>(
    () => ({ hydrationRev, isPreview }),
    [hydrationRev, isPreview]
  );

  return (
    <PublicSiteContext.Provider value={value}>
      {children}
    </PublicSiteContext.Provider>
  );
}

export function usePublicSite(): PublicSiteContextValue {
  return useContext(PublicSiteContext);
}