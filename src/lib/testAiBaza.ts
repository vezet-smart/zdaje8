// Próbki modułu testowego (B-23) w IndexedDB tej przeglądarki: zdjęcia nie mieszczą się w localStorage.
import type { Probka } from './testAi';

const MAGAZYN = 'probki';

function baza(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('zdaje8-test-ai', 1);
    r.onupgradeneeded = () => r.result.createObjectStore(MAGAZYN, { keyPath: 'id' });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function wykonaj<T>(tryb: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await baza();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction(MAGAZYN, tryb);
      const r = f(t.objectStore(MAGAZYN));
      t.oncomplete = () => resolve(r ? r.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  } finally {
    db.close();
  }
}

export async function wczytajProbki(): Promise<Probka[]> {
  const p = (await wykonaj<Probka[]>('readonly', (s) => s.getAll())) ?? [];
  return p.sort((a, b) => b.created.localeCompare(a.created));
}
export const zapiszProbki = (p: Probka[]) => wykonaj('readwrite', (s) => { p.forEach((x) => s.put(x)); });
export const usunProbke = (id: string) => wykonaj('readwrite', (s) => { s.delete(id); });
