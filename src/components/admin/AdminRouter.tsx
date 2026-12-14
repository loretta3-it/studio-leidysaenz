import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AuthProvider } from "../../context/AuthContext";
import { AdminBoutiquePage } from "../../pages/admin/AdminBoutiquePage";
import { AdminMediaPage } from "../../pages/admin/AdminMediaPage";
import { AdminPagesPage } from "../../pages/admin/AdminPagesPage";
import { AdminPortfolioPage } from "../../pages/admin/AdminPortfolioPage";
import { AdminProfilePage } from "../../pages/admin/AdminProfilePage";
import { AdminSeoPage } from "../../pages/admin/AdminSeoPage";
import { AdminServicesPage } from "../../pages/admin/AdminServicesPage";
import { AdminSettingsPage } from "../../pages/admin/AdminSettingsPage";
import { AdminDashboardPage } from "./AdminDashboardPage";
import { AdminLayout } from "./AdminLayout";
import { AdminLoginPage } from "./AdminLoginPage";
import { ProtectedRoute } from "./ProtectedRoute";

function AdminSeoGuard() {
  useEffect(() => {
    document.title = "Panel Administrativo | Studio Leidy Sáenz";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
  }, []);

  return null;
}

export function AdminRouter() {
  return (
    <AuthProvider>
      <AdminSeoGuard />
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="servicios" element={<AdminServicesPage />} />
            <Route path="boutique" element={<AdminBoutiquePage />} />
            <Route path="portafolio" element={<AdminPortfolioPage />} />
            <Route path="medios" element={<AdminMediaPage />} />
            <Route path="paginas" element={<AdminPagesPage />} />
            <Route path="negocio" element={<AdminProfilePage />} />
            <Route path="seo" element={<AdminSeoPage />} />
            <Route path="ajustes" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default AdminRouter;