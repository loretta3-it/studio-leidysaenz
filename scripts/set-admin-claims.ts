import fs from "node:fs";
import { cert, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { MemberDocSchema } from "../src/config/cmsSchema.js";

const TENANT_ID = "studio-leidysaenz";
const ADMIN_EMAIL = "admin@studioleidysaenz.com";

async function main(): Promise<void> {
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyPath || !fs.existsSync(keyPath)) {
    throw new Error(
      'Set GOOGLE_APPLICATION_CREDENTIALS to your local service account JSON outside the repo (e.g. $env:GOOGLE_APPLICATION_CREDENTIALS="C:\\_secrets\\studio-leidysaenz-admin.json").'
    );
  }

  const serviceAccount = JSON.parse(
    fs.readFileSync(keyPath, "utf-8")
  ) as ServiceAccount;

  initializeApp({ credential: cert(serviceAccount) });

  const auth = getAuth();
  const db = getFirestore();

  const user = await auth.getUserByEmail(ADMIN_EMAIL);

  await auth.setCustomUserClaims(user.uid, {
    role: "tenant_admin",
    tenantId: TENANT_ID,
  });

  const memberDoc = MemberDocSchema.parse({
    uid: user.uid,
    email: ADMIN_EMAIL,
    displayName: "Leidy Sáenz",
    tenantId: TENANT_ID,
    role: "tenant_admin",
    capabilities: [
      "cms:dashboard:read",
      "cms:services:write",
      "cms:boutique:write",
      "cms:gallery:write",
      "cms:pages:write",
      "cms:media:write",
      "cms:profile:write",
      "cms:seo:write",
      "cms:site:publish",
      "cms:settings:read",
    ],
    isActive: true,
    createdAt: new Date().toISOString(),
  });

  await db
    .doc(`tenants/${TENANT_ID}/members/${user.uid}`)
    .set(memberDoc, { merge: true });

  console.log(
    `[OK] Provisioned tenant_admin claims & members/${user.uid} for ${ADMIN_EMAIL}.`
  );
  console.log(
    "[NOTE] User must sign out/in once (or refresh ID token) to pick up new claims."
  );
}

main().catch((err: unknown) => {
  console.error("[FAIL] set-admin-claims failed:", err);
  process.exit(1);
});