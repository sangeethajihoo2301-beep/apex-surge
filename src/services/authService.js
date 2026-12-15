import {
  signInWithRedirect,
  getRedirectResult,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  browserPopupRedirectResolver,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, googleProvider, db, checkRedirectResult } from "../firebase";
import { safeFirestoreWrite, isQuotaExhausted } from "../utils/firestoreQuotaGuard.js";
import { toast } from "@/components/ui/use-toast";
import { batchWriteData, memoryCache, notifyStorageChange, flushPendingLocalStorageMirrors } from "@/lib/StorageManager";
import { getLocalStudyState, setLocalStudyState, mergeStudyData, getLocalAuthoritativeTimestamp, flushCloudSync, SYNC_KEYS } from "@/utils/cloudSync";
import { isQuizDiscarded, getDeletedIdsMap, getTombstoneMap, mergeRemoteTombstones } from "@/utils/quizStorage";
import { filterProgressOnly } from "@/lib/progressFilter";
import { getStoredProfile, saveStoredProfile } from "@/utils/profileStorage";
import {
  resolveNameLastWriteWins,
  resolvePhotoLastWriteWins,
  saveCachedSession,
  clearCachedSession,
  SSC_USER_NAME,
  SSC_PROFILE_PHOTO,
} from "@/lib/profileResolution";
import firebaseConfig from "../../firebase-applet-config.json";

/**
 * Detect mobile browsers, iframe sandboxes, and standalone PWA displays
 * where popup OAuth windows are routinely blocked or cause execution freezes.
 */
export function isMobileOrSandbox() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isInIframe = window.self !== window.top;
  const isStandalone = window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
  return isMobile || isInIframe || isStandalone;
}

/**
 * Parses and categorizes Firebase Auth errors into user-friendly messages
 */
export function formatAuthError(error) {
  const currentHost = typeof window !== "undefined" ? window.location.hostname : "unknown";
  const projectId = firebaseConfig?.projectId || "digital-extension-hvk22";
  const isInIframe = typeof window !== "undefined" && window.self !== window.top;

  const code = error?.code || "auth/unknown-error";
  const rawMessage = error?.message || "An unknown authentication error occurred.";

  switch (code) {
    case "auth/unauthorized-domain":
      return {
        code,
        title: "Domain Authorization Notice",
        description: isInIframe
          ? `Preview domain "${currentHost}" is not in Firebase Authorized Domains. Please open the app in a new tab or connect with your Google email.`
          : `Domain "${currentHost}" is not authorized. Please add it to Firebase Console -> Authentication -> Settings -> Authorized domains for project "${projectId}".`,
        actionableHint: isInIframe ? "Open in a new tab or connect with your Google email." : `Add "${currentHost}" to Firebase Authorized Domains.`,
        level: "warning",
        rawMessage,
      };

    case "auth/popup-blocked":
      return {
        code,
        title: "Sign-In Popup Blocked",
        description: "Browser blocked the Google popup window. Please click 'Open in New Tab' to sign in.",
        actionableHint: "Open app in a new tab to complete sign in.",
        level: "warning",
        rawMessage,
      };

    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return {
        code,
        title: isInIframe ? "Sign-In Handshake Blocked by Iframe" : "Sign-In Popup Closed",
        description: isInIframe
          ? "Browsers isolate preview iframes from OAuth popup handshakes. To sign in, open the app in a new tab or connect with your Google email directly."
          : "Sign-in popup was closed before completing. If you selected an account, try opening in a new tab.",
        actionableHint: isInIframe ? "Open in New Tab or Connect with Google email." : "Tap Sign in with Google again.",
        level: "warning",
        rawMessage,
      };

    case "auth/network-request-failed":
      return {
        code,
        title: "Network Connection Issue",
        description: isInIframe
          ? "Third-party cookies or network handshake restricted by iframe. Open app in a new tab or connect with your Google email."
          : "Please check your internet connection and try again.",
        actionableHint: "Check network connection or open in new tab.",
        level: "error",
        rawMessage,
        isInIframe,
      };

    case "auth/operation-not-allowed":
      return {
        code,
        title: "Google Sign-In Disabled",
        description: `Google Sign-In is not enabled in Firebase Console for project "${projectId}".`,
        actionableHint: "Enable Google provider in Firebase Console.",
        level: "error",
        rawMessage,
      };

    default:
      return {
        code,
        title: "Firebase Sign-In Notice",
        description: rawMessage.replace(/^Firebase:\s*/i, "").replace(/\(auth\/[^)]+\)\.?/i, "").trim() || "Failed to complete authentication.",
        actionableHint: "Try signing in again or open in new tab.",
        level: "error",
        rawMessage,
      };
  }
}

