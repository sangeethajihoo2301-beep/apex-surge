import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  setPersistence,
  browserPopupRedirectResolver,
} from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  memoryLocalCache,
  setLogLevel,
  disableNetwork,
  doc,
  getDoc,
  getDocFromServer,
  setDoc as rawSetDoc,
  updateDoc as rawUpdateDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import { isQuotaExhausted, safeFirestoreWrite } from "./utils/firestoreQuotaGuard.js";

// Silence internal @firebase/firestore WebChannel backoff console.error spam when free-tier daily quota is reached
try {
  setLogLevel("silent");
} catch {}

// Initialize Firebase App instance singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication with IndexedDB persistence first, falling back to browserLocalPersistence
export const auth = getAuth(app);
const authPersistencePromise =
  typeof window !== "undefined"
    ? Promise.race([
        setPersistence(auth, indexedDBLocalPersistence).catch(() =>
          setPersistence(auth, browserLocalPersistence).catch((err) => {
            console.warn("[Firebase Auth] Failed to configure local persistence:", err);
          })
        ),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ])
    : Promise.resolve();

if (typeof window !== "undefined") {
  try {
    onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser && firebaseUser.uid) {
        try {
          localStorage.setItem("apex_last_uid", firebaseUser.uid);
          localStorage.setItem(
            "apex_cached_user",
            JSON.stringify({
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              name: firebaseUser.displayName || "Aspirant",
              photoURL: firebaseUser.photoURL || "",
              isGuest: false,
            })
          );
        } catch {}
      }
    });
  } catch {}
}

// Google Auth Provider configured with account prompt and standard profile scopes
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
googleProvider.addScope("email");
googleProvider.addScope("profile");

const REDIRECT_FALLBACK_CODES = new Set([
  "auth/popup-blocked",
  "auth/operation-not-supported-in-this-environment",
  "auth/cancelled-popup-request",
  "auth/web-storage-unsupported",
]);

// Resilient PWA Sign-In: tries signInWithPopup first, falls back to signInWithRedirect if blocked in mobile PWA
export const signInWithGoogle = async (useRedirect = false) => {
  await authPersistencePromise;
  try {
    if (useRedirect) {
      await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
      return null;
    }
    const result = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    return result.user;
  } catch (error) {
    const code = error?.code || "";
    if (REDIRECT_FALLBACK_CODES.has(code)) {
      console.info(`[Firebase Auth] Popup blocked or unsupported (${code}); falling back to signInWithRedirect...`);
      await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
      return null;
    }
    console.error("[Firebase Auth] Google Sign-In Error:", error);
    throw error;
  }
};

let redirectResultPromise = null;
export const checkRedirectResult = async () => {
  if (typeof window === "undefined") return null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return null;
  if (!redirectResultPromise) {
    redirectResultPromise = Promise.race([
      (async () => {
        try {
          await authPersistencePromise;
          const result = await getRedirectResult(auth, browserPopupRedirectResolver);
          return result?.user || null;
        } catch (error) {
          console.debug("[Firebase Auth] Redirect result skipped or offline:", error);
          return null;
        }
      })(),
      new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
  }
  return redirectResultPromise;
};

// Automatically evaluate getRedirectResult(auth) in the background only when online
if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.onLine) {
  setTimeout(() => {
    checkRedirectResult().catch(() => {});
  }, 500);
}

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("[Firebase Auth] Sign out error:", error);
    throw error;
  }
};

// Initialize Cloud Firestore with lightweight memoryLocalCache() to prevent IndexedDB multi-tab lock freezes
// (all study data is persisted synchronously in localStorage / StorageManager)
let firestoreDb = null;
try {
  const settings = {
    experimentalAutoDetectLongPolling: true,
    localCache: memoryLocalCache(),
  };

  const dbId = firebaseConfig.firestoreDatabaseId;
  if (dbId && dbId !== "(default)") {
    firestoreDb = initializeFirestore(app, settings, dbId);
  } else {
    firestoreDb = initializeFirestore(app, settings);
  }
} catch {
  const dbId = firebaseConfig.firestoreDatabaseId;
  firestoreDb = dbId && dbId !== "(default)"
    ? getFirestore(app, dbId)
    : getFirestore(app);
}

export const db = firestoreDb;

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
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  return errInfo;
}


// Safe quota-guarded wrappers for setDoc and updateDoc
export const setDoc = async (reference, data, options) => {
  if (isQuotaExhausted()) return;
  await safeFirestoreWrite(
    () => (options !== undefined ? rawSetDoc(reference, data, options) : rawSetDoc(reference, data)),
    "firebase_setDoc"
  );
};

export const updateDoc = async (reference, data, ...moreFieldsAndValues) => {
  if (isQuotaExhausted()) return;
  await safeFirestoreWrite(
    () => rawUpdateDoc(reference, data, ...moreFieldsAndValues),
    "firebase_updateDoc"
  );
};

// Initialize Firebase Cloud Messaging lazily
export let messaging = null;
export const getFCMInstance = async () => {
  if (messaging) return messaging;
  if (typeof window === "undefined") return null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return null;

  try {
    const { getMessaging, isSupported } = await import("firebase/messaging");
    const supported = await isSupported();
    if (supported) {
      messaging = getMessaging(app);
      return messaging;
    }
  } catch (err) {
    console.debug("[FCM] Messaging unsupported or unavailable:", err);
  }
  return null;
};
export const initMessaging = getFCMInstance;

/**
 * Request an FCM token using the existing active Service Worker registration (`navigator.serviceWorker.ready`)
 * so `/firebase-messaging-sw.js` and `/sw.js` never conflict over the root `/` scope.
 */
export const requestFCMToken = async (vapidKey) => {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return null;
  try {
    const fcm = await getFCMInstance();
    if (!fcm) return null;
    const { getToken } = await import("firebase/messaging");
    const swReg = await navigator.serviceWorker.ready;
    const tokenOptions = {
      serviceWorkerRegistration: swReg,
      ...(vapidKey ? { vapidKey } : {}),
    };
    const token = await getToken(fcm, tokenOptions);
    return token || null;
  } catch (err) {
    console.debug("[FCM] Token registration skipped or unavailable:", err);
    return null;
  }
};

export {
  app,
  onAuthStateChanged,
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  serverTimestamp,
};

export default {
  app,
  auth,
  db,
  googleProvider,
  signInWithGoogle,
  checkRedirectResult,
  logOut,
  getFCMInstance,
  requestFCMToken,
};
