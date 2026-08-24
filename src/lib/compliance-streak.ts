interface FiledRecord {
  ruleId: string;
  dueDate: string;
  filedAt: string;
}

const STORAGE_KEY = "sahai_filed_items";
const EMPTY_FILED: FiledRecord[] = [];

type Listener = () => void;
const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((l) => l());
}

/** For useSyncExternalStore consumers — re-renders whenever a mark/unmark happens. */
export function subscribeFiled(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Tracked entirely on this device via localStorage — there's no user
 * account system, so this deliberately doesn't claim a multi-month
 * "streak" it can't actually verify. It's an honest, on-device record of
 * what you've marked filed, not a fabricated history.
 *
 * Reads are cached against the raw localStorage string so
 * `getAllFiledSnapshot` returns a stable array reference between writes —
 * required for `useSyncExternalStore`, which otherwise re-renders forever
 * if every snapshot call returns a new array.
 */
let cachedRaw: string | null = null;
let cachedParsed: FiledRecord[] = EMPTY_FILED;

function loadFiled(): FiledRecord[] {
  if (typeof window === "undefined") return EMPTY_FILED;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedParsed;
  cachedRaw = raw;
  try {
    cachedParsed = raw ? JSON.parse(raw) : EMPTY_FILED;
  } catch {
    cachedParsed = EMPTY_FILED;
  }
  return cachedParsed;
}

function saveFiled(records: FiledRecord[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  cachedRaw = null; // force loadFiled() to re-parse on next read
  notify();
}

export function isFiled(ruleId: string, dueDate: string): boolean {
  return loadFiled().some((r) => r.ruleId === ruleId && r.dueDate === dueDate);
}

export function markFiled(ruleId: string, dueDate: string): void {
  const records = loadFiled();
  if (!records.some((r) => r.ruleId === ruleId && r.dueDate === dueDate)) {
    saveFiled([...records, { ruleId, dueDate, filedAt: new Date().toISOString() }]);
  }
}

export function unmarkFiled(ruleId: string, dueDate: string): void {
  saveFiled(loadFiled().filter((r) => !(r.ruleId === ruleId && r.dueDate === dueDate)));
}

export function getAllFiledSnapshot(): FiledRecord[] {
  return loadFiled();
}

export function getServerFiledSnapshot(): FiledRecord[] {
  return EMPTY_FILED;
}
