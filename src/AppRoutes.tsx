import { Route, Routes } from "react-router";
import { PageShell } from "./components/layout/PageShell";
import { BoutiquePage } from "./pages/BoutiquePage";
import { BrowsPage } from "./pages/BrowsPage";
import { FacialWaxPage } from "./pages/FacialWaxPage";
import { ForMenPage } from "./pages/ForMenPage";
import { HomePage } from "./pages/HomePage";
import { LashesPage } from "./pages/LashesPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function AppRoutes() {
  return (
    <PageShell>
      <Routes>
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
      </Routes>
    </PageShell>
  );
}