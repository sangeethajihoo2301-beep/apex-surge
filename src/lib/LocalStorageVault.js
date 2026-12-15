import localforage from "localforage";
import { idbStore, memoryCache, scheduleLocalStorageMirror, batchWriteData, setBatchImmediate, flushAllSync } from "./StorageManager.js";
import { buildCleanMasterBackupSync, buildCleanMasterBackup } from "./dataRescueCleaner.js";
import { doc, getDoc, getDocs, setDoc, collection, query, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase.js";
import { STORAGE_KEYS } from "./offlineStorage.js";
import { filterProgressOnly, computeStudyDataRichnessScore } from "./progressFilter.js";

const MAX_SNAPSHOTS = 5;

// Fast memory cache for instantaneous responses (<1ms)
let localSnapshotsMemoryCache = null;
let cloudSnapshotsMemoryCache = null;

/**
 * Compute descriptive summary stats for a snapshot
 */
export function computeSnapshotStats(data = {}) {
  try {
    const raw = data?.raw || data?.cleanedData || data?.state || data?.data || data?.payload || data || {};
    const filtered = filterProgressOnly(raw);
    const mocks = filtered["ssc_mocks"] || filtered["ssc_full_length_mocks"] || filtered["ssc_mock_results_v2"] || [];
    const drafts = filtered["ssc_quiz_drafts"] || filtered["ssc_all_quiz_drafts"] || {};
    const paused = filtered["ssc_paused_quizzes_v2"] || filtered["ssc_paused_quizzes_by_subject"] || {};
    const customSyllabus = filtered["ssc_custom_syllabus_v1"] || filtered["ssc_syllabus_custom"] || null;
    const tasks = filtered["ssc_tasks"] || [];
    const notes = filtered["ssc_notes_v1"] || [];

    const syllabusObj = filtered["ssc_syllabus"] || {};
    const cpoObj = filtered["ssc_cpo_topic_completion"] || {};
    let syllabusCount = 0;
    if (syllabusObj && typeof syllabusObj === "object") {
      for (const v of Object.values(syllabusObj)) {
        if (v === true || (v && typeof v === "object" && (v.covered || v.completed || Number(v.revised) > 0 || Number(v.mocked) > 0))) {
          syllabusCount++;
        }
      }
    }
    if (cpoObj && typeof cpoObj === "object") {
      for (const v of Object.values(cpoObj)) {
        if (v === true || (v && typeof v === "object" && (v.covered || v.completed || Number(v.revised) > 0 || Number(v.mocked) > 0))) {
          syllabusCount++;
        }
      }
    }

    const richnessObj = computeStudyDataRichnessScore(filtered);
    const richnessScore = Number(richnessObj?.score ?? richnessObj ?? 0) || 0;
    syllabusCount = Math.max(syllabusCount, Number(richnessObj?.syllabusCount || 0));
    const mocksCount = Math.max(Array.isArray(mocks) ? mocks.length : 0, Number(richnessObj?.mocksCount || 0));
    const tasksCount = Math.max(Array.isArray(tasks) ? tasks.length : 0, Number(richnessObj?.tasksCount || 0));
    const notesCount = Math.max(Array.isArray(notes) ? notes.length : 0, Number(richnessObj?.notesCount || 0));
    const sessionsCount = Number(richnessObj?.sessionsCount || 0);

    const jsonStr = JSON.stringify(raw);
    const sizeKB = Math.max(1, Math.round(jsonStr.length / 1024));

    return {
      keyCount: Object.keys(filtered).length,
      mocksCount,
      draftsCount: Array.isArray(drafts) ? drafts.length : (typeof drafts === "object" && drafts ? Object.keys(drafts).length : 0),
      pausedCount: Array.isArray(paused) ? paused.length : (typeof paused === "object" && paused ? Object.keys(paused).length : 0),
      syllabusCount,
      sessionsCount,
      hasCustomSyllabus: Boolean(customSyllabus && Object.keys(customSyllabus).length > 0),
      tasksCount,
      notesCount,
      richnessScore,
      sizeKB: `${sizeKB} KB`,
    };
  } catch {
    return {
      keyCount: 0,
      mocksCount: 0,
      draftsCount: 0,
      pausedCount: 0,
      syllabusCount: 0,
      sessionsCount: 0,
      tasksCount: 0,
      notesCount: 0,
      richnessScore: 0,
      hasCustomSyllabus: false,
      sizeKB: "0 KB",
    };
  }
}

/**
 * Deduplicate and prune snapshot list to at most MAX_SNAPSHOTS meaningful checkpoints.
 * Filters out redundant "1 Mocks / 0 Syllabus" and "Auto-Sync" spam snapshots, sorts by richness descending,
 * and marks the richest snapshot with `isBestBackup: true`.
 */
function deduplicateAndPruneSnapshots(list = []) {
  if (!Array.isArray(list) || list.length === 0) return [];
  const enriched = list
    .filter((s) => s && typeof s === "object" && (s.data || s.state))
    .map((s) => {
      const hasValidNumericStats =
        s.stats &&
        typeof s.stats.syllabusCount === "number" &&
        typeof s.stats.richnessScore === "number";
      const stats = hasValidNumericStats
        ? s.stats
        : computeSnapshotStats(s.data || s.state || {});
      return { ...s, stats, isBestBackup: false };
    });

  // Sort by richnessScore descending first so the fullest backup is always #1
  enriched.sort((a, b) => {
    const scoreA = Number(a.stats?.richnessScore?.score ?? a.stats?.richnessScore ?? 0) || 0;
    const scoreB = Number(b.stats?.richnessScore?.score ?? b.stats?.richnessScore ?? 0) || 0;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return String(b.timestamp || "").localeCompare(String(a.timestamp || ""));
  });

  const hasRichSnapshot = enriched.some((s) => {
    const score = Number(s.stats?.richnessScore?.score ?? s.stats?.richnessScore ?? 0) || 0;
    return (
      (s.stats?.syllabusCount || 0) > 0 ||
      (s.stats?.mocksCount || 0) > 1 ||
      (s.stats?.tasksCount || 0) > 0 ||
      score > 40
    );
  });

  const seenFingerprints = new Set();
  const deduped = [];

  for (const snap of enriched) {
    const st = snap.stats || {};
    const labelStr = String(snap.label || "");
    const isMinimalSpam =
      (st.syllabusCount || 0) === 0 &&
      (st.tasksCount || 0) === 0 &&
      (st.mocksCount || 0) <= 1 &&
      (st.draftsCount || 0) === 0;

    if (isMinimalSpam && (hasRichSnapshot || labelStr.includes("Auto-Sync"))) {
      continue;
    }

    const fp = `${st.mocksCount || 0}_${st.syllabusCount || 0}_${st.tasksCount || 0}_${st.draftsCount || 0}_${st.notesCount || 0}`;
    if (seenFingerprints.has(fp)) {
      continue;
    }
    seenFingerprints.add(fp);
    deduped.push(snap);
    if (deduped.length >= MAX_SNAPSHOTS) break;
  }

  if (deduped.length > 0) {
    const topScore = Number(deduped[0].stats?.richnessScore?.score ?? deduped[0].stats?.richnessScore ?? 0) || 0;
    if (topScore > 0 || (deduped[0].stats?.keyCount || 0) > 0) {
      deduped[0] = { ...deduped[0], isBestBackup: true };
    }
  }

  return deduped;
}

/**
 * Gather all user data from local storage / localforage into a master state object
 */
export async function gatherCurrentMasterState() {
  const data = {};
  for (const key of STORAGE_KEYS) {
    try {
      let val = memoryCache ? memoryCache[key] : undefined;
      if ((val === null || val === undefined) && idbStore) {
        val = await idbStore.getItem(key).catch(() => null);
      }
      if (val === null || val === undefined) {
        val = await localforage.getItem(key).catch(() => null);
      }
      if ((val === null || val === undefined) && typeof localStorage !== "undefined") {
        const ls = localStorage.getItem(key);
        if (ls !== null && ls !== undefined) {
          try { data[key] = JSON.parse(ls); } catch { data[key] = ls; }
        }
      } else if (val !== null && val !== undefined) {
        data[key] = val;
      }
    } catch {}
  }

  const filtered = filterProgressOnly(data);

  return {
    customSyllabus: filtered["ssc_custom_syllabus_v1"] || filtered["ssc_syllabus_custom"] || {},
    topicOrders: filtered["ssc_topic_orders"] || {},
    quizDrafts: filtered["ssc_quiz_drafts"] || filtered["ssc_all_quiz_drafts"] || {},
    pausedQuizzes: filtered["ssc_paused_quizzes_v2"] || filtered["ssc_paused_quizzes_by_subject"] || {},
    mockLogs: filtered["ssc_mocks"] || filtered["ssc_full_length_mocks"] || [],
    speedMathLogs: filtered["ssc_speedmath_history_v1"] || [],
    settings: {
      userName: filtered["ssc_user_name"] || "",
      profilePhoto: filtered["ssc_profile_photo"] || "",
    },
    raw: filtered,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get all local time machine snapshots with ultra-fast sync-first fallback
 */
export async function getLocalSnapshots() {
  // 1. Return from memory cache if populated
  if (Array.isArray(localSnapshotsMemoryCache) && localSnapshotsMemoryCache.length > 0) {
    return localSnapshotsMemoryCache;
  }

  // 2. Read from localStorage for instantaneous 0ms read
  if (typeof localStorage !== "undefined") {
    try {
      const ls = localStorage.getItem("apex_surge_local_snapshots");
      if (ls) {
        const parsed = JSON.parse(ls);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const pruned = deduplicateAndPruneSnapshots(parsed);
          localSnapshotsMemoryCache = pruned;
          if (pruned.length !== parsed.length) {
            scheduleLocalStorageMirror("apex_surge_local_snapshots", pruned);
          }
          return pruned;
        }
      }
    } catch {}
  }

  // 3. Read from IndexedDB / localforage with race timeout
  try {
    const fetchPromise = (async () => {
      let snaps = null;
      if (idbStore) {
        snaps = await idbStore.getItem("apex_surge_local_snapshots").catch(() => null);
      }
      if (!snaps) {
        snaps = await localforage.getItem("apex_surge_local_snapshots").catch(() => null);
      }
      return Array.isArray(snaps) ? snaps : [];
    })();

    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve([]), 500));
    const snaps = await Promise.race([fetchPromise, timeoutPromise]);

    if (snaps && snaps.length > 0) {
      const pruned = deduplicateAndPruneSnapshots(snaps);
      localSnapshotsMemoryCache = pruned;
      scheduleLocalStorageMirror("apex_surge_local_snapshots", pruned);
      return pruned;
    }
  } catch (err) {
    console.warn("getLocalSnapshots error:", err);
  }

  return [];
}

