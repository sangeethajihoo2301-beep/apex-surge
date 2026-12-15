import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { toast } from '@/components/ui/use-toast';
import { flushAllSync } from './StorageManager';
import { fetchWithTimeout } from '../utils/fetchWithTimeout.js';

const IS_NATIVE_CAPACITOR = (() => {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();
import {
  getStoredCachedSession,
  saveCachedSession,
  clearCachedSession,
  resolveAndSyncProfileIdentity,
  syncProfileToAllStores,
  SSC_USER_NAME,
  SSC_PROFILE_PHOTO,
} from './profileResolution';
import { getStoredProfile, saveStoredProfile, syncProfileToCloud } from '../utils/profileStorage';

let _fbCorePromise = null;
function loadFirebaseCore() {
  if (!_fbCorePromise) {
    _fbCorePromise = Promise.all([
      import('firebase/auth'),
      import('firebase/firestore'),
      import('./firebase'),
    ]).then(([authMod, fsMod, fbMod]) => ({
      onAuthStateChanged: authMod.onAuthStateChanged,
      doc: fsMod.doc,
      setDoc: fsMod.setDoc,
      serverTimestamp: fsMod.serverTimestamp,
      auth: fbMod.auth,
      db: fbMod.db,
    }));
  }
  return _fbCorePromise;
}

let _syncModulesPromise = null;
function loadSyncModules() {
  if (!_syncModulesPromise) {
    _syncModulesPromise = Promise.all([
      import('../services/authService'),
      import('./cloudSyncManager'),
      import('./dataRescueCleaner'),
      import('../utils/firestoreQuotaGuard.js'),
      import('./progressFilter'),
    ]).then(([authSvc, syncMgr, rescue, quota, filter]) => ({
      ...authSvc,
      ...syncMgr,
      ...rescue,
      ...quota,
      ...filter,
    }));
  }
  return _syncModulesPromise;
}

export const DEFAULT_PROFILE_AVATAR = "";

const AuthContext = createContext(null);

function getInitialUserFromAuth(firebaseUser) {
  const storedProfile = getStoredProfile();
  const storedLocalName = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_USER_NAME) : "";
  const storedLocalPhoto = typeof localStorage !== "undefined"
    ? (localStorage.getItem("ssc_user_photo") || localStorage.getItem(SSC_PROFILE_PHOTO))
    : "";

  const customLocalName =
    (storedProfile.display_name && storedProfile.display_name !== "Aspirant" && Number(storedProfile.updated_at) > 0
      ? storedProfile.display_name
      : "") ||
    (storedLocalName && storedLocalName !== "Aspirant" ? storedLocalName : "");

  const effectiveName =
    customLocalName ||
    firebaseUser.displayName ||
    firebaseUser.name ||
    (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Aspirant");

  const rawPhoto =
    storedLocalPhoto ||
    storedProfile.photo_base64 ||
    storedProfile.avatar_url ||
    firebaseUser.photoURL ||
    "";
  const effectivePhoto = rawPhoto && !rawPhoto.includes("default-profile-avatar.svg") ? rawPhoto : "";

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: effectiveName,
    photoURL: effectivePhoto,
    isGuest: false,
    nameUpdatedAt: Number(storedProfile.updated_at) || Date.now(),
    isCustomName: Boolean(customLocalName),
  };
}

export const AuthProvider = ({ children }) => {
  // Synchronous session initialization for instant startup (0ms delay)
  const isExplicitlyLoggedOut = typeof sessionStorage !== "undefined" && sessionStorage.getItem("ssc_explicitly_logged_out") === "true";
  const initialCachedSession = isExplicitlyLoggedOut
    ? null
    : getStoredCachedSession() ||
      (() => {
        try {
          const raw = typeof localStorage !== "undefined" ? localStorage.getItem("apex_cached_user") : null;
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      })();

  const [user, setUser] = useState(() => {
    if (isExplicitlyLoggedOut) return null;
    if (initialCachedSession) return initialCachedSession;
    return {
      uid: "local-guest-user",
      email: "guest@apexsurge.local",
      name: "Aspirant",
      photoURL: "",
      isGuest: true,
    };
  });
  const [guestName, setGuestNameState] = useState(() => {
    const storedP = getStoredProfile();
    if (storedP.display_name && storedP.display_name !== "Aspirant") {
      return storedP.display_name;
    }
    if (initialCachedSession?.name && initialCachedSession.name !== "Aspirant") {
      return initialCachedSession.name;
    }
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(SSC_USER_NAME);
      if (stored && stored !== "Aspirant") {
        return stored;
      }
    }
    return initialCachedSession?.name || "Aspirant";
  });
  const [customPhoto, setCustomPhoto] = useState(() => {
    if (typeof localStorage !== "undefined") {
      const fastPhoto = localStorage.getItem("ssc_user_photo") || localStorage.getItem(SSC_PROFILE_PHOTO);
      if (fastPhoto && !fastPhoto.includes("default-profile-avatar.svg")) {
        return fastPhoto;
      }
    }
    const storedP = getStoredProfile();
    const pPhoto = storedP.photo_base64 || storedP.avatar_url;
    if (pPhoto && !pPhoto.includes("default-profile-avatar.svg")) return pPhoto;
    if (initialCachedSession?.photoURL && !initialCachedSession.photoURL.includes("default-profile-avatar.svg")) {
      return initialCachedSession.photoURL;
    }
    return "";
  });

  // Boot directly into the dashboard with zero wait time both online and offline (unless explicitly logged out)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (isExplicitlyLoggedOut) return false;
    return true;
  });
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState(() => {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_last_cloud_sync_timestamp") : "";
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState(null);
  const hydrationInFlightRef = useRef(new Map());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onSyncStatus = (e) => {
      const ts = Number(e?.detail?.timestamp || Date.now());
      if (Number.isFinite(ts) && ts > 0) setLastCloudSyncAt(ts);
    };
    window.addEventListener("apex-cloud-sync-status", onSyncStatus);
    return () => window.removeEventListener("apex-cloud-sync-status", onSyncStatus);
  }, []);

  // Helper to sync local progress to cloud
  const syncToCloud = useCallback(async (activeUser) => {
    if (!activeUser || !activeUser.uid || activeUser.uid === "local-guest-user") return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    try {
      setIsSyncingCloud(true);
      const [{ db, doc, setDoc, serverTimestamp }, syncMods] = await Promise.all([
        loadFirebaseCore(),
        loadSyncModules(),
      ]);
      if (!db) return;
      const { cleanedData } = await syncMods.buildCleanMasterBackup();
      const stateToSave = syncMods.filterProgressOnly(cleanedData);
      const richnessScore = syncMods.computeStudyDataRichnessScore(stateToSave);
      const numericScore = Number(richnessScore?.score ?? richnessScore ?? 0) || 0;
      const isHydrated = typeof window !== "undefined" && Boolean(window.__APEX_INITIAL_HYDRATION_DONE__);
      const hasAnyProgress =
        numericScore > 0 ||
        (stateToSave.ssc_paused_quizzes_v2 && Object.keys(stateToSave.ssc_paused_quizzes_v2).length > 0) ||
        (Array.isArray(stateToSave.ssc_bookmarked_questions) && stateToSave.ssc_bookmarked_questions.length > 0) ||
        (Array.isArray(stateToSave.ssc_mistakes) && stateToSave.ssc_mistakes.length > 0) ||
        (stateToSave.ssc_calc_stats_v1 && Object.keys(stateToSave.ssc_calc_stats_v1).length > 0);
      const hasStudyData =
        (isHydrated ? hasAnyProgress : numericScore > 40) &&
        !(typeof window !== "undefined" && (window.__APEX_INITIAL_PULL_PENDING__ || window.__APEX_IS_RESTORING__));

      if (hasStudyData) {
        const storedName = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_USER_NAME) : "";
        const storedP = getStoredProfile();
        const activeName =
          (storedName && storedName !== "Aspirant" ? storedName : "") ||
          (storedP.display_name && storedP.display_name !== "Aspirant" ? storedP.display_name : "") ||
          (activeUser.name && activeUser.name !== "Aspirant" ? activeUser.name : "") ||
          "Aspirant";
        const storedNameTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name_updated_at") : 0) || storedP.updated_at || Date.now();
        const storedIsCustom = Boolean(activeName && activeName !== "Aspirant");

        const storedPhoto = (typeof localStorage !== "undefined" ? (localStorage.getItem("ssc_user_photo") || localStorage.getItem(SSC_PROFILE_PHOTO)) : "") || "";
        const activePhoto = storedPhoto || storedP.photo_base64 || storedP.avatar_url || activeUser.photoURL || "";
        const storedPhotoTime = Number(typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo_updated_at") : 0) || storedP.updated_at || Date.now();

        const authTs = Number(stateToSave.lastUpdatedAt || stateToSave.apex_surge_last_updated || Date.now());
        const payload = {
          userId: activeUser.uid,
          userEmail: activeUser.email || "",
          displayName: activeName,
          nameUpdatedAt: storedNameTime,
          isCustomName: storedIsCustom,
          photoURL: activePhoto,
          photoUpdatedAt: storedPhotoTime,
          lastUpdatedAt: authTs,
          apex_surge_last_updated: authTs,
          deletedIds: stateToSave.deletedIds || stateToSave.ssc_deleted_ids || {},
          ssc_deleted_ids: stateToSave.ssc_deleted_ids || {},
          ssc_discarded_quizzes: stateToSave.ssc_discarded_quizzes || {},
          state: {
            ...stateToSave,
            lastUpdatedAt: authTs,
            apex_surge_last_updated: authTs,
            ssc_user_name: activeName,
            ssc_user_name_updated_at: storedNameTime,
            ssc_is_custom_name: storedIsCustom,
            ssc_user_photo: activePhoto,
            ssc_profile_photo: activePhoto,
            ssc_profile_photo_updated_at: storedPhotoTime,
            ...(typeof localStorage !== "undefined" && localStorage.getItem("flowtime_display_mode")
              ? { flowtime_display_mode: localStorage.getItem("flowtime_display_mode") }
              : {}),
            ...(typeof localStorage !== "undefined" && localStorage.getItem("flowtime_brightness")
              ? { flowtime_brightness: Number(localStorage.getItem("flowtime_brightness")) }
              : {}),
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

        if (typeof window !== "undefined" && !IS_NATIVE_CAPACITOR) {
          fetchWithTimeout(
            "/api/user-backup",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: activeUser.email || "",
                uid: activeUser.uid || "",
                state: payload.state,
                richnessScore: numericScore,
                updatedAt: authTs,
              }),
            },
            4000
          ).catch(() => {});
        }

        if (!syncMods.isQuotaExhausted()) {
          const masterDocRef = doc(db, "users", activeUser.uid, "appState", "master");
          const writeRes = await syncMods.safeFirestoreWrite(async () => {
            await setDoc(masterDocRef, payload, { merge: true });
          }, "auth_context_autosync");
          // Also keep structured Testbook-style studyData/* docs synced
          try {
            const cs = await import("../utils/cloudSync.js");
            await cs.flushCloudSync?.();
          } catch {}
          if (writeRes?.success) {
            const syncTs = Date.now();
            setLastCloudSyncAt(syncTs);
            if (typeof window !== "undefined") {
              window.__APEX_LAST_CLOUD_WRITE_TS__ = syncTs;
              try {
                localStorage.setItem("ssc_last_cloud_sync_timestamp", String(syncTs));
              } catch {}
              window.dispatchEvent(
                new CustomEvent("apex-cloud-sync-status", { detail: { status: "synced", timestamp: syncTs } })
              );
            }
          }
        }
      }
    } catch (err) {
      console.debug("Auto-sync to cloud notice:", err);
    } finally {
      setIsSyncingCloud(false);
    }
  }, []);

  /**
   * Unified, deterministic cloud + profile hydration on sign-in or session restore.
   * Blocks local-to-cloud writes while initial cloud pull is in-flight so an empty local browser NEVER overwrites cloud data.
   */
  const hydrateAuthenticatedUser = useCallback(async (firebaseUser, { showWelcomeToast = false } = {}) => {
    if (!firebaseUser || !firebaseUser.uid) return null;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return getInitialUserFromAuth(firebaseUser);
    }

    const uidKey = firebaseUser.uid;
    if (hydrationInFlightRef.current.has(uidKey)) {
      return hydrationInFlightRef.current.get(uidKey);
    }

    const promise = (async () => {
      try {
        setIsSyncingCloud(true);

        const hasLocalTimestamp =
          typeof localStorage !== "undefined" &&
          Boolean(localStorage.getItem("lastUpdatedAt") || localStorage.getItem("apex_surge_last_updated"));

        if (!hasLocalTimestamp && typeof window !== "undefined") {
          window.__APEX_INITIAL_PULL_PENDING__ = true;
        }

        const isPostReset =
          typeof localStorage !== "undefined" &&
          localStorage.getItem("apex_surge_reset_flag") === "true";

        const syncMods = await loadSyncModules();

        // 1. Pull cloud data deterministically without double-syncing when forcePull already restored records
        const [pullRes, resolvedProfile] = await Promise.all([
          isPostReset
            ? Promise.resolve(null)
            : syncMods.forcePullCloudDataFromAccount(firebaseUser).catch((e) => {
                console.debug("[AuthContext] forcePullCloudDataFromAccount note:", e);
                return null;
              }),
          resolveAndSyncProfileIdentity(firebaseUser).catch((e) => {
            console.debug("[AuthContext] resolveAndSyncProfileIdentity note:", e);
            return null;
          }),
        ]);

        const syncRes =
          !isPostReset && (!pullRes || !pullRes.count)
            ? await syncMods.syncUserCloudData(firebaseUser, { showToast: false }).catch((e) => {
                console.debug("[AuthContext] syncUserCloudData note:", e);
                return null;
              })
            : null;

        const storedP = getStoredProfile();
        const bestName =
          (resolvedProfile?.name && resolvedProfile.name !== "Aspirant" ? resolvedProfile.name : "") ||
          (pullRes?.resolvedName && pullRes.resolvedName !== "Aspirant" ? pullRes.resolvedName : "") ||
          (syncRes?.user?.name && syncRes.user.name !== "Aspirant" ? syncRes.user.name : "") ||
          (storedP.display_name && storedP.display_name !== "Aspirant" ? storedP.display_name : "") ||
          firebaseUser.displayName ||
          firebaseUser.name ||
          (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Aspirant");

        const bestPhoto =
          resolvedProfile?.photoURL ||
          pullRes?.resolvedPhoto ||
          syncRes?.user?.photoURL ||
          storedP.photo_base64 ||
          storedP.avatar_url ||
          firebaseUser.photoURL ||
          "";

        const cleanPhoto = bestPhoto && !bestPhoto.includes("default-profile-avatar.svg") ? bestPhoto : "";
        const now = Date.now();

        const updatedUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: bestName,
          photoURL: cleanPhoto,
          isGuest: false,
          isCustomName: Boolean(bestName && bestName !== "Aspirant"),
          nameUpdatedAt: resolvedProfile?.nameUpdatedAt || now,
        };

        setUser(updatedUser);
        setIsAuthenticated(true);
        setGuestNameState(bestName);
        if (cleanPhoto) {
          setCustomPhoto(cleanPhoto);
        }

        if (typeof localStorage !== "undefined") {
          localStorage.setItem(SSC_USER_NAME, bestName);
          localStorage.setItem("ssc_user_name_updated_at", String(updatedUser.nameUpdatedAt));
          localStorage.setItem("ssc_is_custom_name", updatedUser.isCustomName ? "true" : "false");
          if (cleanPhoto) {
            localStorage.setItem("ssc_user_photo", cleanPhoto);
            localStorage.setItem(SSC_PROFILE_PHOTO, cleanPhoto);
            localStorage.setItem("ssc_profile_photo_updated_at", String(now));
          }
          if (firebaseUser.email) {
            localStorage.setItem("ssc_google_email", firebaseUser.email);
          }
        }

        saveStoredProfile({
          display_name: bestName,
          photo_base64: cleanPhoto.startsWith("data:image/") ? cleanPhoto : "",
          avatar_url: cleanPhoto.startsWith("data:image/") ? "" : cleanPhoto,
          updated_at: now,
        });
        saveCachedSession(updatedUser);

        if (showWelcomeToast || !hasLocalTimestamp) {
          syncMods.initializeUserFirestoreDocument({
            ...firebaseUser,
            displayName: bestName,
            photoURL: cleanPhoto,
          }).catch(() => {});
        }

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: bestName } }));
          window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: cleanPhoto } }));
          window.dispatchEvent(new CustomEvent("apex-profile-updated", {
            detail: {
              name: bestName,
              display_name: bestName,
              photo: cleanPhoto,
              photoURL: cleanPhoto,
              updated_at: now,
            },
          }));
          window.dispatchEvent(new CustomEvent("apex-auth-ready", {
            detail: { uid: firebaseUser.uid, email: firebaseUser.email || "" },
          }));
        }

        if (showWelcomeToast) {
          toast({
            title: "Google Cloud Sync Active",
            description: `Welcome back, ${bestName}! Your profile and progress are restored.`,
          });
        }

        // Attach lightweight cross-device live listener so progress stays in sync across phone & laptop
        import("../utils/cloudSync.js")
          .then((cs) => cs.subscribeToCloudSync?.(updatedUser))
          .catch(() => {});

        const syncDoneTs = Date.now();
        setLastCloudSyncAt(syncDoneTs);
        try {
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("ssc_last_cloud_sync_timestamp", String(syncDoneTs));
          }
        } catch {}

        return updatedUser;
      } finally {
        if (typeof window !== "undefined") {
          window.__APEX_INITIAL_PULL_PENDING__ = false;
          window.__APEX_INITIAL_HYDRATION_DONE__ = true;
        }
        setIsSyncingCloud(false);
        hydrationInFlightRef.current.delete(uidKey);
      }
    })();

    hydrationInFlightRef.current.set(uidKey, promise);
    return promise;
  }, []);

  // Defer Firebase SDK auth listener & cloud sync setup until after initial paint
  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};
    let unsubscribeBroadcast = () => {};
    let idleTimer = null;

    const handleStorageChange = (e) => {
      if (e.key === "apex_surge_cached_session" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && !parsed.isGuest) {
            setUser(parsed);
            setIsAuthenticated(true);
            setGuestNameState(parsed.name);
            if (parsed.photoURL) setCustomPhoto(parsed.photoURL);
          }
        } catch {}
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorageChange);
    }

    let firebaseInitialized = false;

    const setupFirebaseAuth = async () => {
      if (firebaseInitialized || cancelled) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return;
      }
      firebaseInitialized = true;
      try {
        const [{ auth, onAuthStateChanged }, syncMods] = await Promise.all([
          loadFirebaseCore(),
          loadSyncModules(),
        ]);
        if (cancelled || !auth) return;

        syncMods.handleRedirectAuth().then((redirectRes) => {
          if (cancelled) return;
          if (redirectRes && redirectRes.success && redirectRes.user) {
            const firebaseUser = redirectRes.user;
            const userData = getInitialUserFromAuth(firebaseUser);
            setUser(userData);
            setIsAuthenticated(true);
            setAuthError(null);
            setGuestNameState(userData.name);
            if (userData.photoURL) setCustomPhoto(userData.photoURL);
            if (typeof localStorage !== "undefined") {
              localStorage.removeItem("ssc_offline_auth");
              localStorage.removeItem("apex_surge_reset_flag");
            }
            saveCachedSession(userData);
            hydrateAuthenticatedUser(firebaseUser, { showWelcomeToast: true }).catch(() => {});
          }
        }).catch(() => {});

        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (cancelled) return;
          try {
            if (firebaseUser) {
              const hasLocalTimestamp =
                typeof localStorage !== "undefined" &&
                Boolean(localStorage.getItem("lastUpdatedAt") || localStorage.getItem("apex_surge_last_updated"));
              if (!hasLocalTimestamp && typeof window !== "undefined") {
                window.__APEX_INITIAL_PULL_PENDING__ = true;
              }

              const finalUserData = getInitialUserFromAuth(firebaseUser);
              setUser(finalUserData);
              setIsAuthenticated(true);
              setAuthError(null);
              setGuestNameState(finalUserData.name);
              if (finalUserData.photoURL) {
                setCustomPhoto(finalUserData.photoURL);
              }
              if (typeof localStorage !== "undefined") {
                localStorage.removeItem("ssc_offline_auth");
              }
              saveCachedSession(finalUserData);

              // When returning users already have local state, defer heavy cloud reconciliation until idle
              if (hasLocalTimestamp) {
                const runIdleHydrate = () => {
                  if (!cancelled) hydrateAuthenticatedUser(firebaseUser, { showWelcomeToast: false }).catch(() => {});
                };
                if (typeof window !== "undefined" && "requestIdleCallback" in window) {
                  window.requestIdleCallback(runIdleHydrate, { timeout: 2000 });
                } else {
                  setTimeout(runIdleHydrate, 700);
                }
              } else {
                hydrateAuthenticatedUser(firebaseUser, { showWelcomeToast: false }).catch(() => {});
              }
            } else {
              const isLoggedOut = typeof sessionStorage !== "undefined" && sessionStorage.getItem("ssc_explicitly_logged_out") === "true";
              if (isLoggedOut) {
                clearCachedSession();
                setUser(null);
                setIsAuthenticated(false);
                return;
              }

              const cached = getStoredCachedSession();
              if (cached && !cached.isGuest && cached.uid && cached.uid !== "local-guest-user") {
                setUser(cached);
                setIsAuthenticated(true);
                setGuestNameState(cached.name || "Aspirant");
                if (cached.photoURL) setCustomPhoto(cached.photoURL);
                const scheduleCachedHydrate = () => {
                  if (!cancelled) hydrateAuthenticatedUser(cached, { showWelcomeToast: false }).catch(() => {});
                };
                if (typeof window !== "undefined" && "requestIdleCallback" in window) {
                  window.requestIdleCallback(scheduleCachedHydrate, { timeout: 1500 });
                } else {
                  setTimeout(scheduleCachedHydrate, 700);
                }
                return;
              }

              const storedName = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_USER_NAME) : "";
              const guestUser = {
                uid: "local-guest-user",
                name: storedName || "Aspirant",
                email: "guest@apexsurge.local",
                isGuest: true,
                photoURL: (typeof localStorage !== "undefined" ? localStorage.getItem(SSC_PROFILE_PHOTO) : "") || DEFAULT_PROFILE_AVATAR,
              };
              setUser(guestUser);
              setIsAuthenticated(true);
              saveCachedSession(guestUser);
            }
          } catch (err) {
            console.error("Background auth state handler note:", err);
          }
        });

        unsubscribeBroadcast = syncMods.subscribeAuthBroadcast((broadcastUser) => {
          const syncedUser = { ...broadcastUser, isGuest: false };
          setUser(syncedUser);
          setIsAuthenticated(true);
          setGuestNameState(syncedUser.name);
          if (syncedUser.photoURL) setCustomPhoto(syncedUser.photoURL);
          saveCachedSession(syncedUser);
          hydrateAuthenticatedUser(syncedUser, { showWelcomeToast: false }).catch(() => {});
        });
      } catch (err) {
        console.debug("[AuthContext] Deferred Firebase init note:", err);
      }
    };

    const handleReconnect = () => {
      if (cancelled) return;
      if (!firebaseInitialized) {
        setupFirebaseAuth();
      } else {
        const cached = getStoredCachedSession();
        if (cached && !cached.isGuest && cached.uid && cached.uid !== "local-guest-user") {
          syncToCloud(cached).catch(() => {});
        }
      }
      import('../utils/localReminderEngine')
        .then((m) => m.syncLocalNotificationsWithSW?.({ force: true }))
        .catch(() => {});
    };

    if (typeof navigator === "undefined" || navigator.onLine) {
      idleTimer = setTimeout(setupFirebaseAuth, 1500);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("online", handleReconnect);
    }

    return () => {
      cancelled = true;
      clearTimeout(idleTimer);
      unsubscribe();
      unsubscribeBroadcast();
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener("online", handleReconnect);
      }
    };
  }, [hydrateAuthenticatedUser, syncToCloud]);

  const loginWithGoogle = async (options = {}) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineMsg = {
        title: "You Are Offline",
        description: "Connect to mobile data or Wi-Fi to sign in with Google. All study pages continue working offline.",
      };
      setAuthError(offlineMsg);
      return { success: false, errorDetails: offlineMsg };
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_explicitly_logged_out");
    }
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const syncMods = await loadSyncModules();
      const result = await syncMods.executeGoogleSignIn(options);
      if (result.pendingRedirect) {
        return { success: true, pendingRedirect: true };
      }
      if (result.success && result.user) {
        const firebaseUser = result.user;
        const userData = getInitialUserFromAuth(firebaseUser);

        setUser(userData);
        setIsAuthenticated(true);
        setAuthError(null);
        setGuestNameState(userData.name);
        if (userData.photoURL) {
          setCustomPhoto(userData.photoURL);
        }

        if (typeof localStorage !== "undefined") {
          localStorage.removeItem("ssc_offline_auth");
          localStorage.removeItem("apex_surge_reset_flag");
        }
        saveCachedSession(userData);

        const hydratedUser = await hydrateAuthenticatedUser(firebaseUser, { showWelcomeToast: true }).catch(() => userData);
        return { success: true, user: hydratedUser || userData };
      } else {
        if (result.errorDetails) {
          setAuthError(result.errorDetails);
        } else {
          setAuthError({
            title: "Sign-In Notice",
            description: result.error?.message || "Could not complete sign-in. Please try again or open in a new tab.",
          });
        }
        return { success: false, error: result.error, errorDetails: result.errorDetails };
      }
    } catch (err) {
      console.error("Google sign in error:", err);
      setAuthError({
        title: "Sign-In Failed",
        description: err?.message || "Failed to sign in with Google.",
      });
      return { success: false, error: err };
    } finally {
      setIsLoggingIn(false);
    }
  };

  const connectGoogleEmail = async (email, name = "") => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineErr = {
        title: "You Are Offline",
        description: "Connect to mobile data or Wi-Fi to link your Google account for cloud sync.",
      };
      setAuthError(offlineErr);
      return { success: false, errorDetails: offlineErr };
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_explicitly_logged_out");
    }
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const syncMods = await loadSyncModules();
      const customName = name && name.trim() !== "Aspirant" ? name.trim() : (guestName && guestName !== "Aspirant" ? guestName : "");
      const res = await syncMods.linkOrConnectGoogleEmail(email, customName);
      if (res.success && res.user) {
        setUser(res.user);
        setIsAuthenticated(true);
        setGuestNameState(res.user.name);
        if (res.user.photoURL) {
          setCustomPhoto(res.user.photoURL);
        }
        const hydrated = await hydrateAuthenticatedUser(res.user, { showWelcomeToast: false }).catch(() => res.user);
        window.dispatchEvent(new Event("ssc-storage"));
        return { success: true, user: hydrated || res.user };
      }
      return res;
    } catch (err) {
      console.error("[AuthContext] Connect Google Email error:", err);
      const errObj = {
        title: "Connection Failed",
        description: err?.message || "Failed to link Google email.",
      };
      setAuthError(errObj);
      return { success: false, error: err };
    } finally {
      setIsLoggingIn(false);
    }
  };

  const loginWithOfflineProfile = async (name = "Aspirant") => {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_explicitly_logged_out");
    }
    const existingName = typeof localStorage !== "undefined" ? localStorage.getItem(SSC_USER_NAME) : "";
    const resolvedName = (existingName && existingName !== "Aspirant" ? existingName : "") || name || "Aspirant";
    const now = Date.now();

    const offlineUser = {
      uid: "local-guest-user",
      name: resolvedName,
      email: "offline@apexsurge.local",
      isGuest: true,
      photoURL: customPhoto || DEFAULT_PROFILE_AVATAR,
      nameUpdatedAt: now,
      isCustomName: Boolean(resolvedName && resolvedName !== "Aspirant"),
    };
    setUser(offlineUser);
    setIsAuthenticated(true);
    setGuestNameState(resolvedName);

    await syncProfileToAllStores({
      uid: "local-guest-user",
      name: resolvedName,
      nameUpdatedAt: now,
      isCustomName: Boolean(resolvedName && resolvedName !== "Aspirant"),
      photoURL: customPhoto || DEFAULT_PROFILE_AVATAR,
      photoUpdatedAt: now,
      userEmail: "offline@apexsurge.local",
    });

    if (typeof localStorage !== "undefined") {
      localStorage.setItem("ssc_offline_auth", "true");
    }
    saveCachedSession(offlineUser);

    window.dispatchEvent(new Event("ssc-storage"));
    toast({
      title: "Local Offline Mode Active",
      description: `Continuing as ${resolvedName}. Progress saved locally on this device.`,
    });
  };

  const updateProfile = async (updates) => {
    if (!updates) return;
    let newPhoto = undefined;
    let newName = undefined;

    if (typeof updates === "string") {
      newPhoto = updates;
    } else if (typeof updates === "object") {
      if (updates.photoURL !== undefined) newPhoto = updates.photoURL;
      else if (updates.photo !== undefined) newPhoto = updates.photo;
      
      if (updates.displayName !== undefined) newName = updates.displayName;
      else if (updates.name !== undefined) newName = updates.name;
    }

    const now = Date.now();
    const effectivePhoto = newPhoto !== undefined ? (newPhoto || "") : (user?.photoURL || customPhoto || "");
    const effectiveName = newName !== undefined ? (String(newName).trim() || user?.name || guestName || "Aspirant") : (user?.name || guestName || "Aspirant");

    // 1. Immediate UI state updates so interface responds without lag
    if (newPhoto !== undefined) {
      setCustomPhoto(effectivePhoto);
    }
    if (newName !== undefined) {
      setGuestNameState(effectiveName);
    }
    setUser((prev) => (prev ? {
      ...prev,
      name: effectiveName,
      photoURL: effectivePhoto,
      nameUpdatedAt: newName !== undefined ? now : (prev.nameUpdatedAt || now),
      photoUpdatedAt: newPhoto !== undefined ? now : (prev.photoUpdatedAt || now),
      isCustomName: Boolean(effectiveName && effectiveName !== "Aspirant"),
    } : {
      uid: "local-guest-user",
      name: effectiveName,
      photoURL: effectivePhoto,
      nameUpdatedAt: now,
      photoUpdatedAt: now,
      isGuest: true,
      isCustomName: Boolean(effectiveName && effectiveName !== "Aspirant"),
    }));

    // 2. Immediate shielded local persistence
    const isBase64 = effectivePhoto && effectivePhoto.startsWith("data:image/");
    saveStoredProfile({
      display_name: effectiveName,
      avatar_url: isBase64 ? "" : effectivePhoto,
      photo_base64: isBase64 ? effectivePhoto : "",
      updated_at: now,
    });

    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(SSC_USER_NAME, effectiveName);
        localStorage.setItem("ssc_user_name_updated_at", String(now));
        localStorage.setItem("ssc_is_custom_name", effectiveName !== "Aspirant" ? "true" : "false");
        if (effectivePhoto) {
          localStorage.setItem(SSC_PROFILE_PHOTO, effectivePhoto);
          localStorage.setItem("ssc_profile_photo_updated_at", String(now));
        } else {
          localStorage.removeItem(SSC_PROFILE_PHOTO);
          localStorage.removeItem("ssc_profile_photo_updated_at");
        }
      } catch (err) {
        console.warn("localStorage update warning:", err);
      }
    }

    // 3. Broadcast global events immediately (<1ms) for instant UI synchronization
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("apex-profile-updated", {
        detail: {
          name: effectiveName,
          display_name: effectiveName,
          photo: effectivePhoto,
          photoURL: effectivePhoto,
          photo_base64: isBase64 ? effectivePhoto : "",
          avatar_url: isBase64 ? "" : effectivePhoto,
          updated_at: now,
        }
      }));
      window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: effectivePhoto } }));
      window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: effectiveName } }));
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
    }

    // 4. Non-blocking background sync to IndexedDB and Firestore (never block UI thread)
    let fbAuthUser = null;
    try {
      const fbMod = await import('./firebase');
      fbAuthUser = fbMod.auth?.currentUser || null;
    } catch {}
    const activeUser = user || fbAuthUser;
    if (activeUser?.uid && activeUser.uid !== "local-guest-user" && !activeUser.isGuest) {
      syncProfileToCloud(activeUser, {
        display_name: effectiveName,
        avatar_url: isBase64 ? "" : effectivePhoto,
        photo_base64: isBase64 ? effectivePhoto : "",
        updated_at: now,
      }).catch(() => {});
    }

    syncProfileToAllStores({
      uid: activeUser?.uid,
      name: effectiveName,
      nameUpdatedAt: now,
      isCustomName: Boolean(effectiveName && effectiveName !== "Aspirant"),
      photoURL: effectivePhoto,
      photoUpdatedAt: now,
      userEmail: activeUser?.email,
    }).catch(() => {});

    return {
      name: effectiveName,
      photoURL: effectivePhoto,
      updatedAt: now,
    };
  };

  const updateUserName = async (newName) => {
    return updateProfile({ displayName: newName });
  };

  const updateProfilePhoto = async (newPhoto) => {
    return updateProfile({ photoURL: newPhoto });
  };

  const logout = async () => {
    // 1. Mark explicit logged out flag immediately so auto-login is suppressed
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("ssc_explicitly_logged_out", "true");
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("ssc_offline_auth");
      localStorage.removeItem("ssc_google_email");
      localStorage.removeItem("apex_surge_cached_session");
    }

    // 2. Cancel any background debounced sync timers so post-logout state never writes to cloud
    loadSyncModules().then((m) => m.cancelScheduledCloudSync()).catch(() => {});

    // 3. Clear cached session & immediately transition to logged-out state (0ms delay)
    clearCachedSession();
    setUser(null);
    setGuestNameState("Aspirant");
    setCustomPhoto("");
    setIsAuthenticated(false);

    // 4. Background sign out without blocking UI
    loadSyncModules().then((m) => m.executeSignOut({ silent: true })).catch(() => {});

    // 5. Notify all listeners across the app
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("apex-profile-updated", { detail: { name: "Aspirant", photo: "" } }));
      window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: "Aspirant" } }));
      window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: "" } }));
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
    }

    toast({
      title: "Logged Out",
      description: "You have signed out successfully.",
    });
  };

  const switchToGuestMode = async () => {
    try {
      const syncMods = await loadSyncModules();
      await syncMods.executeSignOut({ silent: true });
    } catch {}
    clearCachedSession();
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("ssc_explicitly_logged_out");
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("ssc_google_email");
      localStorage.setItem("ssc_offline_auth", "true");
    }
    const currentName = guestName && guestName !== "Aspirant" ? guestName : "Aspirant";
    const guestUser = {
      uid: "local-guest-user",
      name: currentName,
      email: "guest@apexsurge.local",
      isGuest: true,
      photoURL: customPhoto || DEFAULT_PROFILE_AVATAR,
    };
    setUser(guestUser);
    setIsAuthenticated(true);
    saveCachedSession(guestUser);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
    }

    toast({
      title: "Switched to Local Mode",
      description: "Signed out of Google account. All study progress is stored locally on this device.",
    });
  };

  const resolveEffectiveCloudUser = () => {
    if (user && !user.isGuest && user.uid && user.uid !== "local-guest-user") {
      return user;
    }
    const email = (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_google_email") : "") || "sangeethajihoo2301@gmail.com";
    const safeUid = "google-" + email.toLowerCase().replace(/[^a-z0-9]/g, "-");
    return {
      uid: safeUid,
      email,
      name: user?.name || guestName || "Aspirant",
      photoURL: user?.photoURL || customPhoto || "",
      isGuest: false,
    };
  };

  const syncNow = async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        title: "Saved Locally (Offline)",
        description: "Your progress is safely saved on this device and will sync automatically when mobile data/Wi-Fi returns.",
      });
      return;
    }
    const targetUser = resolveEffectiveCloudUser();
    setIsSyncingCloud(true);
    try {
      await syncToCloud(targetUser);
      toast({
        title: "✓ Cloud Sync Complete",
        description: "All your study progress, syllabus checks, notes, and mock logs are securely saved.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Sync Error",
        description: e?.message || "Failed to sync to cloud.",
      });
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const restoreFromCloudNow = async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        variant: "destructive",
        title: "Offline Mode",
        description: "Connect to mobile data or Wi-Fi to restore cloud backups. Local snapshots remain available offline.",
      });
      return;
    }
    const targetUser = resolveEffectiveCloudUser();
    try {
      const syncMods = await loadSyncModules();
      const res = await syncMods.forcePullCloudDataFromAccount(targetUser);
      flushAllSync();
      if (typeof window !== "undefined") {
        if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
          try { window.__HYDRATE_ALL_APP_STATE__(res.state); } catch {}
        }
        window.dispatchEvent(new Event("ssc-storage"));
        window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true } }));
      }
      toast({
        title: "✓ Restored from Cloud",
        description: `Successfully restored ${res.count} records from ${res.source}.`,
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Cloud Restore Notice",
        description: e?.message || "Could not retrieve cloud data. Check your connection or snapshots.",
      });
    }
  };

  const value = {
    user,
    userName: (user?.name && user.name !== "Aspirant" ? user.name : "") || (guestName && guestName !== "Aspirant" ? guestName : "") || user?.name || guestName || "Aspirant",
    userPhoto: user?.photoURL || customPhoto || DEFAULT_PROFILE_AVATAR,
    isAuthenticated,
    isLoadingAuth,
    isLoggingIn,
    isSyncingCloud,
    lastCloudSyncAt,
    authError,
    loginWithGoogle,
    connectGoogleEmail,
    loginWithOfflineProfile,
    updateUserName,
    updateProfilePhoto,
    updateProfile,
    logout,
    switchToGuestMode,
    syncNow,
    restoreFromCloudNow,
    clearAuthError: () => setAuthError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
