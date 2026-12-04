import { useLocation } from "react-router";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

function getContextualMessage(pathname: string): {
  ariaLabel: string;
  message: string;
} {
  switch (pathname) {
    case "/for-men":
      return {
        ariaLabel: "Solicitar valoración privada For Men por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo solicitar una valoración privada para la línea For Men.",
      };
    case "/boutique":
      return {
        ariaLabel: "Consultar productos de la Boutique por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo consultar por los productos de cuidado en casa de la Boutique.",
      };
    case "/micropigmentacion-de-cejas-zipaquira":
      return {
        ariaLabel:
          "Agendar Micropigmentación de Cejas, Labios o Párpados por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo orientación sobre Micropigmentación (Cejas, Labios o Párpados) en Zipaquirá.",
      };
    case "/extensiones-de-pestanas-zipaquira":
      return {
        ariaLabel: "Agendar Extensiones de Pestañas por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo orientación para agendar Extensiones de Pestañas en Zipaquirá.",
      };
    case "/depilacion-facial-zipaquira":
      return {
        ariaLabel: "Agendar Depilación Facial o Henna por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo agendar un servicio de Depilación Facial / Diseño con Henna.",
      };
    default:
      return {
        ariaLabel: "Contactar a Studio Leidy Sáenz por WhatsApp",
        message:
          "Hola Studio Leidy Sáenz, deseo recibir información para agendar una cita en el Studio.",
      };
  }
}

export function StickyWhatsAppCTA() {
  const { pathname } = useLocation();
  const { ariaLabel, message } = getContextualMessage(pathname);
  const wa = buildWhatsAppLink(message);

  return (
    <div
      className="fixed right-4 sm:right-6 z-30"
      style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <a
        href={wa.href}
        target={wa.target}
        rel={wa.rel}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="group flex h-14 w-14 items-center justify-center rounded-full border border-gold-accent/75 bg-obsidian-ink text-travertine shadow-xl shadow-obsidian-ink/25 ring-4 ring-[#FAF7F2]/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-graphite"
      >
        <WhatsAppIcon className="h-6 w-6 text-travertine transition-transform duration-200 group-hover:scale-105" />
      </a>
    </div>
  );
}