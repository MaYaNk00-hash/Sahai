import { exportKeyRaw, generateKey, importKeyRaw } from "@/lib/client-crypto";
import { localDb, STORES } from "@/lib/local-store";

const KEY_RECORD = "deviceKey";

let cachedKey: CryptoKey | null = null;

/**
 * Generated automatically on first use and kept on this device — no
 * password required, which keeps the demo frictionless. This is
 * a real, working encryption key, but it's device-bound: anyone with
 * access to this browser profile can read the data, the same way anyone
 * with your laptop unlocked could read files on disk. Production should
 * upgrade this to a key derived from a PIN/password the user sets, so
 * possession of the device alone isn't enough.
 */
export async function getDeviceKey(): Promise<CryptoKey> {
  if (cachedKey) return cachedKey;

  const stored = await localDb.get<ArrayBuffer>(STORES.META, KEY_RECORD);
  if (stored) {
    cachedKey = await importKeyRaw(stored);
    return cachedKey;
  }

  const key = await generateKey();
  const raw = await exportKeyRaw(key);
  await localDb.put(STORES.META, KEY_RECORD, raw);
  cachedKey = key;
  return key;
}

/** Used by backup restore to switch this device onto a key from an imported bundle. */
export async function replaceDeviceKey(raw: ArrayBuffer): Promise<void> {
  await localDb.put(STORES.META, KEY_RECORD, raw);
  cachedKey = await importKeyRaw(raw);
}

export async function exportDeviceKeyRaw(): Promise<ArrayBuffer> {
  const key = await getDeviceKey();
  return exportKeyRaw(key);
}
