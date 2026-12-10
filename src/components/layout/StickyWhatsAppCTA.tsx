import { useLocation } from "react-router";
import { buildWhatsAppLink } from "../../lib/whatsapp";

interface ContextualPrompt {
  label: string;
  message: string;
  isDarkSurface?: boolean;
}

function getContextualWhatsAppPrompt(pathname: string): ContextualPrompt {
  switch (pathname) {
    case "/micropigmentacion-de-cejas-zipaquira":
      return {
        label: "Valoración Cejas",
        message:
          "Hola Studio Leidy Sáenz, estoy viendo Micropigmentación de Cejas y deseo agendar una valoración en Zipaquirá.",
      };
    case "/extensiones-de-pestanas-zipaquira":
      return {
        label: "Agendar Pestañas",
        message:
          "Hola Studio Leidy Sáenz, estoy viendo Extensiones de Pestañas y deseo consultar disponibilidad en Zipaquirá.",
      };
    case "/depilacion-facial-zipaquira":
      return {
        label: "Agendar Depilación",
        message:
          "Hola Studio Leidy Sáenz, deseo agendar una cita de Diseño y Depilación Facial en Zipaquirá.",
      };
    case "/for-men":
      return {
        label: "Agenda For Men",
        message:
          "Hola Studio Leidy Sáenz, estoy viendo la sección For Men y deseo agendar una cita en Zipaquirá.",
        isDarkSurface: true,
      };
    case "/boutique":
      return {
        label: "Consultar Boutique",
        message:
          "Hola Studio Leidy Sáenz, deseo consultar disponibilidad de productos de cuidado en la Boutique.",
      };
    default:
      return {
        label: "Agendar cita",
        message:
          "Hola Studio Leidy Sáenz, deseo recibir orientación personalizada y agendar una cita en Zipaquirá.",
      };
  }
}

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export function StickyWhatsAppCTA() {
  const { pathname } = useLocation();
  const context = getContextualWhatsAppPrompt(pathname);
  const whatsappLink = buildWhatsAppLink(context.message);

  return (
    <div className="fixed right-6 bottom-6 z-40 hidden md:block">
      <a
        href={whatsappLink.href}
        target={whatsappLink.target}
        rel={whatsappLink.rel}
        aria-label={`${context.label} por WhatsApp`}
        className={[
          "inline-flex items-center gap-2.5 border px-4 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] shadow-md backdrop-blur-sm transition-all duration-200",
          context.isDarkSurface
            ? "border-gold-accent/55 bg-for-men-surface/95 text-travertine hover:border-gold-accent hover:text-gold-accent"
            : "border-gold-accent/45 bg-obsidian-ink/95 text-travertine hover:border-gold-accent hover:bg-for-men-surface",
        ].join(" ")}
      >
        <WhatsAppIcon className="h-4 w-4 text-gold-accent" />
        <span>{context.label}</span>
      </a>
    </div>
  );
}

export default StickyWhatsAppCTA;