/**
 * Isolated User Profile Storage & Cloud Sync Manager
 *
 * Guarantees that user profile attributes (display_name, avatar_url, photo_base64, target_year)
 * remain strictly isolated and protected from quiz/timer draft purges.
 * Never executes blanket localStorage.clear().
 */

import localforage from "localforage";

export const PROFILE_NAMESPACE = "apex_user_profile";

export const PROTECTED_PROFILE_KEYS = [
  "apex_user_profile",
  "avatar_url",
  "photo_base64",
  "display_name",
  "target_year",
  "ssc_user_name",
  "ssc_user_photo",
  "ssc_profile_photo",
  "ssc_cached_user",
  "ssc_user_name_updated_at",
  "ssc_profile_photo_updated_at",
  "ssc_is_custom_name",
  "ssc_target_year",
];

const PROTECTED_KEYS_SET = new Set(PROTECTED_PROFILE_KEYS);

/**
 * Checks if a given key is a protected user profile key that must NEVER be purged.
 * @param {string} key
 * @returns {boolean}
 */
export function isProtectedProfileKey(key) {
  if (!key || typeof key !== "string") return false;
  if (key === PROFILE_NAMESPACE || key.startsWith(PROFILE_NAMESPACE)) return true;
  return PROTECTED_KEYS_SET.has(key);
}

/**
 * Safe JSON parser with fallback
 */
function safeParse(str, fallback = null) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

let _cachedProfile = null;

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e || !e.key || PROTECTED_KEYS_SET.has(e.key) || e.key === "cached_auth_session") {
      _cachedProfile = null;
    }
  });
}

/**
 * Retrieves the normalized user profile from local storage,
 * falling back to legacy keys if necessary.
 *
 * @returns {{
 *   display_name: string,
 *   avatar_url: string,
 *   photo_base64: string,
 *   updated_at: number
 * }}
 */
export function getStoredProfile() {
  if (_cachedProfile) return _cachedProfile;

  let profile = {
    display_name: "Aspirant",
    avatar_url: "",
    photo_base64: "",
    updated_at: 0,
  };

  if (typeof localStorage === "undefined") return profile;

  try {
    const raw = localStorage.getItem(PROFILE_NAMESPACE);
    if (raw) {
      const parsed = safeParse(raw, null);
      if (parsed && typeof parsed === "object") {
        const rawName = (parsed.display_name || parsed.displayName || parsed.name || "").trim();
        const isDefaultName = !rawName || rawName.toLowerCase() === "aspirant";
        profile = {
          ...profile,
          ...parsed,
          display_name: rawName || profile.display_name,
          avatar_url: parsed.avatar_url || parsed.avatarUrl || parsed.photoURL || profile.avatar_url,
          photo_base64: parsed.photo_base64 || parsed.photoBase64 || profile.photo_base64,
          updated_at: isDefaultName && !parsed.photo_base64 && !parsed.avatar_url
            ? 0
            : Number(parsed.updated_at || parsed.updatedAt || 0),
        };
        _cachedProfile = profile;
        return profile;
      }
    }

    // Fallbacks from legacy storage keys
    const legacyName = (localStorage.getItem("ssc_user_name") || "").trim();
    const legacyPhoto = localStorage.getItem("ssc_profile_photo") || "";
    const legacyUpdated = Number(localStorage.getItem("ssc_user_name_updated_at")) || 0;
    const legacyPhotoUpdated = Number(localStorage.getItem("ssc_profile_photo_updated_at")) || 0;

    if (legacyName && legacyName.toLowerCase() !== "aspirant") {
      profile.display_name = legacyName;
      if (legacyUpdated > 0) {
        profile.updated_at = legacyUpdated;
      }
    }
    if (legacyPhoto && !legacyPhoto.includes("default-profile-avatar.svg")) {
      if (legacyPhoto.startsWith("data:image/")) {
        profile.photo_base64 = legacyPhoto;
      } else {
        profile.avatar_url = legacyPhoto;
      }
      if (legacyPhotoUpdated > profile.updated_at) {
        profile.updated_at = legacyPhotoUpdated;
      }
    }

    // Fallback from cached auth session if still empty
    const cachedRaw = localStorage.getItem("ssc_cached_user") || localStorage.getItem("cached_auth_session");
    if (cachedRaw) {
      const cached = safeParse(cachedRaw, null);
      if (cached) {
        if ((!profile.display_name || profile.display_name === "Aspirant") && cached.name && cached.name !== "Aspirant") {
          profile.display_name = cached.name;
          if (cached.nameUpdatedAt && cached.nameUpdatedAt > profile.updated_at) {
            profile.updated_at = cached.nameUpdatedAt;
          }
        }
        if (!profile.photo_base64 && !profile.avatar_url && cached.photoURL && !cached.photoURL.includes("default-profile-avatar.svg")) {
          if (cached.photoURL.startsWith("data:image/")) {
            profile.photo_base64 = cached.photoURL;
          } else {
            profile.avatar_url = cached.photoURL;
          }
          if (cached.photoUpdatedAt && cached.photoUpdatedAt > profile.updated_at) {
            profile.updated_at = cached.photoUpdatedAt;
          }
        }
      }
    }
  } catch (err) {
    console.warn("[profileStorage] Error reading stored profile:", err);
  }

  _cachedProfile = profile;
  return profile;
}

