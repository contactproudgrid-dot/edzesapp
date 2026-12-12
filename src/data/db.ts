// Nagyon egyszerű IndexedDB tároló: minden adat a telefonon marad.
const DB_NAME = 'edzesapp';
const STORES = ['days', 'body', 'meta'] as const;
export type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

export async function getAll<T>(store: StoreName): Promise<Record<string, T>> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const out: Record<string, T> = {};
    const req = db.transaction(store).objectStore(store).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) {
        out[String(c.key)] = c.value as T;
        c.continue();
      } else resolve(out);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function put(store: StoreName, key: string, value: unknown): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    if (value === undefined) tx.objectStore(store).delete(key);
    else tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAll(): Promise<void> {
  const db = await open();
  await Promise.all(
    STORES.map(
      (s) =>
        new Promise<void>((resolve, reject) => {
          const tx = db.transaction(s, 'readwrite');
          tx.objectStore(s).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        }),
    ),
  );
}

/** Kéri a böngészőt, hogy ne törölje az adatokat helyhiány esetén */
export function askPersistence() {
  navigator.storage?.persist?.().catch(() => {});
}
