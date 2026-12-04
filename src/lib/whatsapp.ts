import { ALLOWED_WHATSAPP_E164 } from "../config/schema";

export const MAX_WHATSAPP_CHARS = 300 as const;

export interface SafeWhatsAppAnchor {
  readonly href: string;
  readonly target: "_blank";
  readonly rel: "noopener noreferrer";
}

export function buildWhatsAppLink(
  message: string,
  phoneE164: string = ALLOWED_WHATSAPP_E164
): SafeWhatsAppAnchor {
  if (phoneE164 !== ALLOWED_WHATSAPP_E164) {
    throw new Error(`Disallowed WhatsApp number: ${phoneE164}`);
  }

  const normalized = message
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    throw new Error("WhatsApp message cannot be empty.");
  }

  const bounded =
    normalized.length > MAX_WHATSAPP_CHARS
      ? normalized.slice(0, MAX_WHATSAPP_CHARS).trim()
      : normalized;

  const phoneDigits = ALLOWED_WHATSAPP_E164.replace(/^\+/, "");

  return {
    href: `https://wa.me/${phoneDigits}?text=${encodeURIComponent(bounded)}`,
    target: "_blank",
    rel: "noopener noreferrer",
  };
}