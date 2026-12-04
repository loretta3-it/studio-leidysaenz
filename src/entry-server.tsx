import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { AppRoutes } from "./AppRoutes";
import { getRouteSeoMetadata, type RouteSeoMetadata } from "./seo/routeMeta";

export interface PrerenderResult {
  readonly appHtml: string;
  readonly seo: RouteSeoMetadata;
}

export function renderRoute(urlPath: string): PrerenderResult {
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={urlPath}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>
  );

  const seo = getRouteSeoMetadata(urlPath);
  return { appHtml, seo };
}