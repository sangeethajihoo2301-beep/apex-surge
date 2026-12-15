import { idbStore, memoryCache } from "./StorageManager.js";
import { getStoredProfile, saveStoredProfile } from "../utils/profileStorage.js";
import localforage from "localforage";

export const SSC_USER_NAME = "ssc_user_name";
export const SSC_USER_NAME_UPDATED_AT = "ssc_user_name_updated_at";
export const SSC_IS_CUSTOM_NAME = "ssc_is_custom_name";
export const SSC_PROFILE_PHOTO = "ssc_profile_photo";
export const SSC_PROFILE_PHOTO_UPDATED_AT = "ssc_profile_photo_updated_at";
export const SSC_CACHED_USER = "ssc_cached_user";

/**
 * Returns true if a name is deemed a custom user-chosen profile name
 * (not a raw default or placeholder).
 */
export function isNameCustom(name, googleDisplayName = "", isExplicitFlag = false) {
  if (!name || typeof name !== "string") return false;
  const trimmed = name.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase() === "aspirant") return false;
  if (isExplicitFlag) return true;
  if (googleDisplayName && trimmed.toLowerCase() === googleDisplayName.trim().toLowerCase()) {
    return false;
  }
  return true;
}

/**
 * Synchronously retrieves any locally cached session from localStorage or IndexedDB markers.
 * Enables instant app startup with 0ms delay for returning users.
 */
export function getStoredCachedSession() {
  if (typeof localStorage === "undefined") return null;

  try {
    const raw = localStorage.getItem(SSC_CACHED_USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.uid || parsed.name)) {
        return parsed;
      }
    }
  } catch {}

  const rawStoredName = (localStorage.getItem(SSC_USER_NAME) || "").trim();
  const storedName = rawStoredName && rawStoredName.toLowerCase() !== "aspirant" ? rawStoredName : "";
  const storedOffline = localStorage.getItem("ssc_offline_auth") === "true";
  const storedPhoto = localStorage.getItem(SSC_PROFILE_PHOTO) || "";
  const nameUpdatedAt = Number(localStorage.getItem(SSC_USER_NAME_UPDATED_AT)) || 0;
  const isCustomName = localStorage.getItem(SSC_IS_CUSTOM_NAME) === "true" && Boolean(storedName);

  // Check for firebase auth token in localStorage
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("firebase:authUser:")) {
      try {
        const authData = JSON.parse(localStorage.getItem(k));
        if (authData?.uid) {
          const userEmail = (authData.email || "").toLowerCase().trim();
          const googleDisplayName = authData.displayName || "";
          // Prioritize custom stored name over raw Google displayName
          const finalName = storedName || googleDisplayName || (userEmail ? userEmail.split("@")[0] : "Aspirant");
          const finalPhoto = (storedPhoto && !storedPhoto.includes("default-profile-avatar.svg"))
            ? storedPhoto
            : (authData.photoURL || "");

          return {
            uid: authData.uid,
            email: authData.email || "",
            name: finalName,
            photoURL: finalPhoto,
            isGuest: false,
            nameUpdatedAt,
            isCustomName: isCustomName || Boolean(storedName && storedName !== googleDisplayName),
          };
        }
      } catch {}
    }
  }

  // Check for offline / guest / default profile so installed PWA opens in 0ms even without network
  const hasExplicitReset = localStorage.getItem("apex_surge_reset_flag") === "true";
  if (!hasExplicitReset && (storedOffline || storedName || rawStoredName || (typeof navigator !== "undefined" && !navigator.onLine))) {
    return {
      uid: "local-guest-user",
      email: "guest@apexsurge.local",
      name: storedName || rawStoredName || "Aspirant",
      photoURL: (storedPhoto && !storedPhoto.includes("default-profile-avatar.svg")) ? storedPhoto : "",
      isGuest: true,
      nameUpdatedAt,
      isCustomName,
    };
  }

  return null;
}

/**
 * Persists cached user data to localStorage for instant subsequent loads.
 */
