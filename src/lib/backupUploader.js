import { batchWriteData, idbStore, setBatchImmediate, flushAllSync } from "./StorageManager";
import { createLocalSnapshot } from "./LocalStorageVault";
import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { saveCloudSnapshot } from "./LocalStorageVault";
import { filterProgressOnly } from "./progressFilter";

/**
 * Dispatch custom global progress events
 */
function emitProgress(detail) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("apex-backup-upload-progress", { detail }));
  }
}

/**
 * High-speed, non-blocking backup upload and restore engine
 * Uses Promise.all() to batch write all data keys into IndexedDB, localforage, memoryCache, and localStorage
 */
export async function processInstantBackupFile(file, user = null) {
  if (!file) {
    throw new Error("No file selected.");
  }

  const fileSizeStr =
    file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.round(file.size / 1024)} KB`;

  // Step 1: Emit start event
  emitProgress({
    active: true,
    fileName: file.name,
    fileSize: fileSizeStr,
    percentage: 15,
    stage: "reading",
    statusMessage: "Reading backup file asynchronously...",
    currentItem: "Streaming file buffer",
    totalItems: 0,
    restoredItems: 0,
    errorMessage: "",
  });

  try {
    // Read text using non-blocking API
    let textContent = "";
    if (typeof file.text === "function") {
      textContent = await file.text();
    } else {
      textContent = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = () => reject(new Error("Unable to read backup file from device."));
        reader.readAsText(file);
      });
    }

    if (!textContent || typeof textContent !== "string" || !textContent.trim()) {
      throw new Error("The backup JSON file is empty.");
    }

    emitProgress({
      active: true,
      fileName: file.name,
      fileSize: fileSizeStr,
      percentage: 35,
      stage: "parsing",
      statusMessage: "Parsing JSON structure...",
      currentItem: "Validating data schema",
      totalItems: 0,
      restoredItems: 0,
      errorMessage: "",
    });

    // Parse JSON
    const parsed = JSON.parse(textContent);
    const rawData = parsed.raw || parsed.cleanedData || parsed.state || parsed.data || parsed.payload || parsed;

    if (!rawData || typeof rawData !== "object") {
      throw new Error("Invalid backup format: Expected a JSON object with study keys.");
    }

    const entries = Object.entries(rawData).filter(([k, v]) => v !== undefined && v !== null);
    if (entries.length === 0) {
      throw new Error("Backup file contains no valid study records.");
    }

    const totalKeys = entries.length;

    emitProgress({
      active: true,
      fileName: file.name,
      fileSize: fileSizeStr,
      percentage: 60,
      stage: "writing",
      statusMessage: `Batch-writing ${totalKeys} modules into IndexedDB & local storage...`,
      currentItem: "Synchronous + IndexedDB commit",
      totalItems: totalKeys,
      restoredItems: 0,
      errorMessage: "",
    });

    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = true;
    }

    const filteredData = filterProgressOnly(rawData);

    // 1. Synchronous immediate commit to memoryCache + localStorage (zero debounce)
    setBatchImmediate(filteredData);

    // 2. Asynchronously batch write all entries to IndexedDB / localforage
    const restoredCount = await batchWriteData(filteredData);

    // Save master state in IndexedDB (non-blocking)
    if (idbStore) {
      idbStore.setItem("apex_surge_master_active", filteredData).catch(() => {});
    }

    // Record local time-machine snapshot (non-blocking)
    createLocalSnapshot(`Restored from ${file.name}`, filteredData).catch(() => {});

    // Sync to cloud & server vault in the background without blocking UI
    if (user && !user.isGuest && user.uid && db) {
      saveCloudSnapshot(user.uid, filteredData, `Restored • ${file.name}`).catch(() => {});
      try {
        const masterDocRef = doc(db, "users", user.uid, "appState", "master");
        setDoc(masterDocRef, { state: filteredData, _lastModified: new Date().toISOString() }, { merge: true }).catch(() => {});
      } catch {}
    }

    emitProgress({
      active: true,
      fileName: file.name,
      fileSize: fileSizeStr,
      percentage: 100,
      stage: "completed",
      statusMessage: `✓ Restored all ${restoredCount} study records! (100%)`,
      currentItem: "Hydrating application state...",
      totalItems: totalKeys,
      restoredItems: totalKeys,
      errorMessage: "",
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("apex-storage-hydrated", {
          detail: { state: filteredData, keys: Object.keys(filteredData), timestamp: Date.now() },
        })
      );
      if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
        try { window.__HYDRATE_ALL_APP_STATE__(filteredData); } catch {}
      }
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true } }));
      window.dispatchEvent(new CustomEvent("apex-surge-restore-completed", { detail: { count: restoredCount } }));
      setTimeout(() => {
        window.__APEX_IS_RESTORING__ = false;
      }, 600);
    }

    return { success: true, count: restoredCount };
  } catch (err) {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = false;
    }
    console.error("Backup restoration error:", err);
    emitProgress({
      active: true,
      fileName: file.name,
      fileSize: fileSizeStr,
      percentage: 0,
      stage: "error",
      statusMessage: "Restoration Failed",
      currentItem: "",
      totalItems: 0,
      restoredItems: 0,
      errorMessage: err?.message || "Invalid or corrupt backup JSON file.",
    });
    throw err;
  }
}
