import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { AuditLogDocSchema, type AuditLogDoc } from "../config/cmsSchema";
import { getFirebaseDb, TENANT_ID } from "../lib/firebase";

export interface AuditLogRecord extends AuditLogDoc {
  readonly id: string;
}

export async function recordAuditLog(
  entry: Omit<AuditLogDoc, "timestamp">
): Promise<void> {
  const db = getFirebaseDb();
  const payload = AuditLogDocSchema.parse({
    ...entry,
    timestamp: new Date().toISOString(),
  });
  await addDoc(collection(db, "tenants", TENANT_ID, "audit_logs"), payload);
}

export async function listRecentAuditLogs(
  maxItems = 8
): Promise<readonly AuditLogRecord[]> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, "tenants", TENANT_ID, "audit_logs"),
    orderBy("timestamp", "desc"),
    limit(maxItems)
  );
  const snap = await getDocs(q);
  const results: AuditLogRecord[] = [];

  for (const docSnap of snap.docs) {
    const parsed = AuditLogDocSchema.safeParse(docSnap.data());
    if (parsed.success) {
      results.push({ id: docSnap.id, ...parsed.data });
    }
  }

  return results;
}