export function saveCachedSession(userData) {
  if (typeof localStorage === "undefined" || !userData) return;
  try {
    localStorage.setItem(SSC_CACHED_USER, JSON.stringify(userData));
    if (userData.name) {
      localStorage.setItem(SSC_USER_NAME, userData.name);
    }
    if (userData.nameUpdatedAt) {
      localStorage.setItem(SSC_USER_NAME_UPDATED_AT, String(userData.nameUpdatedAt));
    }
    if (userData.isCustomName !== undefined) {
      localStorage.setItem(SSC_IS_CUSTOM_NAME, userData.isCustomName && userData.name !== "Aspirant" ? "true" : "false");
    }
    if (userData.photoURL) {
      localStorage.setItem(SSC_PROFILE_PHOTO, userData.photoURL);
    }
  } catch {}
}

/**
 * Clears cached user data on logout or account reset.
 */
export function clearCachedSession() {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(SSC_CACHED_USER);
    localStorage.removeItem("ssc_offline_auth");
  } catch {}
}

/**
 * Resolves the display name across IndexedDB, localStorage, and Firestore documents
 * using timestamp-based Last-Write-Wins (LWW) and strict custom-name protection.
 *
 * Rules:
 * 1. Customized profile name has highest priority over raw Google account displayName.
 * 2. Between competing custom names (e.g. edited on another device vs locally),
 *    the highest timestamp wins (Last-Write-Wins).
 * 3. Default placeholder "Aspirant" NEVER overrides a real custom name or Google displayName.
 */
export function resolveNameLastWriteWins({
  local = {},        // { name, timestamp, isCustom }
  idb = {},          // { name, timestamp, isCustom }
  cloudUser = {},    // { name, timestamp, isCustom }
  cloudMaster = {},  // { name, timestamp, isCustom }
  google = {},       // { name, email }
}) {
  const googleName = (google.name || "").trim();
  const emailFallback = google.email ? google.email.split("@")[0] : "Aspirant";

  const normalizeCandidate = (source, rawObj) => {
    const trimmed = (rawObj?.name || "").trim();
    const isPlaceholder = !trimmed || trimmed.toLowerCase() === "aspirant";
    return {
      source,
      name: trimmed,
      timestamp: isPlaceholder ? 0 : (Number(rawObj?.timestamp) || 0),
      isCustom: !isPlaceholder && isNameCustom(trimmed, googleName, rawObj?.isCustom === true),
      isPlaceholder,
    };
  };

  const candidates = [
    normalizeCandidate("local", local),
    normalizeCandidate("idb", idb),
    normalizeCandidate("cloudUser", cloudUser),
    normalizeCandidate("cloudMaster", cloudMaster),
  ].filter(c => c.name && !c.isPlaceholder);

  // Check if any candidate is custom
  const customCandidates = candidates.filter(c => c.isCustom);

  if (customCandidates.length > 0) {
    // Sort by timestamp descending (highest timestamp = latest write = winner)
    customCandidates.sort((a, b) => {
      if (b.timestamp !== a.timestamp) {
        return b.timestamp - a.timestamp;
      }
      const priority = { cloudMaster: 4, cloudUser: 3, local: 2, idb: 1 };
      return (priority[b.source] || 0) - (priority[a.source] || 0);
    });

    const winner = customCandidates[0];
    return {
      name: winner.name,
      timestamp: winner.timestamp || Date.now(),
      isCustom: true,
      source: winner.source,
    };
  }

  // If no custom name was found, check if any non-placeholder name exists in candidates or Google
  if (candidates.length > 0) {
    candidates.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    const winner = candidates[0];
    return {
      name: winner.name,
      timestamp: winner.timestamp || 0,
      isCustom: false,
      source: winner.source,
    };
  }

  // Fallback to Google account name or email prefix
  const fallbackName = (googleName && googleName.toLowerCase() !== "aspirant" ? googleName : "") || emailFallback || "Aspirant";
  return {
    name: fallbackName,
    timestamp: 0,
    isCustom: false,
    source: "googleFallback",
  };
}