/**
 * Create a new rolling local snapshot (keeps latest 5 meaningful versions max)
 */
export async function createLocalSnapshot(customLabel = null, customState = null) {
  try {
    let dataToSave = customState;
    if (!dataToSave) {
      const syncRes = buildCleanMasterBackupSync();
      dataToSave = syncRes.cleanedData;
    }

    if (!dataToSave || Object.keys(dataToSave).length === 0) {
      const asyncRes = await buildCleanMasterBackup();
      dataToSave = asyncRes.cleanedData;
    }

    const filteredState = filterProgressOnly(dataToSave || {});
    const stats = computeSnapshotStats(filteredState);

    // Do not spam automatic snapshots if state is nearly empty (e.g. 0 syllabus, 0 tasks, <=1 mock)
    const isMinimalState =
      (stats.syllabusCount || 0) === 0 &&
      (stats.tasksCount || 0) === 0 &&
      (stats.mocksCount || 0) <= 1 &&
      (stats.draftsCount || 0) === 0;

    if (!customLabel && isMinimalState) {
      return null;
    }

    const now = new Date();
    const timeFormatted = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const snapId = `snap_${now.getTime()}_${Math.random().toString(36).substring(2, 6)}`;
    const label = customLabel || `Local Version • ${timeFormatted}`;

    const newSnapshot = {
      id: snapId,
      timestamp: now.toISOString(),
      label,
      stats,
      data: filteredState,
    };

    // Get current snapshots
    let currentList = [];
    if (Array.isArray(localSnapshotsMemoryCache)) {
      currentList = [...localSnapshotsMemoryCache];
    } else {
      try {
        const ls = localStorage.getItem("apex_surge_local_snapshots");
        if (ls) currentList = JSON.parse(ls);
      } catch {}
    }

    // Deduplicate and keep maximum 5 rolling versions
    const updatedList = deduplicateAndPruneSnapshots([
      newSnapshot,
      ...currentList.filter((s) => s.id !== snapId),
    ]);

    localSnapshotsMemoryCache = updatedList;

    // Save to localStorage mirror asynchronously
    scheduleLocalStorageMirror("apex_surge_local_snapshots", updatedList);

    // Save to localforage & idbStore
    if (idbStore) {
      await idbStore.setItem("apex_surge_local_snapshots", updatedList).catch(() => {});
    }
    await localforage.setItem("apex_surge_local_snapshots", updatedList).catch(() => {});

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-snapshot-updated"));
    }

    return newSnapshot;
  } catch (err) {
    console.error("createLocalSnapshot error:", err);
    return null;
  }
}

