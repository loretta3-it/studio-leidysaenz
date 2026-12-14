import { MemberDocSchema, type MemberDoc } from "../config/cmsSchema";
import { TENANT_ID } from "./firebase";

export interface AdminAccessResult {
  readonly authorized: boolean;
  readonly member: MemberDoc | null;
  readonly reason: string | null;
}

export function evaluateAdminAccess(
  claims: Record<string, unknown> | null | undefined,
  rawMemberData: unknown
): AdminAccessResult {
  if (!claims) {
    return {
      authorized: false,
      member: null,
      reason: "No se pudieron verificar los permisos de la sesión.",
    };
  }

  if (claims.tenantId !== TENANT_ID || claims.role !== "tenant_admin") {
    return {
      authorized: false,
      member: null,
      reason:
        "Esta cuenta no tiene permisos administrativos para Studio Leidy Sáenz.",
    };
  }

  const parsedMember = MemberDocSchema.safeParse(rawMemberData);
  if (!parsedMember.success) {
    return {
      authorized: false,
      member: null,
      reason: "No se encontró un perfil de acceso válido en el Studio.",
    };
  }

  if (!parsedMember.data.isActive) {
    return {
      authorized: false,
      member: null,
      reason: "Este usuario administrativo se encuentra desactivado.",
    };
  }

  return {
    authorized: true,
    member: parsedMember.data,
    reason: null,
  };
}