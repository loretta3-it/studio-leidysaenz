import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  MemberDocSchema,
  PageDocSchema,
  SeoRouteDocSchema,
  TenantDocSchema,
  type MemberDoc,
  type PageDoc,
  type SeoRouteDoc,
  type TenantDoc,
} from "../config/cmsSchema";
import {
  PublicSiteDataSchema,
  VALID_PUBLIC_PATHS,
  type PublicRoutePath,
} from "../config/schema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";
import { recordAuditLog } from "./auditRepo";
import { markTenantUnpublished, stripUndefined, type CmsActor } from "./repoUtils";

export interface PublishHistoryEntry {
  readonly id: string;
  readonly version: number;
  readonly publishedAt: string;
  readonly servicesCount: number;
  readonly galleryCount: number;
}

const ROUTE_ORDER = new Map<PublicRoutePath, number>(
  VALID_PUBLIC_PATHS.map((p, idx) => [p, idx])
);

export async function getTenantDoc(): Promise<TenantDoc> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "tenants", TENANT_ID));
  if (!snap.exists()) {
    throw new Error("No se encontró el perfil del Studio en Firestore.");
  }
  return TenantDocSchema.parse(snap.data());
}

export async function saveTenantProfile(
  draft: TenantDoc,
  actor: CmsActor
): Promise<TenantDoc> {
  const validated = TenantDocSchema.parse({
    ...draft,
    publishing: {
      ...draft.publishing,
      hasUnpublishedChanges: true,
    },
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(doc(db, "tenants", TENANT_ID), stripUndefined(validated));

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "update",
    collection: "tenants",
    documentId: TENANT_ID,
    summary: "Perfil del Studio, horarios o redes sociales actualizados.",
  });

  return validated;
}

export async function listPages(): Promise<readonly PageDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "tenants", TENANT_ID, "pages"));
  const items: PageDoc[] = [];

  for (const d of snap.docs) {
    const parsed = PageDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items.sort(
    (a, b) =>
      (ROUTE_ORDER.get(a.routePath) ?? 99) - (ROUTE_ORDER.get(b.routePath) ?? 99)
  );
}

export async function savePageDoc(
  draft: Omit<PageDoc, "updatedAt">,
  actor: CmsActor
): Promise<PageDoc> {
  const validated = PageDocSchema.parse({
    ...draft,
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(
    doc(db, "tenants", TENANT_ID, "pages", validated.pageKey),
    stripUndefined(validated)
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "update",
      collection: "pages",
      documentId: validated.pageKey,
      summary: `Contenido de página actualizado: ${validated.routePath}.`,
    }),
  ]);

  return validated;
}

export async function listSeoRoutes(): Promise<readonly SeoRouteDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "tenants", TENANT_ID, "seo_routes"));
  const items: SeoRouteDoc[] = [];

  for (const d of snap.docs) {
    const parsed = SeoRouteDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items.sort(
    (a, b) =>
      (ROUTE_ORDER.get(a.routePath) ?? 99) - (ROUTE_ORDER.get(b.routePath) ?? 99)
  );
}

export async function saveSeoRoute(
  draft: Omit<SeoRouteDoc, "updatedAt">,
  actor: CmsActor
): Promise<SeoRouteDoc> {
  const validated = SeoRouteDocSchema.parse({
    ...draft,
    updatedAt: new Date().toISOString(),
  });

  const db = getFirebaseDb();
  await setDoc(
    doc(db, "tenants", TENANT_ID, "seo_routes", validated.pageKey),
    stripUndefined(validated)
  );

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "update",
      collection: "seo_routes",
      documentId: validated.pageKey,
      summary: `SEO actualizado para ${validated.routePath}.`,
    }),
  ]);

  return validated;
}

export async function listMembers(): Promise<readonly MemberDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "tenants", TENANT_ID, "members"));
  const items: MemberDoc[] = [];

  for (const d of snap.docs) {
    const parsed = MemberDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items;
}

export async function listPublishHistory(): Promise<readonly PublishHistoryEntry[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "tenants", TENANT_ID, "publish_history")
  );
  const items: PublishHistoryEntry[] = [];

  for (const d of snap.docs) {
    const data = d.data() as Record<string, unknown>;
    const version = typeof data.version === "number" ? data.version : 0;
    const publishedAt =
      typeof data.publishedAt === "string" ? data.publishedAt : "";
    const servicesCount = Array.isArray(data.services) ? data.services.length : 0;
    const galleryCount = Array.isArray(data.galleryItems)
      ? data.galleryItems.length
      : 0;
    if (version > 0) {
      items.push({
        id: d.id,
        version,
        publishedAt,
        servicesCount,
        galleryCount,
      });
    }
  }

  return items.sort((a, b) => b.version - a.version).slice(0, 8);
}

export async function restorePublishSnapshot(
  snapshotId: string,
  actor: CmsActor
): Promise<number> {
  const db = getFirebaseDb();
  const rootRef = doc(db, "tenants", TENANT_ID);
  const snap = await getDoc(doc(rootRef, "publish_history", snapshotId));

  if (!snap.exists()) {
    throw new Error("No se encontró la versión seleccionada en el historial.");
  }

  const raw = snap.data() as Record<string, unknown>;
  PublicSiteDataSchema.parse(raw);

  const restoredVersion =
    typeof raw.version === "number" ? raw.version : 1;
  const now = new Date().toISOString();

  const batch = writeBatch(db);
  batch.set(doc(rootRef, "public_projection", "live"), {
    ...raw,
    publishedAt: now,
  });
  batch.update(rootRef, {
    "publishing.hasUnpublishedChanges": false,
    "publishing.lastPublishedAt": now,
    "publishing.lastPublishedBy": actor.uid,
    updatedAt: now,
  });

  await batch.commit();

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "publish",
    collection: "public_projection",
    documentId: "live",
    summary: `Versión pública restaurada desde el historial (${snapshotId}).`,
  });

  return restoredVersion;
}