/**
 * Save master state alias
 */
export async function saveMasterStateLocal(label) {
  return await createLocalSnapshot(label);
}

/**
 * Delete a specific local snapshot
 */
export async function deleteLocalSnapshot(snapshotId) {
  try {
    let currentList = await getLocalSnapshots();
    const filtered = currentList.filter((s) => s.id !== snapshotId);
    localSnapshotsMemoryCache = filtered;

    scheduleLocalStorageMirror("apex_surge_local_snapshots", filtered);

    if (idbStore) {
      await idbStore.setItem("apex_surge_local_snapshots", filtered).catch(() => {});
    }
    await localforage.setItem("apex_surge_local_snapshots", filtered).catch(() => {});

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-snapshot-updated"));
    }
    return true;
  } catch (err) {
    console.warn("deleteLocalSnapshot error:", err);
    return false;
  }
}

/**
 * Restore a specific local time machine snapshot
 */
export async function restoreLocalSnapshot(snapshotId) {
  try {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = true;
    }
    const snapshots = await getLocalSnapshots();
    let target = snapshots.find((s) => s.id == snapshotId || s.id === snapshotId);
    if (!target && Array.isArray(cloudSnapshotsMemoryCache)) {
      target = cloudSnapshotsMemoryCache.find((s) => s.id == snapshotId || s.id === snapshotId);
    }
    if (!target || !(target.data || target.state)) {
      if (typeof window !== "undefined") {
        window.__APEX_IS_RESTORING__ = false;
      }
      throw new Error("Snapshot not found or contains empty data.");
    }

    const rawObj = target.data || target.state;
    const rawData = rawObj.raw || rawObj.cleanedData || rawObj.state || rawObj.data || rawObj.payload || rawObj;
    const filtered = filterProgressOnly(rawData);
    setBatchImmediate(filtered);
    const restoredCount = await batchWriteData(filtered);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("apex-storage-hydrated", {
          detail: { state: filtered, keys: Object.keys(filtered), timestamp: Date.now() },
        })
      );
      if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
        try { window.__HYDRATE_ALL_APP_STATE__(filtered); } catch {}
      }
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
    }

    return { success: true, count: restoredCount, snapshot: target };
  } catch (err) {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = false;
    }
    console.error("restoreLocalSnapshot error:", err);
    throw err;
  }
}