/**
 * Resolves photoURL using timestamp-based Last-Write-Wins, protecting custom avatars
 * from being overridden by Google account avatars, and falling back to cloud or Google avatar
 * when local storage was cleared on logout.
 */
export function resolvePhotoLastWriteWins({
  localPhoto = "",
  localPhotoTimestamp = 0,
  idbPhoto = "",
  idbPhotoTimestamp = 0,
  cloudPhoto = "",
  cloudPhotoTimestamp = 0,
  cloudMasterPhoto = "",
  cloudMasterPhotoTimestamp = 0,
  googlePhoto = "",
}) {
  const isValidPhoto = (p) => p && typeof p === "string" && p.trim() !== "" && !p.includes("default-profile-avatar.svg");

  // Fallback to getStoredProfile if localPhoto is empty
  let effectiveLocalPhoto = localPhoto;
  let effectiveLocalTimestamp = Number(localPhotoTimestamp) || 0;
  if (!effectiveLocalPhoto && typeof localStorage !== "undefined") {
    try {
      const stored = getStoredProfile();
      const p = stored.photo_base64 || stored.avatar_url;
      if (isValidPhoto(p)) {
        effectiveLocalPhoto = p;
        effectiveLocalTimestamp = Number(stored.updated_at) || 0;
      }
    } catch {}
  }

  const candidates = [
    { photo: effectiveLocalPhoto, timestamp: effectiveLocalTimestamp, source: "local" },
    { photo: idbPhoto, timestamp: Number(idbPhotoTimestamp) || 0, source: "idb" },
    { photo: cloudPhoto, timestamp: Number(cloudPhotoTimestamp) || 0, source: "cloud" },
    { photo: cloudMasterPhoto, timestamp: Number(cloudMasterPhotoTimestamp) || 0, source: "cloudMaster" },
  ].filter(c => isValidPhoto(c.photo));

  if (candidates.length > 0) {
    candidates.sort((a, b) => {
      if ((b.timestamp || 0) !== (a.timestamp || 0)) {
        return (b.timestamp || 0) - (a.timestamp || 0);
      }
      const priority = { cloudMaster: 4, cloud: 3, local: 2, idb: 1 };
      return (priority[b.source] || 0) - (priority[a.source] || 0);
    });
    return {
      photoURL: candidates[0].photo,
      timestamp: candidates[0].timestamp || Date.now(),
      isCustom: true,
      source: candidates[0].source,
    };
  }

  return {
    photoURL: isValidPhoto(googlePhoto) ? googlePhoto : "",
    timestamp: 0,
    isCustom: false,
    source: "google",
  };
}

/**
 * Comprehensive Last-Write-Wins profile resolution for a signed-in user.
 * Queries localStorage, IndexedDB, Firestore users/{uid}, appState/master, and email-linked UIDs.
 * Resolves the true display name & photo, then automatically converges all stores.
 */
