import { openDB } from "idb";

const DB_NAME = "deadline-dojo-files";
const STORE_NAME = "library";
const DB_VERSION = 1;

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("moduleId", "moduleId");
        }
      },
    });
  }
  return dbPromise;
}

// entry: { id, moduleId, name, kind ("note" | "past-paper"), label, mimeType, size, uploadedAt, blob }
export async function addFile(entry) {
  const db = await getDB();
  await db.put(STORE_NAME, entry);
}

export async function addFiles(entries) {
  const db = await getDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  await Promise.all(entries.map((entry) => tx.store.put(entry)));
  await tx.done;
}

export async function getAllFiles() {
  const db = await getDB();
  return db.getAll(STORE_NAME);
}

export async function getFilesByModule(moduleId) {
  const db = await getDB();
  return db.getAllFromIndex(STORE_NAME, "moduleId", moduleId);
}

export async function deleteFile(id) {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
}

export async function deleteFilesByModule(moduleId) {
  const files = await getFilesByModule(moduleId);
  const db = await getDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  await Promise.all(files.map((f) => tx.store.delete(f.id)));
  await tx.done;
}

export async function replaceAllFiles(entries) {
  const db = await getDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  await tx.store.clear();
  await Promise.all(entries.map((entry) => tx.store.put(entry)));
  await tx.done;
}