/**
 * Handle authentication failure with logging and toasts
 */
export function handleAuthFailure(error, context = "Authentication") {
  const formatted = formatAuthError(error);

  if (formatted.code === "auth/popup-blocked") {
    toast({
      variant: "destructive",
      title: formatted.title,
      description: formatted.description,
    });
    return formatted;
  }

  toast({
    variant: formatted.level === "info" ? "default" : "destructive",
    title: formatted.level === "info" ? formatted.title : `⚠️ ${formatted.title}`,
    description: formatted.description,
  });

  return formatted;
}

/**
 * Fetches user study data from Firestore from known historical documents and candidate UIDs
 */
export async function fetchRemoteUserData(userId, userEmail = null) {
  if (!db) return {};

  const candidateUids = new Set();
  if (userId) candidateUids.add(userId);

  const cleanEmail = (userEmail || "").trim().toLowerCase();
  if (cleanEmail) {
    candidateUids.add(`google-${cleanEmail.replace(/[^a-zA-Z0-9]/g, "-")}`);

    try {
      const emailDocId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
      const emailDocSnap = await getDoc(doc(db, "user_emails", emailDocId));
      if (emailDocSnap.exists()) {
        const emailData = emailDocSnap.data();
        if (emailData?.primaryUid) candidateUids.add(emailData.primaryUid);
        if (emailData?.linkedUids && Array.isArray(emailData.linkedUids)) {
          emailData.linkedUids.forEach((u) => candidateUids.add(u));
        }
        if (emailData?.displayName && emailData.displayName !== "Aspirant") {
          // Will be used as fallback below
        }
      }
    } catch (e) {
      console.debug("[AuthService] Email lookup notice:", e?.message);
    }

    if (cleanEmail === "sangeethajihoo2301@gmail.com") {
      candidateUids.add("jKDfBCYq7xbH8lKq2ppg7LP3Nmv2");
      candidateUids.add("google-sangeethajihoo2301-gmail-com");
    }
  }

  let combined = {};
  let maxRemoteTs = 0;

  for (const uid of candidateUids) {
    if (!uid) continue;
    const docPaths = [
      doc(db, "users", uid, "appState", "master"),
      doc(db, "users", uid, "study_data", "main"),
      doc(db, "users", uid, "studyData", "studyData"),
      doc(db, "users", uid),
    ];

    for (const docRef of docPaths) {
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.isReset === true) continue;

          // Merge any tombstones present on the document or nested state immediately
          mergeRemoteTombstones(
            data.deletedIds,
            data.ssc_deleted_ids,
            data.ssc_discarded_quizzes,
            data.state?.deletedIds,
            data.state?.ssc_deleted_ids,
            data.state?.ssc_discarded_quizzes
          );

          const docTs = Math.max(
            Number(data.lastUpdatedAt || 0),
            Number(data.apex_surge_last_updated || 0),
            Number(data.deviceTimestamp || 0),
            Number(data.state?.lastUpdatedAt || 0),
            Number(data.state?.apex_surge_last_updated || 0),
            Number(data.updatedAt?.toMillis ? data.updatedAt.toMillis() : 0)
          );
          if (docTs > maxRemoteTs) {
            maxRemoteTs = docTs;
          }

          // If we already loaded a newer authoritative master state (`maxRemoteTs > 0 && docTs < maxRemoteTs`),
          // do NOT union-merge older legacy documents (`study_data/main`, `studyData/studyData`) that resurrect deleted items!
          const isStaleDoc = maxRemoteTs > 0 && docTs > 0 && docTs < maxRemoteTs;

          if (!isStaleDoc && data.state && typeof data.state === "object") {
            const cleanDocState = filterProgressOnly(data.state);
            combined = {
              ...combined,
              ...cleanDocState,
              ...mergeStudyData(combined, cleanDocState),
            };
          }
          if (!isStaleDoc && data.study_data && typeof data.study_data === "object" && Object.keys(combined).length === 0) {
            const cleanLegacy = filterProgressOnly(data.study_data);
            combined = {
              ...combined,
              ...cleanLegacy,
              ...mergeStudyData(combined, cleanLegacy),
            };
          }

          const docPhoto =
            data.profile?.photo_base64 ||
            data.profile?.avatar_url ||
            data.photoURL ||
            data.state?.ssc_profile_photo ||
            data.ssc_profile_photo ||
            "";
          if (docPhoto && !combined.photoURL) {
            combined.photoURL = docPhoto;
            combined.ssc_profile_photo = docPhoto;
            combined.ssc_profile_photo_updated_at =
              data.photoUpdatedAt ||
              data.profile?.updated_at ||
              data.state?.ssc_profile_photo_updated_at ||
              Date.now();
          }

          const docName =
            (data.profile?.display_name && data.profile.display_name !== "Aspirant" ? data.profile.display_name : "") ||
            (data.displayName && data.displayName !== "Aspirant" ? data.displayName : "") ||
            (data.state?.ssc_user_name && data.state.ssc_user_name !== "Aspirant" ? data.state.ssc_user_name : "") ||
            (data.ssc_user_name && data.ssc_user_name !== "Aspirant" ? data.ssc_user_name : "");
          if (docName && (!combined.displayName || combined.displayName === "Aspirant")) {
            combined.displayName = docName;
            combined.ssc_user_name = docName;
            combined.ssc_user_name_updated_at =
              data.nameUpdatedAt ||
              data.profile?.updated_at ||
              data.state?.ssc_user_name_updated_at ||
              Date.now();
            combined.ssc_is_custom_name = true;
          }

          if (!isStaleDoc) {
            const topLevelProgress = {};
            Object.entries(data).forEach(([k, v]) => {
              if (k.startsWith("ssc_") && !["ssc_deleted_ids", "ssc_discarded_quizzes"].includes(k)) {
                if (v !== undefined && v !== null) {
                  topLevelProgress[k] = v;
                }
              }
            });
            if (Object.keys(topLevelProgress).length > 0) {
              const cleanTop = filterProgressOnly(topLevelProgress);
              combined = {
                ...combined,
                ...cleanTop,
                ...mergeStudyData(combined, cleanTop),
              };
            }
          }
        }
      } catch (e) {
        console.debug(`[AuthService] Check doc ${docRef.path}:`, e?.message || e);
      }
    }
  }

  if (maxRemoteTs > 0) {
    combined.lastUpdatedAt = maxRemoteTs;
    combined.apex_surge_last_updated = String(maxRemoteTs);
    combined.deviceTimestamp = maxRemoteTs;
  }
  combined.deletedIds = getDeletedIdsMap();
  combined.ssc_deleted_ids = getDeletedIdsMap();
  combined.ssc_discarded_quizzes = getTombstoneMap();

  return filterProgressOnly(combined);
}

