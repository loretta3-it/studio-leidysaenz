import fs from "node:fs";
import { cert, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const TENANT_ID = "studio-leidysaenz";
const PREFIX = `tenants/${TENANT_ID}/`;
const DELETE_ORPHANS = process.argv.includes("--delete");

function readBucketFromEnvLocal(): string {
  if (process.env.VITE_FIREBASE_STORAGE_BUCKET) {
    return process.env.VITE_FIREBASE_STORAGE_BUCKET;
  }
  if (fs.existsSync(".env.local")) {
    const match = fs
      .readFileSync(".env.local", "utf8")
      .match(/^VITE_FIREBASE_STORAGE_BUCKET=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  }
  return `${TENANT_ID}.firebasestorage.app`;
}

async function main(): Promise<void> {
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyPath || !fs.existsSync(keyPath)) {
    throw new Error(
      'Configura GOOGLE_APPLICATION_CREDENTIALS apuntando a tu llave local fuera del repositorio.'
    );
  }

  const bucketName = readBucketFromEnvLocal();
  const serviceAccount = JSON.parse(
    fs.readFileSync(keyPath, "utf-8")
  ) as ServiceAccount;

  initializeApp({
    credential: cert(serviceAccount),
    storageBucket: bucketName,
  });

  const db = getFirestore();
  const bucket = getStorage().bucket(bucketName);

  const [mediaSnap, [files]] = await Promise.all([
    db.collection("tenants").doc(TENANT_ID).collection("media").get(),
    bucket.getFiles({ prefix: PREFIX }),
  ]);

  const referencedPaths = new Set<string>();
  for (const docSnap of mediaSnap.docs) {
    const data = docSnap.data() as Record<string, unknown>;
    if (typeof data.storagePath === "string") {
      referencedPaths.add(data.storagePath);
    }
    if (typeof data.thumbnailStoragePath === "string") {
      referencedPaths.add(data.thumbnailStoragePath);
    }
  }

  const orphans = files.filter((file) => !referencedPaths.has(file.name));

  console.log("=== Auditoría de Firebase Storage — Studio Leidy Sáenz ===");
  console.log(`Bucket: ${bucketName}`);
  console.log(`Objetos en Storage (${PREFIX}): ${files.length}`);
  console.log(`Rutas referenciadas en Firestore: ${referencedPaths.size}`);
  console.log(`Huérfanos detectados: ${orphans.length}`);

  for (const orphan of orphans) {
    console.log(` - [ORPHAN] ${orphan.name}`);
    if (DELETE_ORPHANS) {
      await orphan.delete();
      console.log(`   [DELETED] ${orphan.name}`);
    }
  }

  if (orphans.length > 0 && !DELETE_ORPHANS) {
    console.log("\nEjecuta con --delete si deseas eliminar los archivos huérfanos.");
  }
}

main().catch((err: unknown) => {
  console.error("[FAIL] storage-audit error:", err);
  process.exit(1);
});