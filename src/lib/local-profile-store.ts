import { decryptBytes, decryptJSON, encryptBytes, encryptJSON, type EncryptedPayload } from "@/lib/client-crypto";
import { getDeviceKey } from "@/lib/device-key";
import { localDb, STORES } from "@/lib/local-store";
import type { BusinessProfile } from "@/lib/types";

/**
 * Business profile persistence — encrypted, on this device only, never
 * sent to or stored on the SahAI server. See src/app/privacy/page.tsx for
 * the full disclosure.
 */
export async function saveProfileLocally(profile: BusinessProfile, id: string): Promise<string> {
  const key = await getDeviceKey();
  const record: BusinessProfile = { ...profile, id, createdAt: new Date().toISOString() };
  const payload = await encryptJSON(key, record);
  await localDb.put(STORES.PROFILES, id, payload);
  return id;
}

export async function getProfileLocally(id: string): Promise<BusinessProfile | null> {
  const payload = await localDb.get<EncryptedPayload>(STORES.PROFILES, id);
  if (!payload) return null;
  const key = await getDeviceKey();
  return decryptJSON<BusinessProfile>(key, payload);
}

export async function deleteProfileLocally(id: string): Promise<void> {
  await localDb.delete(STORES.PROFILES, id);
  await localDb.delete(STORES.DOCUMENTS, id);
}

export async function deleteDocumentLocally(id: string): Promise<void> {
  await localDb.delete(STORES.DOCUMENTS, id);
}

export async function listLocalProfileIds(): Promise<string[]> {
  const keys = await localDb.getAllKeys(STORES.PROFILES);
  return keys.map(String);
}

interface StoredDocument extends EncryptedPayload {
  type: string;
  name: string;
}

/** Optional, opt-in: an encrypted copy of an uploaded document, kept alongside its profile. */
export async function saveDocumentLocally(id: string, file: File): Promise<void> {
  const key = await getDeviceKey();
  const bytes = await file.arrayBuffer();
  const payload = await encryptBytes(key, bytes);
  const record: StoredDocument = { ...payload, type: file.type, name: file.name };
  await localDb.put(STORES.DOCUMENTS, id, record);
}

export async function getDocumentLocally(id: string): Promise<{ blob: Blob; name: string } | null> {
  const record = await localDb.get<StoredDocument>(STORES.DOCUMENTS, id);
  if (!record) return null;
  const key = await getDeviceKey();
  const bytes = await decryptBytes(key, record);
  return { blob: new Blob([bytes], { type: record.type }), name: record.name };
}