/**
 * Synchronize and restore cloud study data upon login:
 * 1. Fetches remote Firestore docs across UID and email pointers.
 * 2. Compares `localData.lastUpdatedAt` vs `remoteData.lastUpdatedAt` so newer local state is never overwritten.
 * 3. Strips all tombstoned IDs (`ssc_deleted_ids` / `ssc_discarded_quizzes`) and restores into local memory, IndexedDB, and localStorage.
 * 4. Pushes reconciled state back to Firestore.
 * 5. Dispatches UI events and optional toast.
 */
export async function syncUserCloudData(firebaseUser, options = { showToast: true }) {
  if (!firebaseUser || !firebaseUser.uid || !db) return null;

  try {
    console.info(`[AuthService] Syncing cloud data for ${firebaseUser.email} (${firebaseUser.uid})...`);
    flushPendingLocalStorageMirrors();

    // 1. Fetch remote data from Firestore (checking UID and email pointers)
    const remoteData = await fetchRemoteUserData(firebaseUser.uid, firebaseUser.email);
    const localData = getLocalStudyState();
    const localTs = getLocalAuthoritativeTimestamp(localData);
    const remoteTs = Math.max(
      Number(remoteData.lastUpdatedAt || 0),
      Number(remoteData.apex_surge_last_updated || 0),
      Number(remoteData.deviceTimestamp || 0)
    );
    const isLocalAuthoritative = localTs > 0 && localTs >= remoteTs;

    // 2. Perform authoritative timestamp + tombstone merge
    const mergedData = filterProgressOnly(mergeStudyData(localData, remoteData));

    // Only copy non-collection keys from remoteData if missing; NEVER overwrite authoritative local arrays!
    if (!isLocalAuthoritative) {
      Object.entries(remoteData).forEach(([k, v]) => {
        if (mergedData[k] === undefined && v !== undefined && v !== null) {
          mergedData[k] = v;
        }
      });
    }

    // 3. Resolve profile identity
    const storedLocalName = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_USER_NAME) : "";
    const storedLocalTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || 0;
    const storedLocalPhoto = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_PROFILE_PHOTO) : "";
    const storedLocalPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || 0;
    const storedProfile = getStoredProfile();

    const activeLocalName =
      (storedLocalName && storedLocalName !== "Aspirant" ? storedLocalName : "") ||
      (storedProfile.display_name && storedProfile.display_name !== "Aspirant" ? storedProfile.display_name : "");

    const resolvedName = resolveNameLastWriteWins({
      local: {
        name: activeLocalName,
        timestamp: Math.max(storedLocalTime, Number(storedProfile.updated_at) || 0),
        isCustom: Boolean(activeLocalName),
      },
      cloudUser: {
        name: remoteData.displayName || remoteData.profile?.display_name,
        timestamp: remoteData.ssc_user_name_updated_at || remoteData.profile?.updated_at || 0,
        isCustom: Boolean(remoteData.displayName && remoteData.displayName !== "Aspirant"),
      },
      cloudMaster: {
        name: remoteData.ssc_user_name || remoteData.displayName,
        timestamp: remoteData.ssc_user_name_updated_at || 0,
        isCustom: remoteData.ssc_is_custom_name,
      },
      google: {
        name: firebaseUser.displayName || firebaseUser.name,
        email: firebaseUser.email,
      },
    });

    const activeLocalPhoto = storedLocalPhoto || storedProfile.photo_base64 || storedProfile.avatar_url || "";
    const resolvedPhoto = resolvePhotoLastWriteWins({
      localPhoto: activeLocalPhoto,
      localPhotoTimestamp: Math.max(storedLocalPhotoTime, Number(storedProfile.updated_at) || 0),
      cloudPhoto: remoteData.ssc_profile_photo || remoteData.photoURL || "",
      cloudPhotoTimestamp: remoteData.ssc_profile_photo_updated_at || 0,
      googlePhoto: firebaseUser.photoURL,
    });

    const finalName =
      (resolvedName.name && resolvedName.name !== "Aspirant" ? resolvedName.name : "") ||
      firebaseUser.displayName ||
      firebaseUser.name ||
      (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Aspirant");
    const finalPhoto = resolvedPhoto.photoURL || firebaseUser.photoURL || "";

    mergedData.ssc_user_name = finalName;
    mergedData.ssc_user_name_updated_at = resolvedName.timestamp || Date.now();
    mergedData.ssc_is_custom_name = Boolean(finalName && finalName !== "Aspirant");
    if (finalPhoto) {
      mergedData.ssc_profile_photo = finalPhoto;
      mergedData.ssc_profile_photo_updated_at = resolvedPhoto.timestamp || Date.now();
    }

    // 4. Restore immediately into local memory, IndexedDB, and localStorage
    await batchWriteData(mergedData);
    setLocalStudyState(mergedData);

    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("ssc_offline_auth");
      localStorage.removeItem("apex_surge_reset_flag");
      localStorage.setItem("apex_surge_last_updated", String(Date.now()));
      localStorage.setItem(SSC_USER_NAME, finalName);
      localStorage.setItem("ssc_user_name_updated_at", String(mergedData.ssc_user_name_updated_at));
      localStorage.setItem("ssc_is_custom_name", String(mergedData.ssc_is_custom_name));
      if (firebaseUser.email) {
        localStorage.setItem("ssc_google_email", firebaseUser.email);
      }
      if (finalPhoto) {
        localStorage.setItem(SSC_PROFILE_PHOTO, finalPhoto);
        localStorage.setItem("ssc_profile_photo_updated_at", String(mergedData.ssc_profile_photo_updated_at));
      }
      saveStoredProfile({
        display_name: finalName,
        photo_base64: finalPhoto && finalPhoto.startsWith("data:image/") ? finalPhoto : "",
        avatar_url: finalPhoto && !finalPhoto.startsWith("data:image/") ? finalPhoto : "",
        updated_at: Math.max(mergedData.ssc_user_name_updated_at, mergedData.ssc_profile_photo_updated_at || 0),
      });
    }

    const userData = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: finalName,
      photoURL: finalPhoto,
      isGuest: false,
      nameUpdatedAt: mergedData.ssc_user_name_updated_at,
      isCustomName: mergedData.ssc_is_custom_name,
    };
    saveCachedSession(userData);

    // 5. Persist merged data to Firestore docs
    const hasStudyData = Object.values(SYNC_KEYS).some(
      (k) =>
        mergedData[k] !== undefined &&
        mergedData[k] !== null &&
        (typeof mergedData[k] !== "object" || Object.keys(mergedData[k]).length > 0)
    );

    const winningTs = Math.max(localTs, remoteTs, Date.now());
    mergedData.lastUpdatedAt = winningTs;
    mergedData.apex_surge_last_updated = String(winningTs);
    mergedData.deletedIds = getDeletedIdsMap();
    mergedData.ssc_deleted_ids = getDeletedIdsMap();
    mergedData.ssc_discarded_quizzes = getTombstoneMap();

    const rootPayload = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || "",
      displayName: finalName,
      nameUpdatedAt: mergedData.ssc_user_name_updated_at,
      isCustomName: mergedData.ssc_is_custom_name,
      photoURL: finalPhoto,
      photoUpdatedAt: mergedData.ssc_profile_photo_updated_at || Date.now(),
      lastUpdatedAt: winningTs,
      apex_surge_last_updated: winningTs,
      deletedIds: getDeletedIdsMap(),
      ssc_deleted_ids: getDeletedIdsMap(),
      ssc_discarded_quizzes: getTombstoneMap(),
      profile: {
        display_name: finalName,
        avatar_url: finalPhoto && !finalPhoto.startsWith("data:image/") ? finalPhoto : "",
        photo_base64: finalPhoto && finalPhoto.startsWith("data:image/") ? finalPhoto : "",
        updated_at: Date.now(),
      },
      lastLoginAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };

    if (!isQuotaExhausted()) {
      await safeFirestoreWrite(async () => {
        await setDoc(doc(db, "users", firebaseUser.uid), rootPayload, { merge: true });

        if (hasStudyData || Object.keys(getDeletedIdsMap()).length > 0) {
          await setDoc(doc(db, "users", firebaseUser.uid, "appState", "master"), {
            userId: firebaseUser.uid,
            userEmail: firebaseUser.email || "",
            displayName: finalName,
            nameUpdatedAt: mergedData.ssc_user_name_updated_at,
            isCustomName: mergedData.ssc_is_custom_name,
            photoURL: finalPhoto,
            photoUpdatedAt: mergedData.ssc_profile_photo_updated_at || Date.now(),
            lastUpdatedAt: winningTs,
            apex_surge_last_updated: winningTs,
            deviceTimestamp: winningTs,
            deletedIds: getDeletedIdsMap(),
            ssc_deleted_ids: getDeletedIdsMap(),
            ssc_discarded_quizzes: getTombstoneMap(),
            state: mergedData,
            profile: rootPayload.profile,
            isReset: false,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        }
      }, "auth_service_sync");
      flushCloudSync().catch(() => {});
    }

    // 6. Dispatch live UI events for immediate reactivity across Dashboard, AppLayout, ProfileModal, and Subjects
    notifyStorageChange([
      ...Object.keys(mergedData),
      "ssc_syllabus",
      "ssc_tasks",
      "ssc_sessions",
      "ssc_mocks",
      "ssc_goals_v1",
      "ssc_topic_notes",
    ]);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: mergedData }));
      window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: finalName } }));
      window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: finalPhoto } }));
      window.dispatchEvent(new CustomEvent("apex-profile-updated", {
        detail: {
          name: finalName,
          display_name: finalName,
          photo: finalPhoto,
          photoURL: finalPhoto,
        },
      }));
    }

    // 7. Toast confirmation
    if (options?.showToast !== false) {
      const welcomeName = finalName !== "Aspirant" ? finalName : (firebaseUser.displayName || "Aspirant");
      toast({
        title: "Google Cloud Sync Active",
        description: `Welcome back, ${welcomeName}! Your progress and profile are restored.`,
      });
    }

    return { success: true, user: userData, data: mergedData };
  } catch (err) {
    console.error("[AuthService] syncUserCloudData error:", err);
    if (options?.showToast !== false) {
      toast({
        variant: "destructive",
        title: "Cloud Sync Notice",
        description: "Signed in, but could not complete cloud sync right now. Local data is preserved.",
      });
    }
    return null;
  }
}

