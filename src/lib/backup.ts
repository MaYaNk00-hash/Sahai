import { base64ToBuf, bufToBase64 } from "@/lib/client-crypto";
import { exportDeviceKeyRaw, replaceDeviceKey } from "@/lib/device-key";
import { localDb, STORES } from "@/lib/local-store";

const BACKUP_VERSION = 1;

interface BackupBundle {
  version: number;
  exportedAt: string;
  /**
   * The raw encryption key, base64-encoded. This makes the file
   * self-contained (usable on a fresh device with no prior state), but it
   * also means the file IS the key — anyone who gets it can read your
   * data. Treat it like you would a password, not like an ordinary export.
   */
  key: string;
  profiles: Record<string, unknown>;
  documents: Record<string, unknown>;
}

async function dumpStore(store: string): Promise<Record<string, unknown>> {
  const keys = await localDb.getAllKeys(store);
  const out: Record<string, unknown> = {};
  for (const key of keys) {
    out[String(key)] = await localDb.get(store, String(key));
  }
  return out;
}

export async function exportBackup(): Promise<Blob> {
  const keyRaw = await exportDeviceKeyRaw();
  const bundle: BackupBundle = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    key: bufToBase64(keyRaw),
    profiles: await dumpStore(STORES.PROFILES),
    documents: await dumpStore(STORES.DOCUMENTS),
  };
  return new Blob([JSON.stringify(bundle)], { type: "application/json" });
}

export interface ImportResult {
  profileCount: number;
  documentCount: number;
}

export async function importBackup(file: File): Promise<ImportResult> {
  const text = await file.text();
  let bundle: BackupBundle;
  try {
    bundle = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a valid SahAI backup.");
  }
  if (!bundle.key || !bundle.profiles) {
    throw new Error("That file isn't a valid SahAI backup.");
  }

  await replaceDeviceKey(base64ToBuf(bundle.key));

  const profileEntries = Object.entries(bundle.profiles);
  const documentEntries = Object.entries(bundle.documents ?? {});
  for (const [id, payload] of profileEntries) await localDb.put(STORES.PROFILES, id, payload);
  for (const [id, payload] of documentEntries) await localDb.put(STORES.DOCUMENTS, id, payload);

  return { profileCount: profileEntries.length, documentCount: documentEntries.length };
}
