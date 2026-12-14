import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import {
  CmsBoutiqueDocSchema,
  PageDocSchema,
  type CmsBoutiqueDoc,
} from "../config/cmsSchema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";
import { recordAuditLog } from "./auditRepo";
import { markTenantUnpublished, stripUndefined, type CmsActor } from "./repoUtils";

export const BOUTIQUE_CATEGORIES = [
  { id: "cat-limpieza-pestanas", name: "Limpieza de Pestañas y Cejas" },
  { id: "cat-post-pmu", name: "Cuidado Post-Micropigmentación" },
  { id: "cat-descanso", name: "Descanso y Protección" },
] as const;

export async function listBoutiqueProducts(): Promise<readonly CmsBoutiqueDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "tenants", TENANT_ID, "boutique_products")
  );
  const items: CmsBoutiqueDoc[] = [];

  for (const d of snap.docs) {
    const parsed = CmsBoutiqueDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getBoutiqueStatusNotice(): Promise<string> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "tenants", TENANT_ID, "pages", "boutique"));
  if (!snap.exists()) return "";
  const parsed = PageDocSchema.safeParse(snap.data());
  if (!parsed.success) return "";
  return parsed.data.sections.statusNotice?.body ?? "";
}

export async function saveBoutiqueStatusNotice(
  noticeText: string,
  actor: CmsActor
): Promise<void> {
  const trimmed = noticeText.trim();
  if (trimmed.length < 10) {
    throw new Error("El aviso comercial debe tener al menos 10 caracteres.");
  }
  const db = getFirebaseDb();
  await updateDoc(doc(db, "tenants", TENANT_ID, "pages", "boutique"), {
    "sections.statusNotice.body": trimmed,
    "sections.statusNotice.visible": true,
    updatedAt: new Date().toISOString(),
  });

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "update",
      collection: "pages",
      documentId: "boutique",
      summary: "Aviso comercial de Boutique actualizado.",
    }),
  ]);
}

export async function saveBoutiqueProduct(
  draft: Omit<CmsBoutiqueDoc, "updatedAt">,
  actor: CmsActor,
  isNew: boolean
): Promise<CmsBoutiqueDoc> {
  const validated = CmsBoutiqueDocSchema.parse({
    ...draft,
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(
    doc(db, "tenants", TENANT_ID, "boutique_products", validated.id),
    stripUndefined(validated)
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? "create" : "update",
      collection: "boutique_products",
      documentId: validated.id,
      summary: `${isNew ? "Artículo Boutique creado" : "Artículo Boutique actualizado"}: ${validated.name}.`,
    }),
  ]);

  return validated;
}

export async function archiveBoutiqueProduct(
  product: CmsBoutiqueDoc,
  actor: CmsActor
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(
    doc(db, "tenants", TENANT_ID, "boutique_products", product.id),
    {
      status: "archived",
      isActive: false,
      updatedAt: new Date().toISOString(),
    }
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "delete",
      collection: "boutique_products",
      documentId: product.id,
      summary: `Artículo Boutique archivado: ${product.name}.`,
    }),
  ]);
}