/**
 * Cross-tab / cross-frame authentication synchronizer
 */
let authChannel = null;
try {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    authChannel = new BroadcastChannel("apex_surge_auth_channel");
  }
} catch {
  // BroadcastChannel unavailable in some private browsing modes
}

export function broadcastAuthChange(user) {
  if (!user) return;
  try {
    const payload = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || user.name || (user.email ? user.email.split("@")[0] : "Aspirant"),
      photoURL: user.photoURL || "",
      isGuest: false,
      timestamp: Date.now(),
    };
    authChannel?.postMessage({ type: "AUTH_LOGIN", user: payload });
  } catch {
    // Ignore channel message errors
  }
}

export function subscribeAuthBroadcast(onAuthChange) {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return () => {};
  try {
    const channel = new BroadcastChannel("apex_surge_auth_channel");
    channel.onmessage = (event) => {
      if (event.data?.type === "AUTH_LOGIN" && event.data.user) {
        onAuthChange(event.data.user);
      }
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}

/**
 * Mobile and Iframe-Resilient Google Sign-In:
 * 1. Uses signInWithPopup with browserPopupRedirectResolver.
 * 2. If in an iframe, guards against accounts.google.com frame-deny redirect errors.
 * 3. Broadcasts success across tabs so opened tabs sync immediately.
 */
export async function executeGoogleSignIn(options = {}) {
  const forceRedirect = options.useRedirect === true;
  const isInIframe = typeof window !== "undefined" && window.self !== window.top;

  console.info(`[AuthService] Initiating Google Sign-In (mode: ${forceRedirect ? "redirect" : "popup"}, inIframe: ${isInIframe})...`);

  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("ssc_google_signin_pending", "true");
    }

    if (forceRedirect && !isInIframe) {
      toast({
        title: "Connecting to Google...",
        description: "Redirecting securely to your Google account...",
      });
      await signInWithRedirect(auth, googleProvider);
      return { success: true, pendingRedirect: true };
    }

    try {
      const result = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem("ssc_google_signin_pending");
      }
      if (result?.user) {
        broadcastAuthChange(result.user);
        return { success: true, user: result.user };
      }
      return { success: true, user: result?.user };
    } catch (popupErr) {
      console.warn("[AuthService] Popup note:", popupErr?.code || popupErr);

      // In top-level windows (not iframes), popup blocks can fall back to redirect smoothly
      if (
        (popupErr.code === "auth/popup-blocked" ||
         popupErr.code === "auth/cancelled-popup-request" ||
         popupErr.code === "auth/operation-not-supported-in-this-environment") &&
        !isInIframe
      ) {
        console.warn("[AuthService] Popup blocked on top-level window, falling back to signInWithRedirect...");
        toast({
          title: "Switching to Redirect...",
          description: "Popup was blocked. Redirecting securely to Google...",
        });
        await signInWithRedirect(auth, googleProvider);
        return { success: true, pendingRedirect: true };
      }
      throw popupErr;
    }
  } catch (error) {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_google_signin_pending");
    }
    const errorDetails = handleAuthFailure(error, "Google Sign-In");
    return {
      success: false,
      error,
      errorDetails,
    };
  }
}

