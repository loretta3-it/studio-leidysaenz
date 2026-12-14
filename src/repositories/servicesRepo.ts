import { collection, doc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import { CmsServiceDocSchema, type CmsServiceDoc } from "../config/cmsSchema";
import type { PublicRoutePath, ServiceCategory } from "../config/schema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";
import { recordAuditLog } from "./auditRepo";
import { markTenantUnpublished, stripUndefined, type CmsActor } from "./repoUtils";

export const CATEGORY_ROUTE_MAP: Record<ServiceCategory, PublicRoutePath> = {
  brows: "/micropigmentacion-de-cejas-zipaquira",
  lashes: "/extensiones-de-pestanas-zipaquira",
  facial_wax: "/depilacion-facial-zipaquira",
  for_men: "/for-men",
};

export async function listServices(): Promise<readonly CmsServiceDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "tenants", TENANT_ID, "services"));
  const items: CmsServiceDoc[] = [];

  for (const d of snap.docs) {
    const parsed = CmsServiceDocSchema.safeParse(d.data());
    if (parsed.success) {
      items.push(parsed.data);
    }
  }

  return items.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function saveService(
  draft: Omit<CmsServiceDoc, "updatedAt">,
  actor: CmsActor,
  isNew: boolean
): Promise<CmsServiceDoc> {
  const validated = CmsServiceDocSchema.parse({
    ...draft,
    routePath: draft.routePath ?? CATEGORY_ROUTE_MAP[draft.categoryKey],
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(
    doc(db, "tenants", TENANT_ID, "services", validated.id),
    stripUndefined(validated)
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? "create" : "update",
      collection: "services",
      documentId: validated.id,
      summary: `${isNew ? "Servicio creado" : "Servicio actualizado"}: ${validated.name} (${validated.status}).`,
    }),
  ]);

  return validated;
}

export async function archiveService(
  service: CmsServiceDoc,
  actor: CmsActor
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, "tenants", TENANT_ID, "services", service.id), {
    status: "archived",
    isActive: false,
    updatedAt: new Date().toISOString(),
  });

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "delete",
      collection: "services",
      documentId: service.id,
      summary: `Servicio archivado: ${service.name}.`,
    }),
  ]);
}