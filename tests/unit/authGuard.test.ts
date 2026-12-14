import { describe, expect, it } from "vitest";
import { evaluateAdminAccess } from "../../src/lib/adminAuth";

const VALID_MEMBER = {
  uid: "9CECdpDheXXoafWoAyDprM7o0D52",
  email: "admin@studioleidysaenz.com",
  displayName: "Leidy Sáenz",
  tenantId: "studio-leidysaenz",
  role: "tenant_admin",
  capabilities: ["cms:dashboard:read", "cms:site:publish"],
  isActive: true,
  createdAt: "2026-12-13T22:45:00.000Z",
};

describe("Stage 5A — Tenant Admin Authorization Guard", () => {
  it("grants access only when tenantId claim, role claim, and active member doc all match", () => {
    const res = evaluateAdminAccess(
      { role: "tenant_admin", tenantId: "studio-leidysaenz" },
      VALID_MEMBER
    );
    expect(res.authorized).toBe(true);
    expect(res.member?.email).toBe("admin@studioleidysaenz.com");
  });

  it("denies access when tenantId belongs to a different tenant", () => {
    const res = evaluateAdminAccess(
      { role: "tenant_admin", tenantId: "aqua-travel" },
      VALID_MEMBER
    );
    expect(res.authorized).toBe(false);
    expect(res.member).toBeNull();
  });

  it("denies access when claims exist but Firestore member document is inactive", () => {
    const res = evaluateAdminAccess(
      { role: "tenant_admin", tenantId: "studio-leidysaenz" },
      { ...VALID_MEMBER, isActive: false }
    );
    expect(res.authorized).toBe(false);
  });

  it("denies access when claims are missing even if user is authenticated", () => {
    const res = evaluateAdminAccess({}, VALID_MEMBER);
    expect(res.authorized).toBe(false);
  });
});