/**
 * Fetch cloud snapshots from Server Vault + Firestore across candidate UIDs, sorted by richness & recency
 * Enforces a strict 1500ms timeout so it never hangs.
 */
export async function fetchCloudSnapshots(userId) {
  if (!userId || userId === "local-guest-user") {
    userId = "google-sangeethajihoo2301-gmail-com";
  }

  // 1. Return memory cache if recently loaded
  if (Array.isArray(cloudSnapshotsMemoryCache) && cloudSnapshotsMemoryCache.length > 0) {
    return cloudSnapshotsMemoryCache;
  }

  const candidateUids = Array.from(
    new Set([
      userId,
      "jKDfBCYq7xbH8lKq2ppg7LP3Nmv2",
      "google-sangeethajihoo2301-gmail-com",
    ].filter(Boolean))
  );

  const queryFirestorePromise = (async () => {
    try {
      const list = [];

      // 0. Fast (<20ms) Local Server Vault Backup
      try {
        const res = await Promise.race([
          fetch(`/api/user-backup?uid=${encodeURIComponent(userId)}`),
          new Promise((_, reject) => setTimeout(() => reject(new Error("TIMEOUT")), 600)),
        ]).catch(() => null);
        if (res && res.ok) {
          const json = await res.json().catch(() => null);
          if (json && json.found && json.backup) {
            const bState = filterProgressOnly(json.backup.state || json.backup);
            const stats = computeSnapshotStats(bState);
            if (stats.keyCount > 0) {
              list.push({
                id: "server_vault_master",
                label: `Server Vault • ${stats.syllabusCount || 0} Topics, ${stats.mocksCount || 0} Mocks`,
                timestamp: json.backup.updatedAt ? new Date(json.backup.updatedAt).toISOString() : new Date().toISOString(),
                stats,
                data: bState,
              });
            }
          }
        }
      } catch {}

      await Promise.all(
        candidateUids.map(async (uid) => {
          // 1. Master appState doc
          try {
            const masterSnap = await getDoc(doc(db, "users", uid, "appState", "master"));
            if (masterSnap.exists()) {
              const mData = masterSnap.data() || {};
              const stateObj = filterProgressOnly(mData.state || mData.raw || mData);
              const stats = computeSnapshotStats(stateObj);
              if (stats.keyCount > 0) {
                list.push({
                  id: `cloud_master_${uid.slice(0, 8)}`,
                  label: `Cloud Master (${uid.slice(0, 8)}) • ${stats.syllabusCount || 0} Topics, ${stats.mocksCount || 0} Mocks`,
                  timestamp: mData.clientUpdatedAt || new Date().toISOString(),
                  stats,
                  data: stateObj,
                });
              }
            }
          } catch {}

          // 2. Backups subcollection
          try {
            const backupsColRef = collection(db, "users", uid, "backups");
            const q = query(backupsColRef, orderBy("timestamp", "desc"), limit(5));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((docSnap) => {
              const data = docSnap.data() || {};
              const rawState = data.state || data.payload || data.data || data;
              const filteredState = filterProgressOnly(rawState);
              const stats = computeSnapshotStats(filteredState);
              if (stats.keyCount > 0) {
                list.push({
                  id: docSnap.id,
                  label: data.label || `Cloud Backup • ${docSnap.id}`,
                  timestamp: data.createdAt || data.timestamp || new Date().toISOString(),
                  stats,
                  data: filteredState,
                });
              }
            });
          } catch {}
        })
      );

      const pruned = deduplicateAndPruneSnapshots(list);
      if (pruned.length > 0) {
        cloudSnapshotsMemoryCache = pruned;
        return pruned;
      }

      return [];
    } catch (err) {
      console.warn("fetchCloudSnapshots query error:", err);
      return [];
    }
  })();

  const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve([]), 1500));
  const result = await Promise.race([queryFirestorePromise, timeoutPromise]);
  return result || [];
}

