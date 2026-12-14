import { describe, expect, it } from "vitest";
import { checkBrandCopy } from "../../src/lib/brandCopyGuardrail";

describe("Stage 5B — Brand Copy Guardrail (Warm Architectural Luxury)", () => {
  it("flags clinical, diagnostic, pharmaceutical, and absolute-guarantee wording", () => {
    const warnings = checkBrandCopy(
      "Evidencia clínica con diagnóstico facial, bálsamo tópico domiciliario y resultado garantizado."
    );
    expect(warnings.length).toBeGreaterThanOrEqual(4);
    expect(warnings.some((w) => w.term.includes("clínica"))).toBe(true);
    expect(warnings.some((w) => w.term.includes("diagnóstico"))).toBe(true);
    expect(warnings.some((w) => w.term.includes("tópico"))).toBe(true);
  });

  it("flags closed multi-session For Men packages", () => {
    const warnings = checkBrandCopy(
      "Paquete cerrado de 3 sesiones capilares en Zipaquirá."
    );
    expect(warnings.some((w) => w.term.includes("paquete"))).toBe(true);
  });

  it("returns zero warnings for approved Studio Leidy Sáenz brand language", () => {
    const warnings = checkBrandCopy(
      "Diseño personalizado con medidas y valoración previa en nuestro Studio en Zipaquirá. Acabado natural adaptado a tu piel y bálsamo cosmético para el cuidado diario en casa."
    );
    expect(warnings).toHaveLength(0);
  });
});