export async function resolveAndSyncProfileIdentity(firebaseUser, forceLocalOverrides = {}) {
  if (!firebaseUser) return null;

  const uid = firebaseUser.uid;
  const userEmail = (firebaseUser.email || "").toLowerCase().trim();
  const googleName = firebaseUser.displayName || "";
  const googlePhoto = firebaseUser.photoURL || "";

  // 1. Read LocalStorage
  let localName = "";
  let localTime = 0;
  let localIsCustom = false;
  let localPhoto = "";
  let localPhotoTime = 0;

  if (typeof localStorage !== "undefined") {
    const rawLsName = forceLocalOverrides.name || localStorage.getItem(SSC_USER_NAME) || "";
    if (rawLsName && rawLsName.trim().toLowerCase() !== "aspirant") {
      localName = rawLsName.trim();
      localTime = forceLocalOverrides.nameUpdatedAt || Number(localStorage.getItem(SSC_USER_NAME_UPDATED_AT)) || 0;
      localIsCustom = forceLocalOverrides.isCustomName !== undefined
        ? forceLocalOverrides.isCustomName
        : localStorage.getItem(SSC_IS_CUSTOM_NAME) === "true";
    }
    localPhoto = forceLocalOverrides.photoURL || localStorage.getItem(SSC_PROFILE_PHOTO) || "";
    localPhotoTime = forceLocalOverrides.photoUpdatedAt || Number(localStorage.getItem(SSC_PROFILE_PHOTO_UPDATED_AT)) || 0;

    try {
      const storedP = getStoredProfile();
      if (
        storedP.display_name &&
        storedP.display_name.toLowerCase() !== "aspirant" &&
        (!localName || (storedP.updated_at && storedP.updated_at >= localTime))
      ) {
        localName = storedP.display_name;
        localTime = Number(storedP.updated_at) || 0;
        localIsCustom = true;
      }
      const storedActivePhoto = storedP.photo_base64 || storedP.avatar_url;
      if (storedActivePhoto && (!localPhoto || (storedP.updated_at && storedP.updated_at >= localPhotoTime))) {
        localPhoto = storedActivePhoto;
        localPhotoTime = Number(storedP.updated_at) || 0;
      }
    } catch {}
  }

  // 2. Read IndexedDB
  let idbName = "";
  let idbTime = 0;
  let idbIsCustom = false;
  let idbPhoto = "";
  let idbPhotoTime = 0;

  try {
    if (idbStore) {
      const rawIdbName = await idbStore.getItem(SSC_USER_NAME) || "";
      if (rawIdbName && String(rawIdbName).trim().toLowerCase() !== "aspirant") {
        idbName = String(rawIdbName).trim();
        idbTime = Number(await idbStore.getItem(SSC_USER_NAME_UPDATED_AT)) || 0;
        idbIsCustom = Boolean(await idbStore.getItem(SSC_IS_CUSTOM_NAME));
      }
      idbPhoto = await idbStore.getItem(SSC_PROFILE_PHOTO) || "";
      idbPhotoTime = Number(await idbStore.getItem(SSC_PROFILE_PHOTO_UPDATED_AT)) || 0;
    }
  } catch {}

  // 3. Read Firestore users/{uid}, users/{uid}/appState/master, and email-linked documents
  let cloudUserName = "";
  let cloudUserTime = 0;
  let cloudUserIsCustom = false;
  let cloudUserPhoto = "";
  let cloudUserPhotoTime = 0;

  let cloudMasterName = "";
  let cloudMasterTime = 0;
  let cloudMasterIsCustom = false;
  let cloudMasterPhoto = "";
  let cloudMasterPhotoTime = 0;

  let db = null;
  let doc = null;
  let getDoc = null;
  if (typeof navigator === "undefined" || navigator.onLine) {
    try {
      const [fsMod, fbMod] = await Promise.all([
        import("firebase/firestore"),
        import("./firebase.js"),
      ]);
      db = fbMod.db;
      doc = fsMod.doc;
      getDoc = fsMod.getDoc;
    } catch {}
  }

  if (db && doc && getDoc && (uid || userEmail)) {
    try {
      const candidateUids = new Set();
      if (uid) candidateUids.add(uid);
      if (userEmail) {
        candidateUids.add(`google-${userEmail.replace(/[^a-zA-Z0-9]/g, "-")}`);
        const emailDocId = userEmail.replace(/[^a-zA-Z0-9]/g, "_");
        const emailSnap = await getDoc(doc(db, "user_emails", emailDocId)).catch(() => null);
        if (emailSnap && emailSnap.exists()) {
          const eData = emailSnap.data();
          if (eData?.primaryUid) candidateUids.add(eData.primaryUid);
          if (Array.isArray(eData?.linkedUids)) eData.linkedUids.forEach((u) => candidateUids.add(u));
          if (eData?.displayName && eData.displayName !== "Aspirant" && !cloudUserName) {
            cloudUserName = eData.displayName;
            cloudUserTime = eData.updatedAt?.toMillis ? eData.updatedAt.toMillis() : 1;
            cloudUserIsCustom = true;
          }
          if (eData?.photoURL && !cloudUserPhoto) {
            cloudUserPhoto = eData.photoURL;
            cloudUserPhotoTime = eData.updatedAt?.toMillis ? eData.updatedAt.toMillis() : 1;
          }
        }
        if (userEmail === "sangeethajihoo2301@gmail.com") {
          candidateUids.add("jKDfBCYq7xbH8lKq2ppg7LP3Nmv2");
        }
      }

      for (const targetUid of candidateUids) {
        if (!targetUid) continue;
        const [userDocSnap, masterDocSnap] = await Promise.all([
          getDoc(doc(db, "users", targetUid)).catch(() => null),
          getDoc(doc(db, "users", targetUid, "appState", "master")).catch(() => null),
        ]);

        if (userDocSnap && userDocSnap.exists()) {
          const uData = userDocSnap.data();
          const uName = (uData.profile?.display_name || uData.displayName || "").trim();
          const uTime = Number(uData.profile?.updated_at || uData.nameUpdatedAt || (uData.updatedAt?.toMillis ? uData.updatedAt.toMillis() : 0)) || 0;
          if (uName && uName.toLowerCase() !== "aspirant" && (!cloudUserName || uTime >= cloudUserTime)) {
            cloudUserName = uName;
            cloudUserTime = uTime || 1;
            cloudUserIsCustom = Boolean(uData.isCustomName ?? true);
          }
          const uPhoto = uData.profile?.photo_base64 || uData.profile?.avatar_url || uData.photo_base64 || uData.photoURL || "";
          const uPhotoTime = Number(uData.profile?.updated_at || uData.photoUpdatedAt || uTime) || 0;
          if (uPhoto && !uPhoto.includes("default-profile-avatar.svg") && (!cloudUserPhoto || uPhotoTime >= cloudUserPhotoTime)) {
            cloudUserPhoto = uPhoto;
            cloudUserPhotoTime = uPhotoTime || 1;
          }
        }

        if (masterDocSnap && masterDocSnap.exists()) {
          const mData = masterDocSnap.data();
          const mName = (mData.profile?.display_name || mData.state?.ssc_user_name || mData.displayName || "").trim();
          const mTime = Number(mData.profile?.updated_at || mData.state?.ssc_user_name_updated_at || mData.nameUpdatedAt || mData.deviceTimestamp || 0) || 0;
          if (mName && mName.toLowerCase() !== "aspirant" && (!cloudMasterName || mTime >= cloudMasterTime)) {
            cloudMasterName = mName;
            cloudMasterTime = mTime || 1;
            cloudMasterIsCustom = Boolean(mData.state?.ssc_is_custom_name ?? mData.isCustomName ?? true);
          }
          const mPhoto = mData.profile?.photo_base64 || mData.profile?.avatar_url || mData.state?.ssc_profile_photo || mData.photoURL || "";
          const mPhotoTime = Number(mData.profile?.updated_at || mData.state?.ssc_profile_photo_updated_at || mData.photoUpdatedAt || mTime) || 0;
          if (mPhoto && !mPhoto.includes("default-profile-avatar.svg") && (!cloudMasterPhoto || mPhotoTime >= cloudMasterPhotoTime)) {
            cloudMasterPhoto = mPhoto;
            cloudMasterPhotoTime = mPhotoTime || 1;
          }
        }
      }
    } catch (err) {
      console.debug("Remote profile documents fetch skipped/offline:", err?.message);
    }
  }

  // 4. Resolve Name using Last-Write-Wins
  const resolvedNameResult = resolveNameLastWriteWins({
    local: { name: localName, timestamp: localTime, isCustom: localIsCustom },
    idb: { name: idbName, timestamp: idbTime, isCustom: idbIsCustom },
    cloudUser: { name: cloudUserName, timestamp: cloudUserTime, isCustom: cloudUserIsCustom },
    cloudMaster: { name: cloudMasterName, timestamp: cloudMasterTime, isCustom: cloudMasterIsCustom },
    google: { name: googleName, email: userEmail },
  });

  // 5. Resolve Photo using Last-Write-Wins
  const resolvedPhotoResult = resolvePhotoLastWriteWins({
    localPhoto,
    localPhotoTimestamp: localPhotoTime,
    idbPhoto,
    idbPhotoTimestamp: idbPhotoTime,
    cloudPhoto: cloudUserPhoto,
    cloudPhotoTimestamp: cloudUserPhotoTime,
    cloudMasterPhoto,
    cloudMasterPhotoTimestamp: cloudMasterPhotoTime,
    googlePhoto,
  });

  const finalName = resolvedNameResult.name;
  const finalNameTime = resolvedNameResult.timestamp || Date.now();
  const finalIsCustom = resolvedNameResult.isCustom;
  const finalPhoto = resolvedPhotoResult.photoURL;
  const finalPhotoTime = resolvedPhotoResult.timestamp || Date.now();

  // 6. Asynchronously converge all stores with the winning data
  await syncProfileToAllStores({
    uid,
    name: finalName,
    nameUpdatedAt: finalNameTime,
    isCustomName: finalIsCustom,
    photoURL: finalPhoto,
    photoUpdatedAt: finalPhotoTime,
    userEmail,
  }).catch((err) => console.debug("Profile convergence warning:", err));

  return {
    uid,
    email: userEmail,
    name: finalName,
    photoURL: finalPhoto,
    isGuest: false,
    nameUpdatedAt: finalNameTime,
    isCustomName: finalIsCustom,
    photoUpdatedAt: finalPhotoTime,
  };
}

