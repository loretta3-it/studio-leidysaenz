import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <div className="surface-mineral-light flex min-h-screen flex-col items-center justify-center bg-travertine-bright px-6 text-center">
        <img
          src="/assets/brand/Logo-Firma.png"
          alt="Studio Leidy Sáenz"
          className="h-11 w-auto object-contain opacity-90"
        />
        <p className="mt-6 font-sans text-xs uppercase tracking-[0.22em] text-gold-accessible">
          Verificando acceso administrativo…
        </p>
      </div>
    );
  }

  if (status !== "authenticated") {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;