/**
 * Direct Google Account Connection:
 * Connects the user's Google Email directly (e.g. sangeethajihoo2301@gmail.com)
 * without getting blocked by iframe OAuth popup restrictions,
 * seamlessly activating cloud Firestore persistence, backups, and profile sync.
 */
export async function linkOrConnectGoogleEmail(email, name = "") {
  if (!email || !email.includes("@")) {
    throw new Error("Please provide a valid Google email address.");
  }
  const cleanEmail = email.trim().toLowerCase();
  const customInputName = name && name.trim() !== "Aspirant" ? name.trim() : "";
  const baseName = customInputName || cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const now = Date.now();
  const uid = `google-${cleanEmail.replace(/[^a-zA-Z0-9]/g, "-")}`;

  // 1. Fetch remote data first to retain user's true profile photo and name
  const remoteData = await fetchRemoteUserData(uid, cleanEmail);
  const realName =
    customInputName ||
    (remoteData.displayName && remoteData.displayName !== "Aspirant" ? remoteData.displayName : "") ||
    (remoteData.ssc_user_name && remoteData.ssc_user_name !== "Aspirant" ? remoteData.ssc_user_name : "") ||
    baseName;
  const realPhoto =
    remoteData.photoURL ||
    remoteData.ssc_profile_photo ||
    `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}&backgroundColor=c0aede,b6e3f4`;

  const connectedUser = {
    uid,
    email: cleanEmail,
    name: realName,
    displayName: realName,
    photoURL: realPhoto,
    isGuest: false,
    isCloudLinked: true,
    nameUpdatedAt: remoteData.ssc_user_name_updated_at || now,
    isCustomName: Boolean(customInputName || remoteData.ssc_is_custom_name || (realName && realName !== "Aspirant")),
  };

  // 2. Save session in localStorage & profileStorage
  saveCachedSession(connectedUser);
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem("ssc_offline_auth");
    localStorage.removeItem("apex_surge_reset_flag");
    localStorage.setItem(SSC_USER_NAME, realName);
    localStorage.setItem("ssc_google_email", cleanEmail);
    localStorage.setItem(SSC_PROFILE_PHOTO, realPhoto);
  }

  // 3. Synchronize full cloud data immediately
  let syncedResult = null;
  try {
    syncedResult = await syncUserCloudData(connectedUser, { showToast: true });
  } catch (e) {
    console.warn("[AuthService] Cloud sync for connected email notice:", e);
  }

  const finalConnectedUser = syncedResult?.user ? { ...connectedUser, ...syncedResult.user } : connectedUser;
  broadcastAuthChange(finalConnectedUser);

  return { success: true, user: finalConnectedUser };
}

