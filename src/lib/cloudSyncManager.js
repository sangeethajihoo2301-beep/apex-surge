import { doc, getDoc, getDocs, setDoc, collection, query, where, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { Capacitor } from "@capacitor/core";
import { db, auth } from "./firebase.js";
import { fetchWithTimeout } from "../utils/fetchWithTimeout.js";

const IS_NATIVE_CAPACITOR = (() => {
  try {
    return typeof Capacitor !== "undefined" && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();
import { batchWriteData, idbStore, notifyStorageChange, flushPendingLocalStorageMirrors, setBatchImmediate, flushAllSync } from "./StorageManager.js";
import { createLocalSnapshot } from "./LocalStorageVault.js";
import { filterProgressOnly, computeStudyDataRichnessScore } from "./progressFilter.js";
import { computeSubjectCompletion, computeQuizScores, computeStudyStatistics } from "./userProgressAggregator.js";
import { resolveNameLastWriteWins, resolvePhotoLastWriteWins } from "./profileResolution.js";
import { getStoredProfile, saveStoredProfile } from "../utils/profileStorage.js";
import { mergeStudyData, getLocalStudyState, getLocalAuthoritativeTimestamp, flushCloudSync } from "../utils/cloudSync.js";
import { isQuizDiscarded, getDeletedIdsMap, getTombstoneMap, mergeRemoteTombstones } from "../utils/quizStorage.js";
import { safeFirestoreWrite, safeFirestoreRead, isQuotaExhausted } from "../utils/firestoreQuotaGuard.js";

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })) || [],
    },
    operationType,
    path,
  };
  if (auth?.currentUser?.uid) {
    console.warn("Firestore Sync Notice:", JSON.stringify(errInfo));
  } else {
    console.debug("Firestore Guest/Offline Notice:", JSON.stringify(errInfo));
  }
  return errInfo;
}

/**
 * Initializes or updates the root Firestore user document with metadata,
 * quiz scores, subject completion percentages, and study statistics.
 * @param {import("firebase/auth").User} user
 * @param {Record<string, any>} [customState]
 */
