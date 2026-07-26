"use client";

import type { AudioRecordingMeta } from "@/types";

const DB_NAME = "pace_audio_recordings";
const STORE_NAME = "recordings";
const DB_VERSION = 1;

interface StoredRecording {
  sessionId: string;
  blob: Blob;
  mimeType: string;
  savedAt: string;
  durationSec: number;
  sizeBytes: number;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "sessionId" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function runStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openAudioDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = action(store);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error);
        };
      })
  );
}

export async function saveSessionAudio(
  sessionId: string,
  blob: Blob,
  durationSec: number
): Promise<AudioRecordingMeta> {
  const meta: AudioRecordingMeta = {
    sessionId,
    mimeType: blob.type || "audio/webm",
    durationSec,
    sizeBytes: blob.size,
    savedAt: new Date().toISOString(),
  };

  const record: StoredRecording = { ...meta, blob };
  await runStore("readwrite", (store) => store.put(record));
  return meta;
}

export async function getSessionAudio(sessionId: string): Promise<StoredRecording | null> {
  const result = await runStore<StoredRecording | undefined>("readonly", (store) =>
    store.get(sessionId)
  );
  return result ?? null;
}

export async function deleteSessionAudio(sessionId: string): Promise<void> {
  await runStore("readwrite", (store) => store.delete(sessionId));
}