/**
 * Propagates resolved profile name & photo to localStorage, IndexedDB, and Firestore.
 */
export async function syncProfileToAllStores({
  uid,
  name,
  nameUpdatedAt = Date.now(),
  isCustomName = true,
  photoURL = "",
  photoUpdatedAt = Date.now(),
  userEmail = "",
}) {
  if (!name) return;

  // 1. Update localStorage
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(SSC_USER_NAME, name);
      localStorage.setItem(SSC_USER_NAME_UPDATED_AT, String(nameUpdatedAt));
      localStorage.setItem(SSC_IS_CUSTOM_NAME, isCustomName ? "true" : "false");
      if (photoURL) {
        localStorage.setItem(SSC_PROFILE_PHOTO, photoURL);
        localStorage.setItem(SSC_PROFILE_PHOTO_UPDATED_AT, String(photoUpdatedAt));
      }
      
      // Update isolated protected namespace 'apex_user_profile'
      saveStoredProfile({
        display_name: name,
        photo_base64: photoURL && photoURL.startsWith("data:image/") ? photoURL : "",
        avatar_url: photoURL && !photoURL.startsWith("data:image/") ? photoURL : "",
        updated_at: Math.max(nameUpdatedAt, photoUpdatedAt),
      });

      saveCachedSession({
        uid: uid || "local-guest-user",
        email: userEmail || "",
        name,
        photoURL,
        isGuest: !uid || uid === "local-guest-user",
        nameUpdatedAt,
        isCustomName,
        photoUpdatedAt,
      });
    } catch {}
  }

  // 2. Update memoryCache
  try {
    if (memoryCache) {
      memoryCache.set(SSC_USER_NAME, name);
      memoryCache.set(SSC_USER_NAME_UPDATED_AT, nameUpdatedAt);
      memoryCache.set(SSC_IS_CUSTOM_NAME, isCustomName);
      if (photoURL) {
        memoryCache.set(SSC_PROFILE_PHOTO, photoURL);
        memoryCache.set(SSC_PROFILE_PHOTO_UPDATED_AT, photoUpdatedAt);
      }
    }
  } catch {}

  // 3. Update IndexedDB (idbStore and localforage)
  try {
    if (idbStore) {
      await idbStore.setItem(SSC_USER_NAME, name);
      await idbStore.setItem(SSC_USER_NAME_UPDATED_AT, nameUpdatedAt);
      await idbStore.setItem(SSC_IS_CUSTOM_NAME, isCustomName);
      if (photoURL) {
        await idbStore.setItem(SSC_PROFILE_PHOTO, photoURL);
        await idbStore.setItem(SSC_PROFILE_PHOTO_UPDATED_AT, photoUpdatedAt);
      }
    }
  } catch {}

  try {
    if (localforage) {
      await localforage.setItem(SSC_USER_NAME, name);
      await localforage.setItem(SSC_USER_NAME_UPDATED_AT, nameUpdatedAt);
      await localforage.setItem(SSC_IS_CUSTOM_NAME, isCustomName);
      if (photoURL) {
        await localforage.setItem(SSC_PROFILE_PHOTO, photoURL);
      }
    }
  } catch {}

  // 4 & 5. Update Firebase Auth + Firestore if online & signed in
  if (typeof navigator === "undefined" || navigator.onLine) {
    try {
      const [{ auth, db }, { updateProfile }, { doc, setDoc, serverTimestamp }, { isQuotaExhausted, safeFirestoreWrite }] = await Promise.all([
        import("./firebase.js"),
        import("firebase/auth"),
        import("firebase/firestore"),
        import("../utils/firestoreQuotaGuard.js"),
      ]);

      if (auth?.currentUser && uid && auth.currentUser.uid === uid) {
        try {
          const authUpdates = {};
          if (name && auth.currentUser.displayName !== name) {
            authUpdates.displayName = name;
          }
          if (photoURL && photoURL.startsWith("http") && auth.currentUser.photoURL !== photoURL) {
            authUpdates.photoURL = photoURL;
          }
          if (Object.keys(authUpdates).length > 0) {
            updateProfile(auth.currentUser, authUpdates).catch(() => {});
          }
        } catch {}
      }

      if (db && uid && uid !== "local-guest-user" && !isQuotaExhausted()) {
        const userDocRef = doc(db, "users", uid);
        const masterDocRef = doc(db, "users", uid, "appState", "master");
        const isBase64 = photoURL && photoURL.startsWith("data:image/");
        await safeFirestoreWrite(async () => {
          await setDoc(
            userDocRef,
            {
              displayName: name,
              nameUpdatedAt,
              isCustomName,
              photoURL: photoURL || "",
              photo_base64: isBase64 ? photoURL : "",
              photoUpdatedAt,
              profile: {
                display_name: name,
                avatar_url: isBase64 ? "" : (photoURL || ""),
                photo_base64: isBase64 ? photoURL : "",
                updated_at: Math.max(nameUpdatedAt, photoUpdatedAt),
              },
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          await setDoc(
            masterDocRef,
            {
              displayName: name,
              nameUpdatedAt,
              isCustomName,
              photoURL: photoURL || "",
              photoUpdatedAt,
              "state.ssc_user_name": name,
              "state.ssc_user_name_updated_at": nameUpdatedAt,
              "state.ssc_is_custom_name": isCustomName,
              "state.ssc_profile_photo": photoURL || "",
              "state.ssc_profile_photo_updated_at": photoUpdatedAt,
              profile: {
                display_name: name,
                avatar_url: isBase64 ? "" : (photoURL || ""),
                photo_base64: isBase64 ? photoURL : "",
                updated_at: Math.max(nameUpdatedAt, photoUpdatedAt),
              },
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }, "profile_resolution_sync");
      }
    } catch (e) {
      console.debug("Firestore profile sync deferred/offline:", e?.message);
    }
  }

  // Broadcast events
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("apex-profile-updated", {
      detail: {
        display_name: name,
        photoURL,
        photo_base64: photoURL && photoURL.startsWith("data:image/") ? photoURL : "",
        avatar_url: photoURL && !photoURL.startsWith("data:image/") ? photoURL : "",
      }
    }));
    window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name } }));
    if (photoURL) {
      window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: photoURL } }));
    }
    window.dispatchEvent(new Event("ssc-storage"));
  }
}