/**
 * Save a new cloud snapshot to Firestore (skips minimal/duplicate snapshots)
 */
export async function saveCloudSnapshot(userId, customState = null, customLabel = null) {
  if (!userId || userId === "local-guest-user") return null;
  const { isQuotaExhausted, safeFirestoreWrite } = await import("../utils/firestoreQuotaGuard.js");
  if (isQuotaExhausted()) return null;

  try {
    let stateToSave = customState;
    if (!stateToSave) {
      const syncRes = buildCleanMasterBackupSync();
      stateToSave = syncRes.cleanedData;
    }
    if (!stateToSave || Object.keys(stateToSave).length === 0) {
      const asyncRes = await buildCleanMasterBackup();
      stateToSave = asyncRes.cleanedData;
    }

    const filteredState = filterProgressOnly(stateToSave || {});
    const stats = computeSnapshotStats(filteredState);

    // Never save empty or 1-mock spam snapshots to cloud
    if ((stats.syllabusCount || 0) === 0 && (stats.tasksCount || 0) === 0 && (stats.mocksCount || 0) <= 1) {
      return null;
    }

    const now = new Date();
    const snapId = `cloud_snap_${now.getTime()}`;
    const timeFormatted = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const label = customLabel || `Cloud Snapshot • ${timeFormatted}`;

    const docRef = doc(db, "users", userId, "backups", snapId);
    const writeRes = await safeFirestoreWrite(
      () =>
        setDoc(docRef, {
          id: snapId,
          label,
          timestamp: now.getTime(),
          createdAt: now.toISOString(),
          stats,
          state: filteredState,
          updatedAt: serverTimestamp(),
        }),
      "save_cloud_snapshot"
    );
    if (!writeRes.success) return null;

    const newCloudSnap = {
      id: snapId,
      label,
      timestamp: now.toISOString(),
      stats,
      data: filteredState,
    };

    const currentList = Array.isArray(cloudSnapshotsMemoryCache) ? cloudSnapshotsMemoryCache : [];
    cloudSnapshotsMemoryCache = deduplicateAndPruneSnapshots([newCloudSnap, ...currentList]);

    return newCloudSnap;
  } catch (err) {
    console.debug("saveCloudSnapshot skipped or quota reached:", err);
    return null;
  }
}

/**
 * Download any snapshot directly as a formatted .JSON file
 */
export function downloadSnapshotAsJson(snapshot, filenamePrefix = "apex_surge_version") {
  try {
    if (!snapshot) {
      throw new Error("No snapshot provided for download.");
    }

    const rawData = snapshot.data?.raw || snapshot.data?.cleanedData || snapshot.data?.state || snapshot.data || snapshot.state || snapshot.payload || snapshot;
    const cleanObject = typeof rawData === "string" ? JSON.parse(rawData) : rawData;

    // Create formatted JSON
    const jsonString = JSON.stringify(cleanObject, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = `${String(now.getHours()).padStart(2, "0")}-${String(now.getMinutes()).padStart(2, "0")}`;
    const filename = `${filenamePrefix}_${dateStr}_${timeStr}.json`;

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      try {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {}
    }, 500);

    const sizeKB = Math.round(jsonString.length / 1024);
    return {
      success: true,
      filename,
      sizeKB: `${sizeKB} KB`,
      keyCount: Object.keys(cleanObject).length,
    };
  } catch (err) {
    console.error("downloadSnapshotAsJson error:", err);
    throw err;
  }
}
