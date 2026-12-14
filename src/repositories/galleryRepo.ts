import { collection, doc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import { CmsGalleryDocSchema, type CmsGalleryDoc } from "../config/cmsSchema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";
import { recordAuditLog } from "./auditRepo";
import { markTenantUnpublished, stripUndefined, type CmsActor } from "./repoUtils";

export async function listGalleryItems(): Promise<readonly CmsGalleryDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "tenants", TENANT_ID, "gallery_items")
  );
  const items: CmsGalleryDoc[] = [];

  for (const d of snap.docs) {
    const parsed = CmsGalleryDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function saveGalleryItem(
  draft: Omit<CmsGalleryDoc, "updatedAt">,
  actor: CmsActor,
  isNew: boolean
): Promise<CmsGalleryDoc> {
  if (draft.status === "published" && !draft.consentVerified) {
    throw new Error(
      "Debes confirmar que cuentas con autorización de uso de imagen antes de publicar este trabajo."
    );
  }

  const validated = CmsGalleryDocSchema.parse({
    ...draft,
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(
    doc(db, "tenants", TENANT_ID, "gallery_items", validated.id),
    stripUndefined(validated)
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? "create" : "update",
      collection: "gallery_items",
      documentId: validated.id,
      summary: `${isNew ? "Trabajo agregado al portafolio" : "Trabajo actualizado en portafolio"}: ${validated.alt.slice(0, 60)}.`,
    }),
  ]);

  return validated;
}

export async function archiveGalleryItem(
  item: CmsGalleryDoc,
  actor: CmsActor
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, "tenants", TENANT_ID, "gallery_items", item.id), {
    status: "archived",
    updatedAt: new Date().toISOString(),
  });

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "delete",
      collection: "gallery_items",
      documentId: item.id,
      summary: `Trabajo archivado del portafolio (${item.id}).`,
    }),
  ]);
}