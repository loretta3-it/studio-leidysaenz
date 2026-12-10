import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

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

export function StickyWhatsAppCTA() {
  const { pathname } = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const syncScroll = () => setIsVisible(window.scrollY > 420);
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => window.removeEventListener("scroll", syncScroll);
  }, []);

  const context = getContextualWhatsAppPrompt(pathname);
  const whatsappLink = buildWhatsAppLink(context.message);

  return (
    <div
      aria-hidden={!isVisible}
      className={`fixed right-6 bottom-6 z-40 hidden transition-all duration-300 md:block ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <a
        href={whatsappLink.href}
        target={whatsappLink.target}
        rel={whatsappLink.rel}
        tabIndex={isVisible ? 0 : -1}
        aria-label={`${context.label} por WhatsApp`}
        className={[
          "btn-atelier shadow-atelier-warm inline-flex items-center gap-2.5 border px-4 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] backdrop-blur-sm",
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