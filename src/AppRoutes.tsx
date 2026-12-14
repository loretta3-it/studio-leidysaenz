import { lazy, Suspense } from "react";
import { Link, Outlet, Route, Routes } from "react-router";
import { PageShell } from "./components/layout/PageShell";
import {
  PublicSiteProvider,
  usePublicSite,
} from "./context/PublicSiteContext";
import { BoutiquePage } from "./pages/BoutiquePage";
import { BrowsPage } from "./pages/BrowsPage";
import { FacialWaxPage } from "./pages/FacialWaxPage";
import { ForMenPage } from "./pages/ForMenPage";
import { HomePage } from "./pages/HomePage";
import { LashesPage } from "./pages/LashesPage";
import { NotFoundPage } from "./pages/NotFoundPage";

const AdminRouter = lazy(() => import("./components/admin/AdminRouter"));

function PublicLayout() {
  const { isPreview } = usePublicSite();
  return (
    <>
      {isPreview && (
        <div
          role="status"
          className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-obsidian-ink px-4 py-2 font-sans text-xs text-travertine-bright"
        >
          <span>
            <strong>Modo Vista Previa</strong> — Solo visible para ti con tus
            cambios sin publicar.
          </span>
          <Link
            to="/admin"
            className="border border-gold-accent/60 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-gold-accent hover:bg-gold-accent hover:text-obsidian-ink"
          >
            Volver al panel
          </Link>
        </div>
      )}
      <PageShell>
        <Outlet />
      </PageShell>
    </>
  );
}

function AdminChunkFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-travertine-bright px-6">
      <p className="font-sans text-xs uppercase tracking-[0.22em] text-gold-accessible">
        Cargando panel del Studio…
      </p>
    </div>
  );
}

function AppRoutesInner() {
  // Subscribe so all public route elements reconcile in-place on live hydration
  usePublicSite();

  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<AdminChunkFallback />}>
            <AdminRouter />
          </Suspense>
        }
      />

      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/micropigmentacion-de-cejas-zipaquira"
          element={<BrowsPage />}
        />
        <Route
          path="/extensiones-de-pestanas-zipaquira"
          element={<LashesPage />}
        />
        <Route
          path="/depilacion-facial-zipaquira"
          element={<FacialWaxPage />}
        />
        <Route path="/for-men" element={<ForMenPage />} />
        <Route path="/boutique" element={<BoutiquePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function AppRoutes() {
  return (
    <PublicSiteProvider>
      <AppRoutesInner />
    </PublicSiteProvider>
  );
}