/**
 * Saves profile data to local storage under the protected namespace 'apex_user_profile'.
 * Also maintains legacy keys for backward compatibility and dispatches events across the app.
 *
 * @param {Object} partialProfile
 * @returns {Object} Full updated profile
 */
export function saveStoredProfile(partialProfile = {}) {
  const current = getStoredProfile();
  _cachedProfile = null;
  const now = partialProfile.updated_at !== undefined ? Number(partialProfile.updated_at) || Date.now() : Date.now();

  const effectiveAvatar = partialProfile.avatar_url !== undefined
    ? partialProfile.avatar_url
    : (partialProfile.photoURL !== undefined ? partialProfile.photoURL : current.avatar_url);

  const effectiveBase64 = partialProfile.photo_base64 !== undefined
    ? partialProfile.photo_base64
    : (partialProfile.photoBase64 !== undefined ? partialProfile.photoBase64 : current.photo_base64);

  const candidateName = String(partialProfile.display_name || partialProfile.name || current.display_name || "Aspirant").trim();
  const isCustomName = partialProfile.isCustomName !== undefined
    ? Boolean(partialProfile.isCustomName)
    : candidateName.toLowerCase() !== "aspirant";

  const updated = {
    display_name: candidateName || "Aspirant",
    avatar_url: effectiveAvatar || "",
    photo_base64: effectiveBase64 || "",
    updated_at: now,
  };

  const activePhoto = updated.photo_base64 || updated.avatar_url;

  // 1. Save to isolated primary namespace in localStorage
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(PROFILE_NAMESPACE, JSON.stringify(updated));

      // 2. Synchronize legacy keys for backwards compatibility with any remaining views
      localStorage.setItem("ssc_user_name", updated.display_name);
      localStorage.setItem("ssc_user_name_updated_at", String(now));
      localStorage.setItem("ssc_is_custom_name", isCustomName ? "true" : "false");

      if (activePhoto) {
        localStorage.setItem("ssc_profile_photo", activePhoto);
        localStorage.setItem("ssc_profile_photo_updated_at", String(now));
      } else {
        localStorage.removeItem("ssc_profile_photo");
        localStorage.removeItem("ssc_profile_photo_updated_at");
      }
    } catch (e) {
      console.error("[profileStorage] localStorage write exception:", e);
    }
  }

  // 2. Asynchronously mirror to localforage IndexedDB to protect against localStorage evictions
  try {
    localforage.setItem(PROFILE_NAMESPACE, updated).catch(() => {});
    if (activePhoto) {
      localforage.setItem("ssc_profile_photo", activePhoto).catch(() => {});
      localforage.setItem("ssc_profile_photo_updated_at", now).catch(() => {});
    }
  } catch {}

  // 3. Broadcast instant UI update events
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("apex-profile-updated", { detail: updated }));
    window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: updated.display_name } }));
    window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: activePhoto } }));
    window.dispatchEvent(new Event("ssc-storage"));
    window.dispatchEvent(new Event("storage"));
  }

  _cachedProfile = updated;
  return updated;
}

