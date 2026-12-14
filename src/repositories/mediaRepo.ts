import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type StorageReference,
} from "firebase/storage";
import { MediaDocSchema, type MediaDoc } from "../config/cmsSchema";
import type { AssetOrigin } from "../config/schema";
import { getFirebaseDb, getFirebaseStorage, TENANT_ID } from "../lib/firebase";
import type { OptimizedMediaResult } from "../lib/mediaOptimizer";
import { recordAuditLog } from "./auditRepo";
import { markTenantUnpublished, stripUndefined, type CmsActor } from "./repoUtils";

export type StorageFolder =
  | "pages"
  | "services"
  | "boutique"
  | "gallery/images"
  | "gallery/videos"
  | "seo";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

function uploadWithProgress(
  storageRef: StorageReference,
  data: Blob,
  contentType: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, data, {
      contentType,
      cacheControl: IMMUTABLE_CACHE,
    });

    task.on(
      "state_changed",
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      (err) => {
        const code = err.code ?? "";
        if (code === "storage/unauthorized") {
          reject(
            new Error(
              "Permiso denegado en Firebase Storage. Verifica que storage.rules esté desplegado y tu sesión activa."
            )
          );
          return;
        }
        if (code === "storage/bucket-not-found" || code === "storage/unknown") {
          reject(
            new Error(
              "Firebase Storage aún no está activado en la consola del proyecto studio-leidysaenz."
            )
          );
          return;
        }
        reject(new Error(`Error subiendo archivo: ${err.message}`));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function listMediaAssets(): Promise<readonly MediaDoc[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "tenants", TENANT_ID, "media"));
  const items: MediaDoc[] = [];

  for (const d of snap.docs) {
    const parsed = MediaDocSchema.safeParse(d.data());
    if (parsed.success) items.push(parsed.data);
  }

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findMediaBySha256(
  sha256Hash: string
): Promise<MediaDoc | null> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, "tenants", TENANT_ID, "media"),
    where("sha256Hash", "==", sha256Hash)
  );
  const snap = await getDocs(q);
  const first = snap.docs[0];
  if (!first) return null;
  const parsed = MediaDocSchema.safeParse(first.data());
  return parsed.success ? parsed.data : null;
}

export async function uploadOptimizedMedia(params: {
  readonly prepared: OptimizedMediaResult;
  readonly folder: StorageFolder;
  readonly alt: string;
  readonly assetOrigin: AssetOrigin;
  readonly representsRealStudio: boolean;
  readonly actor: CmsActor;
  readonly onProgress?: (pct: number) => void;
}): Promise<MediaDoc> {
  const {
    prepared,
    folder,
    alt,
    assetOrigin,
    representsRealStudio,
    actor,
    onProgress,
  } = params;

  const storage = getFirebaseStorage();
  const db = getFirebaseDb();

  const mediaId = `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const mainPath = `tenants/${TENANT_ID}/${folder}/${mediaId}.${prepared.extension}`;
  const mainRef = ref(storage, mainPath);

  let thumbPath: string | null = null;
  let thumbRef: StorageReference | null = null;
  let thumbUrl: string | null = null;

  const mainUrl = await uploadWithProgress(
    mainRef,
    prepared.file,
    prepared.mimeType,
    onProgress
  );

  try {
    const secondaryBlob =
      prepared.mediaType === "image" ? prepared.thumbnail : prepared.poster;

    if (secondaryBlob) {
      thumbPath = `tenants/${TENANT_ID}/${folder}/${mediaId}_thumb.webp`;
      thumbRef = ref(storage, thumbPath);
      thumbUrl = await uploadWithProgress(thumbRef, secondaryBlob, "image/webp");
    }

    const mediaDoc = MediaDocSchema.parse({
      id: mediaId,
      mediaType: prepared.mediaType,
      assetOrigin,
      representsRealStudio:
        assetOrigin === "editorial_licensed" ? false : representsRealStudio,
      sourceType: "firebase_storage",
      storagePath: mainPath,
      thumbnailStoragePath: thumbPath,
      downloadUrl: mainUrl,
      thumbnailUrl: thumbUrl ?? mainUrl,
      alt: alt.trim(),
      mimeType: prepared.mimeType,
      fileSizeBytes: prepared.optimizedSizeBytes,
      originalSizeBytes: prepared.originalSizeBytes,
      width: prepared.width,
      height: prepared.height,
      durationSeconds:
        prepared.mediaType === "video" ? prepared.durationSeconds : undefined,
      optimizationStatus:
        prepared.mediaType === "image" ? "optimized" : "passthrough_video",
      sha256Hash: prepared.sha256Hash,
      usedBy: [],
      uploadedBy: actor.uid,
      createdAt: new Date().toISOString(),
    });

    await setDoc(
      doc(db, "tenants", TENANT_ID, "media", mediaId),
      stripUndefined(mediaDoc)
    );

    await Promise.all([
      markTenantUnpublished(),
      recordAuditLog({
        actorUid: actor.uid,
        actorEmail: actor.email,
        action: "media_upload",
        collection: "media",
        documentId: mediaId,
        summary: `Archivo subido a biblioteca (${prepared.mediaType}): ${mediaDoc.alt.slice(0, 60)}.`,
      }),
    ]);

    return mediaDoc;
  } catch (err) {
    // Compensating rollback so failed Firestore writes leave zero Storage orphans
    await deleteObject(mainRef).catch(() => undefined);
    if (thumbRef) {
      await deleteObject(thumbRef).catch(() => undefined);
    }
    throw err;
  }
}

export async function updateMediaMetadata(
  media: MediaDoc,
  patch: {
    readonly alt: string;
    readonly assetOrigin: AssetOrigin;
    readonly representsRealStudio: boolean;
  },
  actor: CmsActor
): Promise<MediaDoc> {
  const validated = MediaDocSchema.parse({
    ...media,
    alt: patch.alt.trim(),
    assetOrigin: patch.assetOrigin,
    representsRealStudio:
      patch.assetOrigin === "editorial_licensed"
        ? false
        : patch.representsRealStudio,
  });

  const db = getFirebaseDb();
  await updateDoc(doc(db, "tenants", TENANT_ID, "media", media.id), {
    alt: validated.alt,
    assetOrigin: validated.assetOrigin,
    representsRealStudio: validated.representsRealStudio,
  });

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "update",
      collection: "media",
      documentId: media.id,
      summary: `Metadatos multimedia actualizados (${media.id}).`,
    }),
  ]);

  return validated;
}

export async function deleteMediaAsset(
  media: MediaDoc,
  actor: CmsActor
): Promise<void> {
  if (media.usedBy.length > 0) {
    throw new Error(
      `Este archivo está en uso (${media.usedBy.length} referencia(s)). Reemplázalo primero antes de eliminarlo.`
    );
  }
  if (media.sourceType === "static_bundle") {
    throw new Error(
      "Los activos base del sitio inicial están protegidos y no se eliminan desde la biblioteca."
    );
  }

  const db = getFirebaseDb();
  const storage = getFirebaseStorage();

  if (media.storagePath) {
    await deleteObject(ref(storage, media.storagePath)).catch(() => undefined);
  }
  if (media.thumbnailStoragePath) {
    await deleteObject(ref(storage, media.thumbnailStoragePath)).catch(
      () => undefined
    );
  }

  await deleteDoc(doc(db, "tenants", TENANT_ID, "media", media.id));

  await Promise.all([
    markTenantUnpublished(),
    recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "delete",
      collection: "media",
      documentId: media.id,
      summary: `Archivo eliminado de biblioteca (${media.id}).`,
    }),
  ]);
}