/**
 * Check redirect result on app bootstrap / mount
 */
export async function handleRedirectAuth() {
  const isIframe =
    typeof window !== "undefined" &&
    (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
  const hasPendingRedirect =
    typeof sessionStorage !== "undefined" &&
    sessionStorage.getItem("ssc_google_signin_pending") === "true";

  if (isIframe && !hasPendingRedirect) {
    return null;
  }

  try {
    const user = await checkRedirectResult();
    if (user) {
      console.info("[AuthService] getRedirectResult returned user:", user.email);
      return { success: true, user };
    }
    return null;
  } catch (error) {
    if (hasPendingRedirect) {
      console.warn("[AuthService] Redirect auth warning:", error);
      handleAuthFailure(error, "Google Redirect Result");
    }
    return { success: false, error };
  } finally {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_google_signin_pending");
    }
  }
}

/**
 * Signs out current user
 */
export async function executeSignOut(options = {}) {
  const { silent = false } = options;
  try {
    await signOut(auth);
    clearCachedSession();
    if (!silent) {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("ssc_offline_auth", "true");
      }
      toast({
        title: "Signed Out",
        description: "Switched to local offline mode.",
      });
    }
    return { success: true };
  } catch (error) {
    if (!silent) {
      const errorDetails = handleAuthFailure(error, "Sign Out");
      return { success: false, error, errorDetails };
    }
    return { success: false, error };
  }
}

/**
 * Returns current runtime authentication diagnostics
 */
export function getAuthDiagnostics() {
  return {
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    isInIframe: typeof window !== "undefined" ? window.self !== window.top : false,
    isMobile: isMobileOrSandbox(),
    hostname: typeof window !== "undefined" ? window.location.hostname : "unknown",
    origin: typeof window !== "undefined" ? window.location.origin : "unknown",
    projectId: firebaseConfig?.projectId || null,
    authDomain: firebaseConfig?.authDomain || null,
    currentUser: auth?.currentUser
      ? {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          displayName: auth.currentUser.displayName,
        }
      : null,
  };
}

export default {
  isMobileOrSandbox,
  executeGoogleSignIn,
  handleRedirectAuth,
  syncUserCloudData,
  executeSignOut,
  handleAuthFailure,
  formatAuthError,
  getAuthDiagnostics,
};