/**
 * Non-destructive cloud update for authenticated users.
 * Performs an isolated merge:
 *   await setDoc(doc(db, "users", user.uid), { profile: profileData }, { merge: true });
 *
 * @param {Object} user Firebase authenticated user object
 * @param {Object} profileData Profile data to merge
 */
export async function syncProfileToCloud(user, profileData) {
  const [{ doc, setDoc, serverTimestamp }, { db, auth }, { isQuotaExhausted, safeFirestoreWrite }] = await Promise.all([
    import("firebase/firestore"),
    import("../firebase.js"),
    import("./firestoreQuotaGuard.js"),
  ]);

  const activeUser = user || auth?.currentUser;
  if (!activeUser || !activeUser.uid || activeUser.isGuest) {
    return { success: false, reason: "unauthenticated_or_guest" };
  }

  if (!db) {
    return { success: false, reason: "firestore_unavailable" };
  }

  if (isQuotaExhausted()) {
    return { success: false, reason: "quota_exhausted" };
  }

  try {
    const userDocRef = doc(db, "users", activeUser.uid);
    const activePhoto = profileData.photo_base64 || profileData.avatar_url || "";
    const updateTime = profileData.updated_at || Date.now();

    const masterDocRef = doc(db, "users", activeUser.uid, "appState", "master");
    const res = await safeFirestoreWrite(async () => {
      await setDoc(
        userDocRef,
        {
          profile: {
            display_name: profileData.display_name,
            avatar_url: profileData.avatar_url || "",
            photo_base64: profileData.photo_base64 || "",
            updated_at: updateTime,
          },
          displayName: profileData.display_name,
          photoURL: activePhoto,
          photo_base64: profileData.photo_base64 || "",
          isCustomName: true,
          nameUpdatedAt: updateTime,
          photoUpdatedAt: updateTime,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(
        masterDocRef,
        {
          displayName: profileData.display_name,
          photoURL: activePhoto,
          "state.ssc_user_name": profileData.display_name,
          "state.ssc_user_name_updated_at": updateTime,
          "state.ssc_profile_photo": activePhoto,
          "state.ssc_profile_photo_updated_at": updateTime,
          profile: {
            display_name: profileData.display_name,
            avatar_url: profileData.avatar_url || "",
            photo_base64: profileData.photo_base64 || "",
            updated_at: updateTime,
          },
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }, "sync_profile_to_cloud");

    return { success: res.success };
  } catch (err) {
    console.warn("[profileStorage] Non-destructive Firestore profile sync note:", err?.message || err);
    return { success: false, error: err };
  }
}

/**
 * Targeted quiz and timer purge function.
 * Explicitly targets ONLY quiz and timer keys, and strictly guards all user profile keys.
 */
export function purgeQuizAndTimerStateOnly() {
  const QUIZ_TIMER_KEYS_TO_PURGE = [
    "active_quiz_session",
    "ssc_active_quiz_session",
    "active_quiz_draft",
    "ssc_active_quiz_draft",
    "quiz_progress",
    "ssc_quiz_progress",
    "active_timer",
    "ssc_active_timer",
    "active_focus_session",
    "active_focus_timer",
    "ssc_focus_timer_state",
    "quiz_timer",
    "ssc_quiz_timer",
    "quiz_time_elapsed",
    "ssc_active_mock",
  ];

  if (typeof localStorage !== "undefined") {
    QUIZ_TIMER_KEYS_TO_PURGE.forEach((key) => {
      if (!isProtectedProfileKey(key)) {
        try {
          localStorage.removeItem(key);
        } catch {}
      }
    });
  }

  if (typeof sessionStorage !== "undefined") {
    QUIZ_TIMER_KEYS_TO_PURGE.forEach((key) => {
      if (!isProtectedProfileKey(key)) {
        try {
          sessionStorage.removeItem(key);
        } catch {}
      }
    });
  }
}
