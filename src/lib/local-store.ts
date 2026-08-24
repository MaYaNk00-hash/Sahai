/**
 * Minimal promisified IndexedDB wrapper — no dependency needed for the
 * handful of get/put/delete operations this app needs. Browser-only; never
 * call this from a Server Component.
 */

const DB_NAME = "sahai-local";
const DB_VERSION = 1;

export const STORES = {
  META: "meta",
  PROFILES: "profiles",
  DOCUMENTS: "documents",
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of Object.values(STORES)) {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const req = fn(tx.objectStore(storeName));
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}

export const localDb = {
  get: <T>(store: string, key: string) => run<T | undefined>(store, "readonly", (s) => s.get(key)),
  put: (store: string, key: string, value: unknown) => run<IDBValidKey>(store, "readwrite", (s) => s.put(value, key)),
  delete: (store: string, key: string) => run<undefined>(store, "readwrite", (s) => s.delete(key)),
  getAllKeys: (store: string) => run<IDBValidKey[]>(store, "readonly", (s) => s.getAllKeys()),
};
