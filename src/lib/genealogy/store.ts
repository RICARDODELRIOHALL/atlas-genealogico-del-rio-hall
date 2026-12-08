import type { Dataset } from "./types";
import { APP_CONFIG, databaseNameFor } from "@/lib/app-config";
import { merge } from "./importer";

// A fresh database name keeps this independent copy empty even if the Lovable
// template was previously opened in the same browser profile.
export const DB_NAME = databaseNameFor(APP_CONFIG.id);
const STORE = "kv";
const KEY = "dataset";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadDataset(): Promise<Dataset | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(KEY);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => { resolve((request.result as Dataset) ?? null); db.close(); };
  });
}

export async function saveDataset(ds: Dataset): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ ...ds, meta: { ...ds.meta, savedAt: new Date().toISOString() } }, KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

/** Guarda una copia íntegra del dataset previo y la actualización en una sola transacción. */
export async function saveDatasetWithBackup(ds: Dataset, backupKey: string): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const current = store.get(KEY);
    current.onsuccess = () => {
      if (!current.result) {
        store.put({ ...ds, meta: { ...ds.meta, savedAt: new Date().toISOString() } }, KEY);
        return;
      }
      const backup = store.get(backupKey);
      backup.onsuccess = () => {
        if (backup.result === undefined) store.put(current.result, backupKey);
        store.put({ ...ds, meta: { ...ds.meta, savedAt: new Date().toISOString() } }, KEY);
      };
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("La actualización y su respaldo se cancelaron.")); };
  });
}

/** Prepara una fusión exclusivamente aditiva cuando el Atlas publicado trae una actualización nueva. */
export function prepareBundledUpdate(current: Dataset, bundled: Dataset): { dataset: Dataset; backupKey: string | null } {
  const applied = new Set(current.meta.appliedUpdates ?? []);
  const pending = (bundled.meta.appliedUpdates ?? []).filter((marker) => !applied.has(marker));
  if (!pending.length) return { dataset: current, backupKey: null };
  const knownIds = [
    ...(pending.includes("lancaster:27C2-YFT-L7TR-TVZ:20261208") ? ["27C2-YFT", "LZRW-BB8", "GX4Q-SVR", "GL7C-3XX"] : []),
    ...(pending.includes("artois:L41W-5SK-LZPK-PLF:20261208") ? ["L41W-5SK", "9HPG-8RZ", "99N6-RF5", "LZPK-PLF", "9HK3-SWC", "KZ99-JQG"] : []),
    ...(pending.includes("fitzalan:9HXR-6BT-LD91-Q66:20261208") ? ["LY8C-LSL", "LTF9-YV5", "99QP-2HS"] : []),
  ];
  const source = preserveLocalFamilySearchIds(current, bundled, knownIds);
  const dataset = merge(current, source, "actualizacion-atlas-incluido", "atlas.json").ds;
  return { dataset, backupKey: `backup:antes-de-actualizacion:${pending.join("|")}` };
}

/** Respeta fichas locales de la misma persona identificadas de forma única por FamilySearch. */
function preserveLocalFamilySearchIds(current: Dataset, bundled: Dataset, ids: string[]): Dataset {
  const mapping = new Map<string, string>();
  for (const fsId of ids) {
    const id = `FS:${fsId}`;
    if (current.persons.some((person) => person.id === id)) continue;
    const matches = current.persons.filter((person) => person.fsId === fsId);
    const local = matches[0];
    if (matches.length === 1 && local && !bundled.persons.some((person) => person.id === local.id)) {
      mapping.set(id, local.id);
    }
  }
  if (!mapping.size) return bundled;
  const mapped = structuredClone(bundled);
  const remap = (id: string) => mapping.get(id) ?? id;
  for (const p of mapped.persons) p.id = remap(p.id);
  for (const l of [...mapped.links, ...mapped.pendingRefs]) { l.child = remap(l.child); l.parent = remap(l.parent); }
  for (const u of mapped.unions ?? []) { u.a = remap(u.a); u.b = remap(u.b); }
  for (const issue of mapped.issues) issue.ids = issue.ids.map(remap);
  return mapped;
}

export async function seedDataset(): Promise<Dataset> {
  const mod = await import("@/data/atlas.json");
  return structuredClone((mod.default ?? mod) as unknown as Dataset);
}

