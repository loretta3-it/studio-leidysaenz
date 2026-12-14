import { doc, updateDoc } from "firebase/firestore";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";

export interface CmsActor {
  readonly uid: string;
  readonly email: string;
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function markTenantUnpublished(): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, "tenants", TENANT_ID), {
    "publishing.hasUnpublishedChanges": true,
    updatedAt: new Date().toISOString(),
  });
}