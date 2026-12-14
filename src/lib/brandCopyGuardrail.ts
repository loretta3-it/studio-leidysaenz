export interface BrandCopyWarning {
  readonly term: string;
  readonly reason: string;
  readonly suggestion: string;
}

interface GuardrailRule {
  readonly pattern: RegExp;
  readonly label: string;
  readonly reason: string;
  readonly suggestion: string;
}

const GUARDRAIL_RULES: readonly GuardrailRule[] = [
  {
    pattern: /\bcl[ií]nic[ao]s?\b/i,
    label: "clínica / clínico",
    reason:
      "Evita lenguaje médico u hospitalario; protege el posicionamiento del Studio y reduce rechazos en anuncios.",
    suggestion:
      'Usa "del Studio", "especializado" o "trabajo real del Studio".',
  },
  {
    pattern: /\bdiagn[oó]stic[ao]s?\b/i,
    label: "diagnóstico",
    reason: "Implica acto médico o dermatológico.",
    suggestion: 'Usa "valoración personalizada" o "diseño con medidas".',
  },
  {
    pattern: /\bpacientes?\b/i,
    label: "paciente",
    reason: "Lenguaje hospitalario ajeno a un atelier de belleza.",
    suggestion: 'Usa "clienta", "cliente" o "persona".',
  },
  {
    pattern: /\bt[oó]pic[ao]s?\b/i,
    label: "tópico",
    reason: "Vocabulario farmacéutico impropio de cuidado cosmético.",
    suggestion: 'Usa "cosmético" o "de aplicación externa".',
  },
  {
    pattern: /\bdomiciliari[ao]s?\b/i,
    label: "domiciliario",
    reason: "Suena clínico/asistencial.",
    suggestion: 'Usa "cuidado diario en casa".',
  },
  {
    pattern: /\bterap[eé]utic[ao]s?\b/i,
    label: "terapéutico",
    reason: "Sugiere tratamiento de salud habilitado.",
    suggestion: 'Usa "estético", "cosmético" o "especializado".',
  },
  {
    pattern: /\b(garantizad[ao]s?|100%\s*indolor[ao]|resultados?\s+asegurados?)\b/i,
    label: "promesa absoluta / garantía",
    reason: "Cada piel reacciona y retiene pigmento de manera distinta.",
    suggestion:
      'Usa "acabado natural adaptado a tu piel" o "sujeto a valoración previa".',
  },
  {
    pattern: /\b(paquete\s+(cerrado\s+)?(de\s+)?3\s+sesiones|programa\s+cerrado)\b/i,
    label: "paquete cerrado de sesiones",
    reason: "For Men se ofrece por sesiones independientes, sin paquetes cerrados.",
    suggestion: 'Usa "sesiones independientes" y preserva "Segunda sesión".',
  },
];

export function checkBrandCopy(
  ...texts: readonly (string | null | undefined)[]
): readonly BrandCopyWarning[] {
  const combined = texts.filter(Boolean).join(" ").trim();
  if (!combined) return [];

  const warnings: BrandCopyWarning[] = [];
  for (const rule of GUARDRAIL_RULES) {
    if (rule.pattern.test(combined)) {
      warnings.push({
        term: rule.label,
        reason: rule.reason,
        suggestion: rule.suggestion,
      });
    }
  }
  return warnings;
}