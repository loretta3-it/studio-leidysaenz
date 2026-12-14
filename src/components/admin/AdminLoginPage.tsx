import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function AdminLoginPage() {
  const { status, authError, login, requestPasswordReset, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("admin@studioleidysaenz.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const destination =
    (location.state as { from?: string } | null)?.from || "/admin";

  useEffect(() => {
    if (status === "authenticated") {
      navigate(destination, { replace: true });
    }
  }, [status, navigate, destination]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResetSent(false);
    try {
      if (resetMode) {
        await requestPasswordReset(email);
        setResetSent(true);
      } else {
        await login(email, password);
      }
    } catch {
      // Error message already exposed via AuthContext.authError
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="surface-mineral-light lighting-travertine-atelier flex min-h-screen flex-col justify-between bg-travertine px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="link-editorial-gold inline-flex items-center gap-2 pb-0.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-graphite hover:text-obsidian-ink"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Volver a studioleidysaenz.com</span>
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md border border-gold-accent/30 bg-travertine-bright p-8 shadow-atelier-warm sm:p-10">
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/brand/Logo-Firma.png"
            alt="Studio Leidy Sáenz"
            className="h-12 w-auto object-contain"
          />
          <p className="mt-5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Acceso Privado · Administración
          </p>
          <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink">
            {resetMode ? "Restablecer contraseña" : "Bienvenida al Studio"}
          </h1>
          <p className="mt-2 font-sans text-sm leading-relaxed text-graphite">
            {resetMode
              ? "Ingresa tu correo administrativo para recibir un enlace seguro de recuperación."
              : "Inicia sesión para gestionar servicios, precios, portafolio y contenidos de tu sitio web."}
          </p>
        </div>

        <hr className="divider-hairline-gold my-6" />

        {authError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 border border-red-300 bg-red-50 px-3.5 py-3 font-sans text-xs leading-relaxed text-red-900"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {resetSent && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 border border-gold-accent/40 bg-sand/70 px-3.5 py-3 font-sans text-xs leading-relaxed text-obsidian-ink"
          >
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-gold-accessible" />
            <span>
              Enviamos un enlace de recuperación a <strong>{email}</strong>.
              Revisa tu bandeja de entrada o correo no deseado.
            </span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-obsidian-ink"
            >
              Correo electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (authError) clearError();
              }}
              className="mt-2 w-full border border-gold-accent/35 bg-white px-4 py-3 font-sans text-sm text-obsidian-ink placeholder:text-graphite/50 focus:border-obsidian-ink focus:outline-none"
            />
          </div>

          {!resetMode && (
            <div>
              <label
                htmlFor="admin-password"
                className="block font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-obsidian-ink"
              >
                Contraseña
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) clearError();
                  }}
                  className="w-full border border-gold-accent/35 bg-white py-3 pr-11 pl-4 font-sans text-sm text-obsidian-ink focus:border-obsidian-ink focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-graphite hover:text-obsidian-ink"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-atelier shadow-atelier-warm flex min-h-12 w-full items-center justify-center border border-transparent bg-obsidian-ink px-6 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.18em] text-travertine-bright disabled:opacity-60"
          >
            {submitting
              ? "Procesando…"
              : resetMode
                ? "Enviar enlace de recuperación"
                : "Ingresar al panel"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setResetMode((prev) => !prev);
              setResetSent(false);
              clearError();
            }}
            className="link-editorial-gold pb-0.5 font-sans text-xs text-graphite hover:text-obsidian-ink"
          >
            {resetMode
              ? "Volver a iniciar sesión"
              : "¿Olvidaste tu contraseña?"}
          </button>
        </div>
      </main>

      <footer className="text-center font-sans text-[11px] text-graphite">
        Studio Leidy Sáenz · Zipaquirá · Acceso restringido a personal autorizado
      </footer>
    </div>
  );
}

export default AdminLoginPage;