import { Link } from "react-router";
import { buildWhatsAppLink } from "../lib/whatsapp";

export function NotFoundPage() {
  const wa = buildWhatsAppLink(
    "Hola Studio Leidy Sáenz, necesito ayuda para encontrar información sobre un servicio."
  );

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 sm:px-6 text-center space-y-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-accessible">
        Error 404
      </p>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian-ink">
        Esta página no está disponible
      </h1>
      <p className="text-sm sm:text-base text-graphite leading-relaxed">
        El enlace que buscabas pudo haber cambiado o no existe. Puedes regresar
        al inicio de Studio Leidy Sáenz o escribirnos directamente por WhatsApp.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center bg-obsidian-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-travertine hover:bg-graphite transition-colors"
        >
          Volver al Inicio
        </Link>
        <a
          href={wa.href}
          target={wa.target}
          rel={wa.rel}
          className="inline-flex min-h-11 items-center justify-center border border-obsidian-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian-ink hover:bg-sand transition-colors"
        >
          Consultar por WhatsApp
        </a>
      </div>
    </section>
  );
}