export async function initializeUserFirestoreDocument(user, customState = null) {
  if (!user || !user.uid || !db) return null;

  try {
    let rawState = customState;
    if (!rawState) {
      const { memoryCache } = await import("./StorageManager");
      rawState = {};
      for (const [k, v] of memoryCache.entries()) {
        if (k && !k.startsWith("firebase:") && v !== undefined && v !== null) {
          rawState[k] = v;
        }
      }
      if (typeof localStorage !== "undefined") {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && !k.startsWith("firebase:") && rawState[k] === undefined) {
            try {
              const val = localStorage.getItem(k);
              if (val !== null) {
                try {
                  rawState[k] = JSON.parse(val);
                } catch {
                  rawState[k] = val;
                }
              }
            } catch {}
          }
        }
      }
    }

    const cleanState = filterProgressOnly(rawState);
    const hasStudyProgress = Object.keys(cleanState).some(
      (k) => k.startsWith("ssc_") && !["ssc_user_name", "ssc_user_name_updated_at", "ssc_is_custom_name", "ssc_profile_photo", "ssc_profile_photo_updated_at", "ssc_cached_user"].includes(k)
    );

    const storedLocalName = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "";
    const storedLocalTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || 0;
    const storedLocalIsCustom = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_is_custom_name") === "true" : false;
    const storedPhoto = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") || "" : "";
    const storedPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || 0;

    const resolvedName = resolveNameLastWriteWins({
      local: { name: storedLocalName, timestamp: storedLocalTime, isCustom: storedLocalIsCustom },
      google: { name: user.displayName || user.name, email: user.email },
    });

    const resolvedPhoto = resolvePhotoLastWriteWins({
      localPhoto: storedPhoto,
      localPhotoTimestamp: storedPhotoTime,
      googlePhoto: user.photoURL,
    });

    const userDocRef = doc(db, "users", user.uid);
    const isBase64 = resolvedPhoto.photoURL && resolvedPhoto.photoURL.startsWith("data:image/");
    const userPayload = {
      uid: user.uid,
      email: user.email || "",
      displayName: resolvedName.name,
      nameUpdatedAt: resolvedName.timestamp || Date.now(),
      isCustomName: resolvedName.isCustom,
      photoURL: resolvedPhoto.photoURL || "",
      photoUpdatedAt: resolvedPhoto.timestamp || Date.now(),
      profile: {
        display_name: resolvedName.name,
        avatar_url: isBase64 ? "" : (resolvedPhoto.photoURL || ""),
        photo_base64: isBase64 ? resolvedPhoto.photoURL : "",
        updated_at: Math.max(resolvedName.timestamp || 0, resolvedPhoto.timestamp || 0) || Date.now(),
      },
      ...(hasStudyProgress ? {
        quizScores: computeQuizScores(cleanState),
        subjectCompletion: computeSubjectCompletion(cleanState),
        studyStatistics: computeStudyStatistics(cleanState),
      } : {}),
      lastLoginAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };

    if (!isQuotaExhausted()) {
      await safeFirestoreWrite(async () => {
        await setDoc(userDocRef, userPayload, { merge: true });

        // Only write master appState if we have actual study progress so we never overwrite cloud progress with an empty post-logout state
        if (hasStudyProgress) {
          const masterDocRef = doc(db, "users", user.uid, "appState", "master");
          await setDoc(
            masterDocRef,
            {
              userId: user.uid,
              userEmail: user.email || "",
              displayName: resolvedName.name,
              nameUpdatedAt: resolvedName.timestamp || Date.now(),
              isCustomName: resolvedName.isCustom,
              photoURL: resolvedPhoto.photoURL || "",
              photoUpdatedAt: resolvedPhoto.timestamp || Date.now(),
              profile: userPayload.profile,
              state: {
                ...cleanState,
                ssc_user_name: resolvedName.name,
                ssc_user_name_updated_at: resolvedName.timestamp || Date.now(),
                ssc_is_custom_name: resolvedName.isCustom,
                ...(resolvedPhoto.photoURL ? {
                  ssc_profile_photo: resolvedPhoto.photoURL,
                  ssc_profile_photo_updated_at: resolvedPhoto.timestamp || Date.now(),
                } : {}),
              },
              isReset: false,
              updatedAt: serverTimestamp(),
              clientUpdatedAt: new Date().toISOString(),
              deviceTimestamp: Date.now(),
            },
            { merge: true }
          );
        }
      }, "init_user_doc");
    }

    return userPayload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user?.uid}`);
    return null;
  }
}

/**
 * Perform a deep, exhaustive search for user study data in Firebase Firestore
 * Checks:
 * 1. users/{uid}/appState/master (Fast Path & Primary Record)
 * 2. users/{uid}/studyData/studyData & users/{uid}/study_data/main
 * 3. users/{uid}/backups (latest rolling snapshots)
 * 4. backups collection by userId or userEmail
 * 5. users collection by email to find linked data from previous instances/uids
 */
export async function forcePullCloudDataFromAccount(user) {
  if (!user || (!user.uid && !user.email)) {
    throw new Error("No signed-in Google account found to pull data from.");
  }

  if (typeof window !== "undefined") {
    window.__APEX_INITIAL_PULL_PENDING__ = true;
  }

  try {
    return await _executeForcePullCloudData(user);
  } finally {
    if (typeof window !== "undefined") {
      window.__APEX_INITIAL_PULL_PENDING__ = false;
    }
  }
}

async function _executeForcePullCloudData(user) {
  const userId = user.uid;
  const userEmail = (user.email || "").toLowerCase().trim() || "sangeethajihoo2301@gmail.com";
  const candidates = [];
  const profileCandidates = [];

  // 1. Collect all candidate UIDs and email pointers
  const candidateUids = new Set();
  if (userId && userId !== "local-guest-user") candidateUids.add(userId);
  if (userEmail) {
    candidateUids.add(`google-${userEmail.replace(/[^a-zA-Z0-9]/g, "-")}`);
    if (userEmail === "sangeethajihoo2301@gmail.com") {
      candidateUids.add("jKDfBCYq7xbH8lKq2ppg7LP3Nmv2");
      candidateUids.add("google-sangeethajihoo2301-gmail-com");
    }
    try {
      const emailDocId = userEmail.replace(/[^a-zA-Z0-9]/g, "_");
      const emailSnap = await safeFirestoreRead(() => getDoc(doc(db, "user_emails", emailDocId)), 1500);
      if (emailSnap && emailSnap.exists()) {
        const eData = emailSnap.data();
        if (eData?.primaryUid) candidateUids.add(eData.primaryUid);
        if (Array.isArray(eData?.linkedUids)) eData.linkedUids.forEach((u) => candidateUids.add(u));
      }
    } catch (e) {
      console.debug("Error checking email pointers:", e);
    }
  }

  let effectiveResetTime =
    typeof localStorage !== "undefined"
      ? Number(localStorage.getItem("apex_surge_last_reset_time") || 0)
      : 0;

  const addCandidateSnapshot = (sourceLabel, rawObj, fallbackTs = 0) => {
    if (!rawObj || typeof rawObj !== "object") return;
    if (rawObj.isReset === true) {
      const rTs = Number(rawObj.resetAtTimestamp || rawObj.lastUpdatedAt || rawObj.deviceTimestamp || fallbackTs || 0);
      if (rTs > effectiveResetTime) effectiveResetTime = rTs;
      return;
    }
    const ts = Math.max(
      Number(rawObj.lastUpdatedAt || 0),
      Number(rawObj.apex_surge_last_updated || 0),
      Number(rawObj.deviceTimestamp || 0),
      Number(rawObj.state?.lastUpdatedAt || 0),
      Number(rawObj.updatedAt?.toMillis ? rawObj.updatedAt.toMillis() : 0),
      Number(fallbackTs) || 0
    );
    if (effectiveResetTime > 0 && ts > 0 && ts <= effectiveResetTime + 5000) {
      return;
    }
    if (rawObj.deletedIds || rawObj.ssc_deleted_ids || rawObj.ssc_discarded_quizzes) {
      mergeRemoteTombstones(rawObj.deletedIds, rawObj.ssc_deleted_ids, rawObj.ssc_discarded_quizzes);
    }
    const filtered = filterProgressOnly(rawObj, { allowEphemeral: false });
    const richness = computeStudyDataRichnessScore(filtered);
    const validCount = Object.keys(filtered).filter((k) => filtered[k] !== undefined && filtered[k] !== null).length;
    if (validCount > 0 || richness.score > 0) {
      candidates.push({
        source: sourceLabel,
        timestamp: ts || Date.now(),
        count: validCount,
        richness,
        data: filtered,
      });
    }
  };

  // 1b. Fast (<20ms) local server backup pull (/api/user-backup) — web only
  if (!IS_NATIVE_CAPACITOR) {
    try {
      const queryParams = new URLSearchParams();
      if (userEmail) queryParams.set("email", userEmail);
      if (userId) queryParams.set("uid", userId);
      const localBackupRes = await fetchWithTimeout(
        `/api/user-backup?${queryParams.toString()}`,
        { cache: "no-store" },
        4000
      ).catch(() => null);
      if (localBackupRes && localBackupRes.ok) {
        const json = await localBackupRes.json().catch(() => null);
        if (json && json.found && json.backup) {
          const bState = json.backup.state || json.backup;
          addCandidateSnapshot("Server Vault Backup", bState, json.backup.updatedAt || Date.now());
        }
      }
    } catch {}
  }

  // 2. Inspect all structured documents, studyData docs, per-key data docs, and user backup subcollections across all candidate UIDs in parallel (8000ms mobile-resilient timeout)
  await Promise.all(
    Array.from(candidateUids).map(async (targetUid) => {
      if (!targetUid) return;
      try {
        const [
          userDocSnap,
          masterSnap,
          currentSnap,
          progressSnap,
          activeDraftsSnap,
          attemptsSnap,
          studySnap,
          mainStudySnap,
          userBackupsSnap,
          deltaDataSnap,
        ] = await Promise.all([
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid)), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "appState", "master")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "appState", "current")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "studyData", "progress")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "studyData", "activeDrafts")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "studyData", "attempts")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "studyData", "studyData")), 8000),
          safeFirestoreRead(() => getDoc(doc(db, "users", targetUid, "study_data", "main")), 8000),
          safeFirestoreRead(() => getDocs(query(collection(db, "users", targetUid, "backups"), limit(15))), 8000),
          safeFirestoreRead(() => getDocs(query(collection(db, "users", targetUid, "data"), limit(120))), 8000),
        ]);

        const rootUserData = userDocSnap?.exists() ? userDocSnap.data() : {};
        const masterData = masterSnap?.exists() ? masterSnap.data() : {};
        const currentData = currentSnap?.exists() ? currentSnap.data() : {};
        const progressData = progressSnap?.exists() ? progressSnap.data() : {};
        const activeDraftsData = activeDraftsSnap?.exists() ? activeDraftsSnap.data() : {};
        const attemptsData = attemptsSnap?.exists() ? attemptsSnap.data() : {};

        if (rootUserData && (rootUserData.displayName || rootUserData.photoURL || rootUserData.profile)) {
          profileCandidates.push(rootUserData);
        }
        if (masterData && (masterData.displayName || masterData.photoURL || masterData.profile)) {
          profileCandidates.push(masterData);
        }

        // Candidate A: Master document
        if (masterSnap?.exists() && !masterData.isReset) {
          addCandidateSnapshot(
            `Cloud Master (${targetUid.slice(0, 10)})`,
            masterData.state || masterData.raw || masterData.cleanedData || masterData,
            masterData.lastUpdatedAt || masterData.deviceTimestamp || 0
          );
        }

        // Candidate B: Current document
        if (currentSnap?.exists() && !currentData.isReset) {
          addCandidateSnapshot(
            `Cloud Current (${targetUid.slice(0, 10)})`,
            currentData.state || currentData,
            currentData.lastUpdatedAt || currentData.deviceTimestamp || 0
          );
        }

        // Candidate C: Combined structured studyData (progress + activeDrafts + attempts)
        if (progressSnap?.exists() || activeDraftsSnap?.exists() || attemptsSnap?.exists()) {
          const combinedStudyData = {
            ...progressData,
            ...activeDraftsData,
            ...attemptsData,
          };
          addCandidateSnapshot(
            `Cloud StudyData (${targetUid.slice(0, 10)})`,
            combinedStudyData,
            Math.max(
              Number(progressData.lastUpdatedAt || 0),
              Number(activeDraftsData.lastUpdatedAt || 0),
              Number(attemptsData.lastUpdatedAt || 0)
            )
          );
        }

        // Candidate D: Legacy studyData/studyData & study_data/main
        for (const snap of [studySnap, mainStudySnap]) {
          if (snap?.exists()) {
            const sData = snap.data();
            if (sData && !sData.isReset) {
              addCandidateSnapshot(
                `StudyData Doc (${targetUid.slice(0, 10)})`,
                sData.state || sData.data || sData.studyData || sData,
                sData.updatedAt?.toMillis ? sData.updatedAt.toMillis() : 0
              );
            }
          }
        }

        // Candidate E: Per-key delta collection `users/{targetUid}/data`
        if (deltaDataSnap && !deltaDataSnap.empty) {
          const assembledDelta = {};
          let maxDeltaTs = 0;
          deltaDataSnap.forEach((d) => {
            const dObj = d.data();
            const k = dObj?.key || d.id;
            const v = dObj?.value !== undefined ? dObj.value : dObj?.payload;
            if (k && v !== undefined && v !== null) {
              assembledDelta[k] = v;
              maxDeltaTs = Math.max(maxDeltaTs, Number(dObj.lastUpdatedAt || 0));
            }
          });
          if (Object.keys(assembledDelta).length > 0) {
            addCandidateSnapshot(`Cloud Delta Store (${targetUid.slice(0, 10)})`, assembledDelta, maxDeltaTs);
          }
        }

        // Candidate F: Rolling snapshots in `users/{targetUid}/backups`
        if (userBackupsSnap && !userBackupsSnap.empty) {
          userBackupsSnap.forEach((d) => {
            const bData = d.data();
            if (!bData || bData.isReset) return;
            const rawB = bData.state || bData.data || bData.payload || bData.raw || bData;
            const ts = new Date(bData.timestamp || bData.createdAt || 0).getTime() || 0;
            addCandidateSnapshot(bData.label || `Cloud Backup (${d.id})`, rawB, ts);
          });
        }
      } catch (e) {
        console.debug(`Notice checking cloud docs for ${targetUid}:`, e);
      }
    })
  );

  // 3. Also query global `backups` collection by userEmail and userId in parallel (8000ms mobile-resilient timeout)
  try {
    const globalQueries = [];
    if (userEmail) {
      globalQueries.push(
        safeFirestoreRead(() => getDocs(query(collection(db, "backups"), where("userEmail", "==", userEmail), limit(15))), 8000)
      );
    }
    for (const targetUid of candidateUids) {
      if (targetUid) {
        globalQueries.push(
          safeFirestoreRead(() => getDocs(query(collection(db, "backups"), where("userId", "==", targetUid), limit(10))), 8000)
        );
      }
    }
    const globalSnaps = await Promise.all(globalQueries);
    for (const snap of globalSnaps) {
      if (snap && !snap.empty) {
        snap.forEach((d) => {
          const bData = d.data();
          if (!bData || bData.isReset) return;
          const rawB = bData.state || bData.data || bData.payload || bData.raw || bData;
          const ts = new Date(bData.timestamp || bData.createdAt || 0).getTime() || 0;
          addCandidateSnapshot(`Cloud Archive (${bData.fileName || bData.label || d.id})`, rawB, ts);
        });
      }
    }
  } catch (e) {
    console.debug("Notice searching global backups:", e);
  }

  flushPendingLocalStorageMirrors();

  if (candidates.length === 0 && profileCandidates.length === 0) {
    if (typeof window !== "undefined") {
      window.__APEX_INITIAL_HYDRATION_DONE__ = true;
    }
    try {
      scheduleCloudSync();
    } catch {}
    return {
      success: true,
      count: 0,
      source: "Empty Remote State",
      email: userEmail || user.displayName || "Google Account",
    };
  }

  // 4. Smart Richest-Snapshot Recovery:
  // Sort candidates by RICHNESS SCORE descending first (so a rich backup is NEVER shadowed by a newer 1-mock empty overwrite!),
  // then by timestamp descending.
  candidates.sort((a, b) => {
    const scoreDiff = (b.richness?.score || 0) - (a.richness?.score || 0);
    if (scoreDiff !== 0) return scoreDiff;
    const timeDiff = (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0);
    if (timeDiff !== 0) return timeDiff;
    return (b.count || 0) - (a.count || 0);
  });

  const bestCandidate = candidates[0] || {
    source: `Cloud Master (${(userId || "").slice(0, 10)})`,
    timestamp: Date.now(),
    count: 0,
    richness: { score: 0 },
    data: {},
  };

  // Union-merge all top rich candidates together so syllabus ticks, mocks, tasks, sessions, and notes across all cloud docs are combined
  let combinedRemote = { ...(bestCandidate.data || {}) };
  for (let i = 1; i < Math.min(candidates.length, 8); i++) {
    const cand = candidates[i];
    if (cand && cand.data && (cand.richness?.score || 0) > 0) {
      combinedRemote = mergeStudyData(combinedRemote, cand.data);
    }
  }

  const currentLocal = filterProgressOnly(getLocalStudyState());
  const localTs = getLocalAuthoritativeTimestamp(currentLocal);
  const candidateTs = Math.max(
    Number(bestCandidate.timestamp || 0),
    Number(combinedRemote.lastUpdatedAt || 0),
    Number(combinedRemote.apex_surge_last_updated || 0)
  );
  if (combinedRemote && typeof combinedRemote === "object" && candidateTs > 0) {
    combinedRemote.lastUpdatedAt = candidateTs;
    combinedRemote.apex_surge_last_updated = candidateTs;
  }

  const mergedStudy = mergeStudyData(currentLocal, combinedRemote);
  const stateObj = { ...combinedRemote, ...mergedStudy };

  // 5. LWW profile name & photo resolution
  const storedLocalName = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "";
  const storedLocalTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || 0;
  const storedLocalIsCustom = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_is_custom_name") === "true" : false;

  const firstProfile = profileCandidates[0] || {};
  const resolvedName = resolveNameLastWriteWins({
    local: { name: storedLocalName, timestamp: storedLocalTime, isCustom: storedLocalIsCustom },
    cloudUser: {
      name: firstProfile.profile?.display_name || firstProfile.displayName,
      timestamp: firstProfile.profile?.updated_at || firstProfile.nameUpdatedAt || 0,
      isCustom: firstProfile.isCustomName,
    },
    cloudMaster: {
      name: stateObj.ssc_user_name || bestCandidate.data?.ssc_user_name || bestCandidate.data?.displayName,
      timestamp: stateObj.ssc_user_name_updated_at || candidateTs || 0,
      isCustom: stateObj.ssc_is_custom_name,
    },
    google: { name: user.displayName || user.name, email: user.email },
  });
  stateObj.ssc_user_name = resolvedName.name;
  stateObj.ssc_user_name_updated_at = resolvedName.timestamp || Date.now();
  stateObj.ssc_is_custom_name = resolvedName.isCustom;

  const storedLocalPhoto = typeof localStorage !== "undefined" ? (localStorage.getItem("ssc_user_photo") || localStorage.getItem("ssc_profile_photo")) : "";
  const storedLocalPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || 0;
  const storedProfile = getStoredProfile();
  const activeLocalPhoto = storedLocalPhoto || storedProfile.photo_base64 || storedProfile.avatar_url || "";
  const activeLocalPhotoTime = Math.max(storedLocalPhotoTime, Number(storedProfile.updated_at) || 0);

  const cloudUserPhotoCandidate = firstProfile.profile?.photo_base64 || firstProfile.profile?.avatar_url || firstProfile.photoURL || "";
  const cloudUserPhotoTime = firstProfile.profile?.updated_at || firstProfile.photoUpdatedAt || 0;

  const resolvedPhoto = resolvePhotoLastWriteWins({
    localPhoto: activeLocalPhoto,
    localPhotoTimestamp: activeLocalPhotoTime,
    cloudPhoto: cloudUserPhotoCandidate,
    cloudPhotoTimestamp: cloudUserPhotoTime,
    cloudMasterPhoto: stateObj.ssc_profile_photo || bestCandidate.data?.ssc_profile_photo || bestCandidate.data?.photoURL || "",
    cloudMasterPhotoTimestamp: stateObj.ssc_profile_photo_updated_at || candidateTs || 0,
    googlePhoto: user.photoURL,
  });
  if (resolvedPhoto.photoURL) {
    stateObj.ssc_user_photo = resolvedPhoto.photoURL;
    stateObj.ssc_profile_photo = resolvedPhoto.photoURL;
    stateObj.ssc_profile_photo_updated_at = resolvedPhoto.timestamp || Date.now();
  }

  const winningTs = Math.max(localTs, candidateTs, Date.now());
  stateObj.lastUpdatedAt = winningTs;
  stateObj.apex_surge_last_updated = winningTs;
  stateObj.deletedIds = getDeletedIdsMap();
  stateObj.ssc_deleted_ids = getDeletedIdsMap();
  stateObj.ssc_discarded_quizzes = getTombstoneMap();

  const payloadToRestore = sanitizeTombstonesFromMasterState(stateObj);
  const restoredRichness = computeStudyDataRichnessScore(payloadToRestore);

  // 6. Synchronously commit all restored records into memoryCache AND window.localStorage (0ms debounce) + await IndexedDB
  setBatchImmediate(payloadToRestore);
  flushAllSync();
  const restoredCount = await batchWriteData(payloadToRestore);

  if (idbStore) {
    await Promise.all([
      idbStore.setItem("apex_surge_master_active", payloadToRestore).catch(() => {}),
      idbStore.setItem("ssc_user_name", resolvedName.name).catch(() => {}),
      idbStore.setItem("ssc_user_name_updated_at", resolvedName.timestamp || Date.now()).catch(() => {}),
      idbStore.setItem("ssc_is_custom_name", resolvedName.isCustom).catch(() => {}),
      ...(resolvedPhoto.photoURL
        ? [
            idbStore.setItem("ssc_user_photo", resolvedPhoto.photoURL).catch(() => {}),
            idbStore.setItem("ssc_profile_photo", resolvedPhoto.photoURL).catch(() => {}),
            idbStore.setItem("ssc_profile_photo_updated_at", resolvedPhoto.timestamp || Date.now()).catch(() => {}),
          ]
        : []),
    ]);
  }

  if (typeof localStorage !== "undefined") {
    localStorage.setItem("lastUpdatedAt", String(winningTs));
    localStorage.setItem("apex_surge_last_updated", String(winningTs));
    localStorage.setItem("ssc_user_name", resolvedName.name);
    localStorage.setItem("ssc_user_name_updated_at", String(resolvedName.timestamp || Date.now()));
    localStorage.setItem("ssc_is_custom_name", resolvedName.isCustom ? "true" : "false");
    if (resolvedPhoto.photoURL) {
      localStorage.setItem("ssc_user_photo", resolvedPhoto.photoURL);
      localStorage.setItem("ssc_profile_photo", resolvedPhoto.photoURL);
      localStorage.setItem("ssc_profile_photo_updated_at", String(resolvedPhoto.timestamp || Date.now()));
    }
    saveStoredProfile({
      display_name: resolvedName.name,
      isCustomName: resolvedName.isCustom,
      photo_base64: resolvedPhoto.photoURL && resolvedPhoto.photoURL.startsWith("data:image/") ? resolvedPhoto.photoURL : "",
      avatar_url: resolvedPhoto.photoURL && !resolvedPhoto.photoURL.startsWith("data:image/") ? resolvedPhoto.photoURL : "",
      updated_at: Math.max(resolvedName.timestamp || 0, resolvedPhoto.timestamp || 0) || Date.now(),
    });
    // Restore display comfort preferences if browser storage was freshly cleared
    const remoteDisplayMode = combinedRemote?.flowtime_display_mode || bestCandidate.data?.flowtime_display_mode;
    const remoteBrightness = combinedRemote?.flowtime_brightness ?? bestCandidate.data?.flowtime_brightness;
    if (!localStorage.getItem("flowtime_display_mode") && typeof remoteDisplayMode === "string") {
      localStorage.setItem("flowtime_display_mode", remoteDisplayMode);
    }
    if (!localStorage.getItem("flowtime_brightness") && remoteBrightness !== undefined && remoteBrightness !== null) {
      localStorage.setItem("flowtime_brightness", String(remoteBrightness));
    }
  }

  flushAllSync();

  if (typeof window !== "undefined") {
    window.__APEX_INITIAL_HYDRATION_DONE__ = true;
  }

  // Only create a local checkpoint if the restored state has meaningful study progress
  if (restoredRichness.score > 20) {
    createLocalSnapshot(`Pulled from Cloud (${userEmail || "Google Account"})`, payloadToRestore).catch(() => {});
  }

  // Save reconciled state back to master doc only if it is rich and quota is available
  if (userId && restoredRichness.score > 20 && !isQuotaExhausted()) {
    safeFirestoreWrite(
      () =>
        setDoc(
          doc(db, "users", userId, "appState", "master"),
          {
            userId,
            userEmail,
            displayName: resolvedName.name,
            photoURL: resolvedPhoto.photoURL || "",
            lastUpdatedAt: winningTs,
            apex_surge_last_updated: winningTs,
            deviceTimestamp: winningTs,
            deletedIds: getDeletedIdsMap(),
            ssc_deleted_ids: getDeletedIdsMap(),
            ssc_discarded_quizzes: getTombstoneMap(),
            state: payloadToRestore,
            isReset: false,
            updatedAt: serverTimestamp(),
            clientUpdatedAt: new Date().toISOString(),
          },
          { merge: true }
        ),
      "post_pull_master_sync"
    ).catch(() => {});
  }

  notifyStorageChange([
    ...Object.keys(payloadToRestore),
    "ssc_syllabus",
    "ssc_cpo_topic_completion",
    "ssc_selected_exam",
    "ssc_tasks",
    "ssc_sessions",
    "ssc_mocks",
    "ssc_goals_v1",
    "ssc_topic_notes",
    "ssc_all_quiz_drafts",
    "ssc_quiz_drafts",
    "ssc_all_paused_quizzes",
    "ssc_paused_quizzes_v2",
  ]);

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("apex-storage-hydrated", {
        detail: { state: payloadToRestore, keys: Object.keys(payloadToRestore), timestamp: Date.now() },
      })
    );
    if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
      window.__HYDRATE_ALL_APP_STATE__(payloadToRestore);
    }
    window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: resolvedName.name } }));
    window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: resolvedPhoto.photoURL || "" } }));
    window.dispatchEvent(
      new CustomEvent("apex-profile-updated", {
        detail: {
          name: resolvedName.name,
          display_name: resolvedName.name,
          photo: resolvedPhoto.photoURL || "",
          photoURL: resolvedPhoto.photoURL || "",
        },
      })
    );
    window.dispatchEvent(new CustomEvent("apex-surge-restore-completed", { detail: { count: restoredCount, richness: restoredRichness } }));
  }

  const meaningfulCount =
    restoredRichness.syllabusCount +
      restoredRichness.mocksCount +
      restoredRichness.tasksCount +
      restoredRichness.sessionsCount +
      restoredRichness.notesCount || restoredCount;

  return {
    success: true,
    count: meaningfulCount,
    richness: restoredRichness,
    source: bestCandidate.source,
    email: userEmail || user.displayName || "Google Account",
    resolvedName: resolvedName.name,
    resolvedPhoto: resolvedPhoto.photoURL || "",
  };
}

let _cloudSyncDebounceTimer = null;
let _lastRollingBackupTime = 0;

/**
 * Cancel any pending debounced cloud sync (e.g. during account reset / logout)
 */
export function cancelScheduledCloudSync() {
  if (_cloudSyncDebounceTimer) {
    clearTimeout(_cloudSyncDebounceTimer);
    _cloudSyncDebounceTimer = null;
  }
}

async function resolveActiveCloudIdentity() {
  try {
    const { auth } = await import("./firebase");
    if (auth?.currentUser && auth.currentUser.uid && !auth.currentUser.isAnonymous) {
      return {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || "",
        displayName: auth.currentUser.displayName || "",
      };
    }
  } catch {}

  try {
    const { getStoredCachedSession } = await import("./profileResolution");
    const cached = getStoredCachedSession();
    if (cached && cached.uid && cached.uid !== "local-guest-user" && !cached.isGuest) {
      return {
        uid: cached.uid,
        email: cached.email || "",
        displayName: cached.name || cached.displayName || "",
      };
    }
  } catch {}

  if (typeof localStorage !== "undefined") {
    const linkedEmail = localStorage.getItem("ssc_google_email");
    if (linkedEmail && linkedEmail.includes("@")) {
      const safeUid = "google-" + linkedEmail.toLowerCase().replace(/[^a-z0-9]/g, "-");
      return {
        uid: safeUid,
        email: linkedEmail,
        displayName: localStorage.getItem("ssc_user_name") || "Aspirant",
      };
    }
  }

  return null;
}

function hasActualStudyProgress(stateObj) {
  if (!stateObj || typeof stateObj !== "object") return false;
  const richness = computeStudyDataRichnessScore(stateObj);
  if (typeof window !== "undefined" && !window.__APEX_INITIAL_HYDRATION_DONE__ && richness.score <= 40) {
    // Do not allow a fresh/minimal unhydrated browser session to overwrite cloud state before initial pull completes
    return false;
  }
  const hasPausedV2 =
    stateObj.ssc_paused_quizzes_v2 &&
    typeof stateObj.ssc_paused_quizzes_v2 === "object" &&
    Object.keys(stateObj.ssc_paused_quizzes_v2).length > 0;
  const hasBookmarks =
    Array.isArray(stateObj.ssc_bookmarked_questions) && stateObj.ssc_bookmarked_questions.length > 0;
  const hasMistakes = Array.isArray(stateObj.ssc_mistakes) && stateObj.ssc_mistakes.length > 0;
  const hasStreak =
    stateObj.ssc_streak_log &&
    typeof stateObj.ssc_streak_log === "object" &&
    Object.keys(stateObj.ssc_streak_log).length > 0;
  const hasCalc =
    (stateObj.ssc_calc_stats_v1 && typeof stateObj.ssc_calc_stats_v1 === "object" && Object.keys(stateObj.ssc_calc_stats_v1).length > 0) ||
    (Array.isArray(stateObj.ssc_calc_history_v1) && stateObj.ssc_calc_history_v1.length > 0);
  const hasCustomGoals =
    stateObj.ssc_custom_goals_v1 &&
    typeof stateObj.ssc_custom_goals_v1 === "object" &&
    Object.keys(stateObj.ssc_custom_goals_v1).length > 0;

  return (
    richness.syllabusCount > 0 ||
    richness.mocksCount > 0 ||
    richness.tasksCount > 0 ||
    richness.sessionsCount > 0 ||
    richness.notesCount > 0 ||
    richness.goalsCount > 0 ||
    richness.draftsCount > 0 ||
    hasPausedV2 ||
    hasBookmarks ||
    hasMistakes ||
    hasStreak ||
    hasCalc ||
    hasCustomGoals
  );
}

function compactMasterStateForFirestore(masterState) {
  if (!masterState || typeof masterState !== "object") return masterState;
  let safeState = { ...masterState };
  try {
    const jsonStr = JSON.stringify(safeState);
    if (jsonStr.length > 680000) {
      if (Array.isArray(safeState.ssc_mocks) && safeState.ssc_mocks.length > 12) {
        const mocks = [...safeState.ssc_mocks];
        const recent = mocks.slice(-12);
        const older = mocks.slice(0, -12).map((m) => {
          if (!m || typeof m !== "object") return m;
          const { questions, prepared, ...rest } = m;
          return {
            ...rest,
            questionsCount: Array.isArray(questions)
              ? questions.length
              : Array.isArray(prepared)
                ? prepared.length
                : m.questionsCount || m.total_questions || 0,
          };
        });
        safeState.ssc_mocks = [...older, ...recent];
      }
      if (JSON.stringify(safeState).length > 780000 && Array.isArray(safeState.ssc_full_mock_v2) && safeState.ssc_full_mock_v2.length > 6) {
        const recentFull = safeState.ssc_full_mock_v2.slice(-6);
        const olderFull = safeState.ssc_full_mock_v2.slice(0, -6).map((m) => {
          if (!m || typeof m !== "object") return m;
          const { questions, prepared, ...rest } = m;
          return { ...rest, questionsCount: Array.isArray(questions) ? questions.length : m.total_questions || 0 };
        });
        safeState.ssc_full_mock_v2 = [...olderFull, ...recentFull];
      }
    }
  } catch {}
  return safeState;
}

function recordCloudWriteSuccess(ts = Date.now()) {
  if (typeof window !== "undefined") {
    window.__APEX_LAST_CLOUD_WRITE_TS__ = ts;
    try {
      localStorage.setItem("ssc_last_cloud_sync_timestamp", String(ts));
    } catch {}
    window.dispatchEvent(
      new CustomEvent("apex-cloud-sync-status", {
        detail: { status: "synced", timestamp: ts },
      })
    );
  }
}

function sanitizeTombstonesFromMasterState(masterState) {
  if (!masterState || typeof masterState !== "object") return masterState;
  const clean = { ...masterState };
  const arrayKeys = [
    "ssc_all_quiz_drafts",
    "ssc_quiz_drafts",
    "ssc_all_paused_quizzes",
    "ssc_tasks",
    "ssc_mocks",
    "ssc_full_mock_v2",
    "ssc_mistakes",
    "ssc_sessions",
    "ssc_bookmarked_questions",
  ];
  for (const key of arrayKeys) {
    if (Array.isArray(clean[key])) {
      clean[key] = clean[key].filter(
        (item) =>
          item &&
          !item.deleted &&
          item.status !== "discarded" &&
          !item.discardedAt &&
          !isQuizDiscarded(item.id || item.sessionId || item.quizId || item.questionId || item.question_key)
      );
    }
  }
  // Keep ssc_all_quiz_drafts and ssc_quiz_drafts explicitly synchronized (even when empty []) so Firestore merge:true overwrites both
  const canonicalDrafts = Array.isArray(clean.ssc_all_quiz_drafts)
    ? clean.ssc_all_quiz_drafts
    : Array.isArray(clean.ssc_quiz_drafts)
      ? clean.ssc_quiz_drafts
      : [];
  clean.ssc_all_quiz_drafts = canonicalDrafts;
  clean.ssc_quiz_drafts = canonicalDrafts;

  if (clean.ssc_paused_quizzes_v2 && typeof clean.ssc_paused_quizzes_v2 === "object" && !Array.isArray(clean.ssc_paused_quizzes_v2)) {
    const mapCopy = {};
    for (const [k, v] of Object.entries(clean.ssc_paused_quizzes_v2)) {
      if (v && !isQuizDiscarded(k) && !isQuizDiscarded(v.id || v.sessionId)) {
        mapCopy[k] = v;
      }
    }
    clean.ssc_paused_quizzes_v2 = mapCopy;
  } else {
    clean.ssc_paused_quizzes_v2 = {};
  }
  if (!Array.isArray(clean.ssc_all_paused_quizzes)) {
    clean.ssc_all_paused_quizzes = Object.values(clean.ssc_paused_quizzes_v2);
  }

  const nowTs = getLocalAuthoritativeTimestamp(clean) || Date.now();
  clean.lastUpdatedAt = nowTs;
  clean.apex_surge_last_updated = nowTs;
  clean.deletedIds = getDeletedIdsMap();
  clean.ssc_deleted_ids = getDeletedIdsMap();
  clean.ssc_discarded_quizzes = getTombstoneMap();
  return clean;
}

/**
 * Consolidated delta sync: delegates to debounced master state sync (`scheduleCloudSync`)
 * instead of creating hundreds of per-key `/users/{uid}/data/{key}` documents.
 */
export async function syncIncrementalDeltaToCloud(_key, _value) {
  scheduleCloudSync();
}

/**
 * Immediately flush and commit any pending background sync to Firestore
 */
export async function flushPendingCloudSync() {
  if (typeof window !== "undefined" && window.__APEX_IS_RESTORING__) return;
  cancelScheduledCloudSync();
  flushPendingLocalStorageMirrors();
  try {
    if (typeof window !== "undefined" && (window.__APEX_IS_RESTORING__ || window.__APEX_INITIAL_PULL_PENDING__)) {
      return; // Block local-to-cloud writes while restore or initial cloud pull is in-flight
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return; // Offline mode: do not block or attempt network call
    }
    if (typeof localStorage !== "undefined" && localStorage.getItem("apex_surge_reset_flag") === "true") {
      return;
    }
    const currentUser = await resolveActiveCloudIdentity();
    if (!currentUser || !currentUser.uid) return;

    const rawState = {};
    const { memoryCache } = await import("./StorageManager");
    for (const [k, v] of memoryCache.entries()) {
      if (k && !k.startsWith("firebase:") && v !== undefined && v !== null) {
        rawState[k] = v;
      }
    }

    const masterState = compactMasterStateForFirestore(
      sanitizeTombstonesFromMasterState(filterProgressOnly(rawState))
    );

    if (hasActualStudyProgress(masterState)) {
      const storedP = getStoredProfile();
      const storedName = (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "") || "";
      const activeName = (storedName && storedName !== "Aspirant" ? storedName : "") ||
        (storedP.display_name && storedP.display_name !== "Aspirant" ? storedP.display_name : "") ||
        currentUser.displayName ||
        "Aspirant";
      const storedNameTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || storedP.updated_at || Date.now();
      const storedIsCustom = Boolean(activeName && activeName !== "Aspirant");

      const storedPhoto = (typeof localStorage !== "undefined" ? (localStorage.getItem("ssc_user_photo") || localStorage.getItem("ssc_profile_photo")) : "") || "";
      const activePhoto = storedPhoto || storedP.photo_base64 || storedP.avatar_url || "";
      const storedPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || storedP.updated_at || Date.now();
      const authTs = masterState.lastUpdatedAt || Date.now();

      const payload = {
        userId: currentUser.uid,
        userEmail: currentUser.email || "",
        displayName: activeName,
        nameUpdatedAt: storedNameTime,
        isCustomName: storedIsCustom,
        photoURL: activePhoto,
        photoUpdatedAt: storedPhotoTime,
        lastUpdatedAt: authTs,
        apex_surge_last_updated: authTs,
        deletedIds: masterState.deletedIds,
        ssc_deleted_ids: masterState.ssc_deleted_ids,
        ssc_discarded_quizzes: masterState.ssc_discarded_quizzes,
        state: {
          ...masterState,
          ssc_active_timer: null,
          ssc_focus_timer_state: null,
          active_quiz_draft: null,
          ssc_active_quiz_draft: null,
          active_quiz_session: null,
          ssc_active_quiz_session: null,
          activeQuizSession: null,
          quiz_progress: null,
          quiz_timer: null,
          ssc_user_name: activeName,
          ssc_user_name_updated_at: storedNameTime,
          ssc_is_custom_name: storedIsCustom,
          ...(activePhoto ? { ssc_user_photo: activePhoto, ssc_profile_photo: activePhoto, ssc_profile_photo_updated_at: storedPhotoTime } : {}),
        },
        profile: {
          display_name: activeName,
          avatar_url: activePhoto.startsWith("data:image/") ? "" : activePhoto,
          photo_base64: activePhoto.startsWith("data:image/") ? activePhoto : "",
          updated_at: Math.max(storedNameTime, storedPhotoTime),
        },
        isReset: false,
        updatedAt: serverTimestamp(),
        clientUpdatedAt: new Date().toISOString(),
        deviceTimestamp: authTs,
      };

      if (isQuotaExhausted()) return;

      const masterDocRef = doc(db, "users", currentUser.uid, "appState", "master");
      const writeRes = await safeFirestoreWrite(async () => {
        await setDoc(masterDocRef, payload, { merge: true });

        // Update root user profile document with latest aggregate scores & stats
        const userDocRef = doc(db, "users", currentUser.uid);
        await setDoc(
          userDocRef,
          {
            displayName: activeName,
            nameUpdatedAt: storedNameTime,
            isCustomName: storedIsCustom,
            lastUpdatedAt: authTs,
            apex_surge_last_updated: authTs,
            ...(activePhoto ? { photoURL: activePhoto, photoUpdatedAt: storedPhotoTime } : {}),
            quizScores: computeQuizScores(masterState),
            subjectCompletion: computeSubjectCompletion(masterState),
            studyStatistics: computeStudyStatistics(masterState),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }, "flush_pending_sync");

      if (writeRes?.success) {
        recordCloudWriteSuccess(Date.now());
      }

      if (typeof localStorage !== "undefined") {
        localStorage.removeItem("apex_surge_reset_flag");
      }
    }
  } catch (err) {
    console.debug("Flush cloud sync notice:", err);
  }
}

/**
 * Continuous Cloud Sync to Firestore
 * Debounced by 1.2s so study actions and deletions are saved promptly to the user's cloud account.
 */
export function scheduleCloudSync() {
  if (typeof window === "undefined") return;
  if (window.__APEX_IS_RESTORING__) return;
  if (window.__APEX_QUIZ_ACTIVE__) return;
  if (window.__APEX_INITIAL_PULL_PENDING__) return;

  if (_cloudSyncDebounceTimer) {
    clearTimeout(_cloudSyncDebounceTimer);
  }

  _cloudSyncDebounceTimer = setTimeout(async () => {
    try {
      if (typeof window !== "undefined" && (window.__APEX_IS_RESTORING__ || window.__APEX_QUIZ_ACTIVE__ || window.__APEX_INITIAL_PULL_PENDING__)) {
        return; // Never run background cloud sync while a restore/quiz is active or initial pull is pending
      }
      flushPendingLocalStorageMirrors();
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return; // Zero cloud blocking in offline mode
      }
      if (isQuotaExhausted()) return;
      if (typeof localStorage !== "undefined" && localStorage.getItem("apex_surge_reset_flag") === "true") {
        return;
      }
      const currentUser = await resolveActiveCloudIdentity();
      if (!currentUser || !currentUser.uid) return;

      const rawState = {};
      const { memoryCache } = await import("./StorageManager");
      for (const [k, v] of memoryCache.entries()) {
        if (k && !k.startsWith("firebase:") && v !== undefined && v !== null) {
          rawState[k] = v;
        }
      }

      // Merge lightweight entries from localStorage if not present in memoryCache
      if (typeof localStorage !== "undefined") {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && !k.startsWith("firebase:") && rawState[k] === undefined) {
            try {
              const val = localStorage.getItem(k);
              if (val !== null) {
                try {
                  rawState[k] = JSON.parse(val);
                } catch {
                  rawState[k] = val;
                }
              }
            } catch {}
          }
        }
      }

      const masterState = sanitizeTombstonesFromMasterState(filterProgressOnly(rawState));

      // Guard against writing empty state over existing cloud documents
      if (!hasActualStudyProgress(masterState)) return;

      // Payload size safety: ensure master state stays well within Firestore's 1MB limit
      const safeState = compactMasterStateForFirestore(masterState);

      if (Object.keys(safeState).length > 0) {
        const storedP = getStoredProfile();
        const storedName = (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "") || "";
        const activeName = (storedName && storedName !== "Aspirant" ? storedName : "") ||
          (storedP.display_name && storedP.display_name !== "Aspirant" ? storedP.display_name : "") ||
          currentUser.displayName ||
          "Aspirant";
        const storedNameTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || storedP.updated_at || Date.now();
        const storedIsCustom = Boolean(activeName && activeName !== "Aspirant");

        const storedPhoto = (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") : "") || "";
        const activePhoto = storedPhoto || storedP.photo_base64 || storedP.avatar_url || "";
        const storedPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || storedP.updated_at || Date.now();
        const authTs = safeState.lastUpdatedAt || Date.now();

        const payload = {
          userId: currentUser.uid,
          userEmail: currentUser.email || "",
          displayName: activeName,
          nameUpdatedAt: storedNameTime,
          isCustomName: storedIsCustom,
          photoURL: activePhoto,
          photoUpdatedAt: storedPhotoTime,
          lastUpdatedAt: authTs,
          apex_surge_last_updated: authTs,
          deletedIds: safeState.deletedIds,
          ssc_deleted_ids: safeState.ssc_deleted_ids,
          ssc_discarded_quizzes: safeState.ssc_discarded_quizzes,
          state: {
            ...safeState,
            ssc_active_timer: null,
            ssc_focus_timer_state: null,
            active_quiz_draft: null,
            ssc_active_quiz_draft: null,
            active_quiz_session: null,
            ssc_active_quiz_session: null,
            activeQuizSession: null,
            quiz_progress: null,
            quiz_timer: null,
            ssc_user_name: activeName,
            ssc_user_name_updated_at: storedNameTime,
            ssc_is_custom_name: storedIsCustom,
            ...(typeof localStorage !== "undefined" && localStorage.getItem("flowtime_display_mode")
              ? { flowtime_display_mode: localStorage.getItem("flowtime_display_mode") }
              : {}),
            ...(typeof localStorage !== "undefined" && localStorage.getItem("flowtime_brightness")
              ? { flowtime_brightness: Number(localStorage.getItem("flowtime_brightness")) }
              : {}),
            ...(activePhoto ? { ssc_profile_photo: activePhoto, ssc_profile_photo_updated_at: storedPhotoTime } : {}),
          },
          profile: {
            display_name: activeName,
            avatar_url: activePhoto.startsWith("data:image/") ? "" : activePhoto,
            photo_base64: activePhoto.startsWith("data:image/") ? activePhoto : "",
            updated_at: Math.max(storedNameTime, storedPhotoTime),
          },
          isReset: false,
          updatedAt: serverTimestamp(),
          clientUpdatedAt: new Date().toISOString(),
          deviceTimestamp: authTs,
        };

        const masterDocRef = doc(db, "users", currentUser.uid, "appState", "master");
        const writeRes = await safeFirestoreWrite(async () => {
          await setDoc(masterDocRef, payload, { merge: true });

          // Update root user document with computed aggregates and identity
          const userDocRef = doc(db, "users", currentUser.uid);
          await setDoc(
            userDocRef,
            {
              displayName: activeName,
              nameUpdatedAt: storedNameTime,
              isCustomName: storedIsCustom,
              lastUpdatedAt: authTs,
              apex_surge_last_updated: authTs,
              ...(activePhoto ? { photoURL: activePhoto, photoUpdatedAt: storedPhotoTime } : {}),
              quizScores: computeQuizScores(safeState),
              subjectCompletion: computeSubjectCompletion(safeState),
              studyStatistics: computeStudyStatistics(safeState),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }, "continuous_sync");

        if (writeRes?.success) {
          recordCloudWriteSuccess(Date.now());
        }

        if (typeof localStorage !== "undefined") {
          localStorage.removeItem("apex_surge_reset_flag");
        }

        // Always save fast local server backup (<20ms) with richnessScore so progress stays safe even if Firestore quota is reached (web only)
        if (typeof window !== "undefined" && !IS_NATIVE_CAPACITOR) {
          const backupRichness = Number(computeStudyDataRichnessScore(safeState)?.score || 0);
          fetchWithTimeout(
            "/api/user-backup",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: currentUser.email || "",
                uid: currentUser.uid || "",
                state: payload.state,
                richnessScore: backupRichness,
                updatedAt: authTs,
              }),
            },
            4000
          ).catch(() => {});
        }
      }
    } catch (err) {
      // Silent catch: does not interfere with offline actions
      console.debug("Continuous cloud sync notice:", err);
    }
  }, 1200);
}

let _lastRemoteCheckMs = 0;
let _pullNewerInFlight = false;

/**
 * Quota-safe cross-device freshness check: reads 1 lightweight root user doc (`users/{uid}`)
 * and ONLY pulls full master + studyData if another device wrote a newer `lastUpdatedAt`.
 */
export async function pullLatestCloudIfNewer(userOverride = null, { force = false } = {}) {
  if (typeof window === "undefined") return false;
  if (window.__APEX_IS_RESTORING__ || window.__APEX_QUIZ_ACTIVE__ || window.__APEX_INITIAL_PULL_PENDING__) {
    return false;
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) return false;
  if (_pullNewerInFlight) return false;

  const now = Date.now();
  if (!force && now - _lastRemoteCheckMs < 12000) return false;
  _lastRemoteCheckMs = now;

  const activeIdentity = userOverride || (await resolveActiveCloudIdentity());
  if (!activeIdentity?.uid || activeIdentity.uid === "local-guest-user") return false;
  if (auth?.currentUser?.uid && auth.currentUser.uid !== activeIdentity.uid) return false;

  _pullNewerInFlight = true;
  try {
    const userDocSnap = await safeFirestoreRead(() => getDoc(doc(db, "users", activeIdentity.uid)), 2000);
    if (!userDocSnap?.exists?.()) return false;
    const remoteMeta = userDocSnap.data() || {};
    const remoteTs = Number(remoteMeta.lastUpdatedAt || remoteMeta.apex_surge_last_updated || 0);
    const localTs = Number(
      (typeof localStorage !== "undefined"
        ? localStorage.getItem("lastUpdatedAt") || localStorage.getItem("apex_surge_last_updated")
        : 0) || 0
    );
    const lastOwnWriteTs = Number(window.__APEX_LAST_CLOUD_WRITE_TS__ || 0);

    if (remoteTs > localTs + 2500 && remoteTs > lastOwnWriteTs + 2500) {
      await forcePullCloudDataFromAccount(activeIdentity);
      try {
        const { syncUserDataOnLogin } = await import("../utils/cloudSync.js");
        if (auth?.currentUser?.uid === activeIdentity.uid) {
          await syncUserDataOnLogin(auth.currentUser);
        }
      } catch {}
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true, crossDevice: true } }));
      recordCloudWriteSuccess(Date.now());
      return true;
    }
    return false;
  } catch {
    return false;
  } finally {
    _pullNewerInFlight = false;
  }
}

// Lifecycle listeners: automatically flush pending cloud sync before closing tab, switching apps, or deleting items,
// and check for newer cross-device updates when returning to foreground.
if (typeof window !== "undefined") {
  window.addEventListener("ssc-immediate-cloud-flush", () => {
    if (window.__APEX_IS_RESTORING__) return;
    flushPendingCloudSync();
  });
  window.addEventListener("online", () => {
    if (window.__APEX_IS_RESTORING__) return;
    pullLatestCloudIfNewer(null, { force: true })
      .then((pulled) => {
        if (!pulled) scheduleCloudSync();
      })
      .catch(() => scheduleCloudSync());
  });
  window.addEventListener("beforeunload", () => {
    if (window.__APEX_IS_RESTORING__) return;
    flushPendingCloudSync();
  });
  document.addEventListener("visibilitychange", () => {
    if (window.__APEX_IS_RESTORING__) return;
    if (document.visibilityState === "hidden") {
      flushPendingCloudSync();
    } else if (document.visibilityState === "visible") {
      pullLatestCloudIfNewer(null, { force: false }).catch(() => {});
    }
  });
  window.addEventListener("pagehide", () => {
    if (window.__APEX_IS_RESTORING__) return;
    flushPendingCloudSync();
  });
}

