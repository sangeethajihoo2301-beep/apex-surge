import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  LogOut,
  Save,
  X,
  Edit3,
  Check,
  Camera,
  Trash2,
  RefreshCw,
  Cloud,
  CloudDownload,
  CloudUpload,
  History,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  ShieldCheck,
  Upload,
  Download,
  FileJson,
  Loader2,
  ExternalLink,
  Copy,
  Plus,
  BellRing,
  Sliders,
  Sun,
  Moon,
  Eye,
  SunDim,
} from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/useTheme";
import { useToast } from "@/components/ui/use-toast";
import { isNativeCapacitorRuntime } from "@/lib/nativePlatform";
import { compressProfileImage } from "@/utils/imageCompressor";
import { getStoredProfile, saveStoredProfile } from "@/utils/profileStorage";
import { idbStore, batchWriteData, setBatchImmediate, flushAllSync } from "@/lib/StorageManager";
import { db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import {
  getLocalSnapshots,
  createLocalSnapshot,
  restoreLocalSnapshot,
  deleteLocalSnapshot,
  fetchCloudSnapshots,
  saveCloudSnapshot,
  downloadSnapshotAsJson,
} from "@/lib/LocalStorageVault";
import { buildCleanMasterBackup, buildCleanMasterBackupSync } from "@/lib/dataRescueCleaner";
import { processInstantBackupFile } from "@/lib/backupUploader";
import { forcePullCloudDataFromAccount } from "@/lib/cloudSyncManager";
import { executeCompleteAppReset, filterProgressOnly } from "@/lib/progressFilter";
import {
  triggerTestNotification,
  isAppNotificationsEnabled,
  setAppNotificationsEnabled,
  isGoalRemindersEnabled,
  setGoalRemindersEnabled,
  requestNotificationPermission,
  registerServiceWorker,
} from "@/lib/notifications";

const fetchBackupSnapshots = async (userId) => {
  return await fetchCloudSnapshots(userId);
};

const restoreSpecificBackup = async (snapId, userId) => {
  try {
    // 1. Check local snapshots
    const localSnaps = await getLocalSnapshots();
    const localTarget = localSnaps.find(s => s.id === snapId);
    if (localTarget) {
      return await restoreLocalSnapshot(snapId);
    }

    // 2. Check cloud snapshots
    const cloudSnaps = await fetchCloudSnapshots(userId);
    const cloudTarget = cloudSnaps.find(s => s.id === snapId);
    if (cloudTarget && cloudTarget.data) {
      const rawData = cloudTarget.data.raw || cloudTarget.data.cleanedData || cloudTarget.data.state || cloudTarget.data;
      const filtered = filterProgressOnly(rawData);
      setBatchImmediate(filtered);
      flushAllSync();
      const count = await batchWriteData(filtered);
      if (typeof window !== "undefined") {
        if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
          try { window.__HYDRATE_ALL_APP_STATE__(filtered); } catch {}
        }
        window.dispatchEvent(new Event("ssc-storage"));
        window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true } }));
      }
      return { count };
    }

    return await restoreLocalSnapshot(snapId);
  } catch (err) {
    throw new Error(err?.message || "Could not restore snapshot");
  }
};


const PRESET_AVATARS = [
  { id: "scholar", name: "Scholar", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Scholar&backgroundColor=b6e3f4,c0aede,d1d4f9" },
  { id: "topper", name: "Topper", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Topper&backgroundColor=ffd5dc,ffdfbf,ffd5dc" },
  { id: "champion", name: "Champion", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Champion&backgroundColor=c0aede,d1d4f9" },
  { id: "focus", name: "Focus Zen", url: "https://api.dicebear.com/7.x/bottts/svg?seed=FocusZen&backgroundColor=b6e3f4,ffd5dc" },
  { id: "speedrunner", name: "Speedrunner", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Speedrunner&backgroundColor=ffdfbf,ffd5dc" },
  { id: "nightowl", name: "Night Owl", url: "https://api.dicebear.com/7.x/bottts/svg?seed=NightOwl&backgroundColor=c0aede,b6e3f4" },
  { id: "detective", name: "Analyzer", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Analyzer&backgroundColor=d1d4f9,c0aede" },
  { id: "strategist", name: "Strategist", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Strategist&backgroundColor=ffd5dc,b6e3f4" },
];

export function ProfileModal({ open, onClose, onOpenSettings }) {
  const {
    user,
    userName,
    userPhoto,
    logout,
    switchToGuestMode: _switchToGuestMode,
    updateUserName,
    updateProfilePhoto,
    updateProfile,
    loginWithGoogle,
    connectGoogleEmail,
    syncNow,
    isSyncingCloud,
    restoreFromCloudNow: _restoreFromCloudNow,
    isLoggingIn,
    authError,
    clearAuthError,
  } = useAuth();
  const { toast } = useToast();
  const { displayMode, brightness, setDisplayMode, setBrightness } = useTheme();
  const [showDisplayPanel, setShowDisplayPanel] = useState(false);

  const isInIframe = typeof window !== "undefined" && window.self !== window.top;
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState(() => (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_google_email") || "" : ""));
  const [isConnectingEmail, setIsConnectingEmail] = useState(false);
  const [showEmailConnect, setShowEmailConnect] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsSigningInGoogle(true);
    if (clearAuthError) clearAuthError();
    try {
      const res = await loginWithGoogle();
      if (res && !res.success) {
        if (isInIframe) {
          setShowEmailConnect(true);
        }
        const errDetail = res.errorDetails;
        toast({
          variant: "destructive",
          title: errDetail?.title || "Sign-In Handshake Blocked",
          description: errDetail?.description || "Iframe security prevented the OAuth popup handshake. Open in a new tab or connect with your Google email.",
        });
      }
    } catch (err) {
      console.error("Sign-in error in ProfileModal:", err);
      toast({
        variant: "destructive",
        title: "Sign-In Error",
        description: err?.message || "Failed to sign in with Google.",
      });
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleOpenInNewTab = () => {
    toast({
      title: "Opened in New Tab",
      description: "Sign in in the new tab; this window will automatically sync once signed in!",
    });
  };

  const handleConnectEmail = async (e) => {
    e?.preventDefault();
    if (!googleEmailInput || !googleEmailInput.includes("@")) {
      toast({
        variant: "destructive",
        title: "Valid Email Required",
        description: "Please enter your Google account email address.",
      });
      return;
    }
    setIsConnectingEmail(true);
    try {
      const res = await connectGoogleEmail(googleEmailInput.trim(), currentName);
      if (res.success) {
        setShowEmailConnect(false);
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: err?.message || "Failed to link Google account email.",
      });
    } finally {
      setIsConnectingEmail(false);
    }
  };

  const resolveEffectiveDisplayName = () => {
    const p = getStoredProfile();
    const customStored = p.display_name && p.display_name !== "Aspirant" ? p.display_name : "";
    const lsName = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "";
    const customLs = lsName && lsName !== "Aspirant" ? lsName : "";
    return (
      (user?.name && user.name !== "Aspirant" ? user.name : "") ||
      (userName && userName !== "Aspirant" ? userName : "") ||
      customStored ||
      customLs ||
      user?.name ||
      userName ||
      "Aspirant"
    );
  };

  const resolveEffectivePhoto = () => {
    const p = getStoredProfile();
    const rawP =
      p.photo_base64 ||
      p.avatar_url ||
      user?.photoURL ||
      userPhoto ||
      (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") : "") ||
      "";
    return rawP.includes("default-profile-avatar.svg") ? "" : rawP;
  };

  const currentName = resolveEffectiveDisplayName();
  const [tempPhoto, setTempPhoto] = useState(() => resolveEffectivePhoto());
  const [tempName, setTempName] = useState(() => resolveEffectiveDisplayName());

  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [photoCleared, setPhotoCleared] = useState(false);

  const currentPhoto = photoCleared
    ? ""
    : tempPhoto || (user?.photoURL && !user.photoURL.includes("default-profile-avatar.svg") ? user.photoURL : "") || (userPhoto && !userPhoto.includes("default-profile-avatar.svg") ? userPhoto : "") || "";
  const [avatarImgError, setAvatarImgError] = useState(false);
  useEffect(() => {
    setAvatarImgError(false);
  }, [currentPhoto]);
  const [isEditingName, setIsEditingName] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState("");
  const fileInputRef = useRef(null);
  const backupFileInputRef = useRef(null);

  // Maintenance reset state
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [isRestoringCloud, setIsRestoringCloud] = useState(false);

  // Time-Machine Version History Snapshots state
  const [snapshots, setSnapshots] = useState([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
  const [showVersionListModal, setShowVersionListModal] = useState(false);
  const [modalRestoringId, setModalRestoringId] = useState("");

  // Local Time Machine Version History state (100% Local Storage)
  const [localSnapshots, setLocalSnapshots] = useState([]);
  const [loadingLocalSnaps, setLoadingLocalSnaps] = useState(false);
  const [appNotifEnabled, setAppNotifEnabled] = useState(() => isAppNotificationsEnabled());
  const [goalRemindersEnabledState, setGoalRemindersEnabledState] = useState(() => isGoalRemindersEnabled());
  const [notifPermStatus, setNotifPermStatus] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );

  const handleToggleAppNotif = () => {
    const next = !appNotifEnabled;
    setAppNotifEnabled(next);
    setAppNotificationsEnabled(next);
    if (next) {
      toast({
        title: "🔔 App Notifications ON",
        description: "Task alarms, sound chimes, and top banner notifications are active.",
      });
      if (isNativeCapacitorRuntime()) {
        import("@/lib/nativeAlarms")
          .then(async ({ scheduleAllNativeStudyAlarms, getNativeAlarmStatus }) => {
            await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true });
            const status = await getNativeAlarmStatus();
            if (status?.permission) setNotifPermStatus(status.permission);
          })
          .catch(() => {});
      } else {
        requestNotificationPermission()
          .then((perm) => setNotifPermStatus(perm))
          .catch(() => {});
        registerServiceWorker().catch(() => {});
      }
    } else {
      if (isNativeCapacitorRuntime()) {
        import("@/lib/nativeAlarms")
          .then(({ cancelAllNativeStudyAlarms }) => cancelAllNativeStudyAlarms())
          .catch(() => {});
      }
      toast({
        title: "🔕 App Notifications OFF",
        description: "Study reminders have been muted.",
      });
    }
  };

  const handleToggleGoalReminders = () => {
    const next = !goalRemindersEnabledState;
    setGoalRemindersEnabledState(next);
    setGoalRemindersEnabled(next);
    if (next) {
      setAppNotifEnabled(true);
      setAppNotificationsEnabled(true);
      if (isNativeCapacitorRuntime()) {
        import("@/lib/nativeAlarms")
          .then(async ({ scheduleAllNativeStudyAlarms, getNativeAlarmStatus }) => {
            await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true });
            const status = await getNativeAlarmStatus();
            if (status?.permission) setNotifPermStatus(status.permission);
          })
          .catch(() => {});
      } else {
        requestNotificationPermission()
          .then((perm) => setNotifPermStatus(perm))
          .catch(() => {});
        registerServiceWorker().catch(() => {});
      }
    } else if (isNativeCapacitorRuntime()) {
      import("@/lib/nativeAlarms")
        .then(({ scheduleAllNativeStudyAlarms }) => scheduleAllNativeStudyAlarms({ force: true }))
        .catch(() => {});
    }
    toast({
      title: next ? "🎯 Goal Reminders ON" : "Goal Reminders OFF",
      description: next
        ? "Daily scheduled goal slot reminders will alert you on time."
        : "Daily goal slot reminders muted.",
    });
  };

  const handleSendTestAlert = () => {
    setAppNotifEnabled(true);
    triggerTestNotification()
      .then((res) => {
        if (res?.permission) setNotifPermStatus(res.permission);
      })
      .catch(() => {});
  };

  // Backup Text Modal state
  const [showBackupTextModal, setShowBackupTextModal] = useState(false);
  const [backupJsonText, setBackupJsonText] = useState("");
  const [copyingBackup, setCopyingBackup] = useState(false);
  const [backupUrl, setBackupUrl] = useState(null);
  const [backupStats, setBackupStats] = useState(null);
  const [isPreparingBackup, setIsPreparingBackup] = useState(false);

  // Upload & Restore Animated Progress State
  const [uploadProgressState, setUploadProgressState] = useState({
    active: false,
    fileName: "",
    fileSize: "",
    percentage: 0,
    stage: "idle", // 'reading' | 'parsing' | 'restoring' | 'verifying' | 'completed' | 'error'
    statusMessage: "",
    currentItem: "",
    totalItems: 0,
    restoredItems: 0,
    errorMessage: "",
  });

  // Defer lightweight local snapshot read until after modal animation completes; only query Firestore snapshots when user requests
  useEffect(() => {
    if (!open) return;
    setAppNotifEnabled(isAppNotificationsEnabled());
    setGoalRemindersEnabledState(isGoalRemindersEnabled());
    if (isNativeCapacitorRuntime()) {
      import("@/lib/nativeAlarms")
        .then(({ getNativeAlarmStatus }) => getNativeAlarmStatus())
        .then((status) => {
          if (status?.permission) setNotifPermStatus(status.permission);
        })
        .catch(() => {});
    } else if (typeof Notification !== "undefined") {
      setNotifPermStatus(Notification.permission);
    }
    const timer = setTimeout(() => {
      loadLocalSnapshots(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [open]);

  const handleShowBackupText = async () => {
    try {
      const { cleanJson, stats } = await buildCleanMasterBackup();
      setBackupJsonText(cleanJson);
      setShowBackupTextModal(true);
      toast({
        title: "✓ Raw Backup Ready",
        description: `Generated clean JSON text (${stats.cleanMB || stats.cleanKB}).`,
      });
    } catch (err) {
      console.error("Backup text generation error:", err);
      toast({
        title: "Could not generate backup",
        description: err?.message || "Failed to load backup data.",
        variant: "destructive",
      });
    }
  };

  const handleCopyBackupText = async () => {
    try {
      await navigator.clipboard.writeText(backupJsonText);
      setCopyingBackup(true);
      toast({
        title: "✓ Copied to Clipboard!",
        description: "Backup JSON text successfully copied. You can paste and save it safely.",
      });
      setTimeout(() => setCopyingBackup(false), 2000);
    } catch {
      toast({
        title: "Copy Failed",
        description: "Could not copy to clipboard. Please select and copy manually.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadCleanBackup = async () => {
    // If URL is already pre-generated, trigger immediate instant download
    const filename = `apex_surge_backup_${new Date().toISOString().slice(0, 10)}.json`;

    let activeUrl = backupUrl;
    let currentStats = backupStats;

    if (!activeUrl) {
      try {
        const syncResult = buildCleanMasterBackupSync();
        const blob = new Blob([syncResult.cleanJson], { type: "application/json" });
        activeUrl = URL.createObjectURL(blob);
        currentStats = syncResult.stats;
        setBackupUrl(activeUrl);
        setBackupStats(currentStats);
      } catch {}
    }

    if (activeUrl) {
      const a = document.createElement("a");
      a.href = activeUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try { document.body.removeChild(a); } catch {}
      }, 300);

      toast({
        title: "✓ Backup File Ready & Downloaded!",
        description: `Study backup (${currentStats?.cleanMB || currentStats?.cleanKB || 'Lightweight'}) saved. You can also tap or long-press the green button below!`,
      });
      return;
    }

    setIsPreparingBackup(true);
    try {
      const { cleanJson, stats } = await buildCleanMasterBackup();
      const blob = new Blob([cleanJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      setBackupUrl(url);
      setBackupStats(stats);

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try { document.body.removeChild(a); } catch {}
      }, 300);

      toast({
        title: "✓ Backup File Ready & Downloaded!",
        description: `Clean study backup (${stats.cleanMB || stats.cleanKB}) is ready.`,
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Backup Download Error",
        description: e?.message || "Failed to create backup.",
      });
    } finally {
      setIsPreparingBackup(false);
    }
  };

  const processBackupDataRestoration = async (rawData, fileName = "Backup File", fileSize = "") => {
    try {
      if (!rawData || typeof rawData !== "object") {
        throw new Error("Invalid backup structure. Expected a JSON object with study keys.");
      }

      if (typeof window !== "undefined") {
        window.__APEX_IS_RESTORING__ = true;
      }

      const unwrapped = rawData.raw || rawData.cleanedData || rawData.state || rawData.data || rawData.payload || rawData;
      const filtered = filterProgressOnly(unwrapped);
      // Filter valid keys
      const entries = Object.entries(filtered).filter(
        ([_k, v]) => v !== undefined && v !== null
      );

      if (entries.length === 0) {
        if (typeof window !== "undefined") {
          window.__APEX_IS_RESTORING__ = false;
        }
        throw new Error("Backup file contains no study data keys to restore.");
      }

      const totalEntries = entries.length;

      // 1. Synchronously commit all entries to memoryCache & localStorage (0ms, zero data loss), then IndexedDB
      setBatchImmediate(filtered);
      await batchWriteData(filtered);

      // 2. Save master state in background (non-blocking)
      if (idbStore) {
        idbStore.setItem("apex_surge_master_active", filtered).catch(() => {});
      }
      createLocalSnapshot(`Restored from ${fileName || "Backup"}`, filtered).catch(() => {});

      // 4. If logged in, push cloud snapshot asynchronously without blocking
      if (user && !user.isGuest && user.uid && db) {
        saveCloudSnapshot(user.uid, filtered, `Restored • ${fileName || "Upload"}`).catch(() => {});
        try {
          const masterDocRef = doc(db, "users", user.uid, "appState", "master");
          setDoc(masterDocRef, { state: filtered, _lastModified: new Date().toISOString() }, { merge: true }).catch(() => {});
        } catch {}
      }

      // 5. Broadcast changes across all tabs and components immediately (0ms)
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
        window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true } }));
        window.dispatchEvent(new CustomEvent("apex-surge-restore-completed", { detail: { count: totalEntries } }));
        setTimeout(() => {
          window.__APEX_IS_RESTORING__ = false;
        }, 600);
      }

      // Complete state immediately
      setUploadProgressState({
        active: false,
        fileName,
        fileSize,
        percentage: 100,
        stage: "completed",
        statusMessage: `✓ Restored ${totalEntries} study records!`,
        currentItem: "Finished",
        totalItems: totalEntries,
        restoredItems: totalEntries,
        errorMessage: "",
      });

      toast({
        title: "✓ Backup Restored Instantly!",
        description: `Successfully restored ${totalEntries} modules from ${fileName}.`,
      });

      if (onClose) onClose();
    } catch (err) {
      console.error("Backup restoration error:", err);
      setUploadProgressState({
        active: true,
        fileName,
        fileSize,
        percentage: 0,
        stage: "error",
        statusMessage: "Restoration Failed",
        currentItem: "",
        totalItems: 0,
        restoredItems: 0,
        errorMessage: err?.message || "Invalid or corrupt backup JSON file.",
      });
      toast({
        title: "Restore Failed",
        description: err?.message || "Invalid JSON backup file.",
        variant: "destructive",
      });
    }
  };

  const handleUploadBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Process upload and restore asynchronously with progress banner at the top
      await processInstantBackupFile(file, user);
    } catch (err) {
      console.error("Upload error:", err);
      toast({
        title: "Restore Failed",
        description: err?.message || "Invalid JSON backup file.",
        variant: "destructive",
      });
    } finally {
      if (e?.target) {
        e.target.value = "";
      }
    }
  };

  const loadLocalSnapshots = async (isManual = false) => {
    setLoadingLocalSnaps(true);
    try {
      const list = await getLocalSnapshots();
      const cleanList = Array.isArray(list) ? list : [];
      setLocalSnapshots(cleanList);
      if (isManual) {
        toast({
          title: "Local Snapshots Loaded",
          description: `${cleanList.length} local version snapshots available.`,
        });
      }
    } catch (err) {
      console.warn("Could not load local snapshots:", err);
    } finally {
      setLoadingLocalSnaps(false);
    }
  };

  const handleCreateInstantLocalSnapshot = async () => {
    try {
      toast({
        title: "Creating Snapshot...",
        description: "Capturing complete local study data...",
      });
      const newSnap = await createLocalSnapshot();
      if (newSnap) {
        await loadLocalSnapshots(false);
        toast({
          title: "✓ Local Snapshot Saved!",
          description: `Recorded "${newSnap.label}". Ready to restore or download as JSON anytime.`,
        });
      }
    } catch (err) {
      toast({
        title: "Snapshot Failed",
        description: err?.message || "Could not create snapshot.",
        variant: "destructive",
      });
    }
  };

  const loadSnapshots = async (isManual = false) => {
    const targetUid = (user && !user.isGuest && user.uid) ? user.uid : "google-sangeethajihoo2301-gmail-com";
    setLoadingSnapshots(true);
    try {
      const list = await fetchBackupSnapshots(targetUid);
      const cleanList = Array.isArray(list) ? list : [];
      setSnapshots(cleanList);
      if (isManual) {
        toast({
          title: "Snapshots Loaded",
          description: `${cleanList.length} cloud history snapshots found.`,
        });
      }
    } catch (err) {
      console.warn("Could not load backup snapshots:", err);
    } finally {
      setLoadingSnapshots(false);
    }
  };

  const handleForceRestoreFromCloud = async () => {
    const targetUser = (user && !user.isGuest && user.uid)
      ? user
      : { uid: "google-sangeethajihoo2301-gmail-com", email: "sangeethajihoo2301@gmail.com", isGuest: false };
    setIsRestoringCloud(true);
    try {
      const pullResult = await forcePullCloudDataFromAccount(targetUser);
      flushAllSync();
      if (typeof window !== "undefined") {
        if (typeof window.__HYDRATE_ALL_APP_STATE__ === "function") {
          try { window.__HYDRATE_ALL_APP_STATE__(pullResult.state); } catch {}
        }
        window.dispatchEvent(new Event("ssc-storage"));
        window.dispatchEvent(new CustomEvent("cloud-sync-complete", { detail: { updated: true } }));
      }
      toast({
        title: "✓ Progress Restored Instantly!",
        description: `Restored ${pullResult.count} study records from ${pullResult.source}.`,
      });
      if (onClose) onClose();
    } catch (err) {
      console.warn("Direct master cloud restore fallback:", err);
      toast({
        title: "Cloud Pull Notice",
        description: err?.message || "Could not automatically find cloud backup. Opening snapshot history...",
        variant: "destructive",
      });
      await loadLocalSnapshots(false);
      await loadSnapshots(false);
      setShowVersionListModal(true);
    } finally {
      setIsRestoringCloud(false);
    }
  };

  const handleRestoreFromVersionModal = async (snapId, snapLabel) => {
    setModalRestoringId(snapId);
    try {
      const localMatch = localSnapshots.find((s) => s.id == snapId || s.id === snapId);
      const cloudMatch = snapshots.find((s) => s.id == snapId || s.id === snapId);
      const matchedSnap = localMatch || cloudMatch;

      if (matchedSnap && (matchedSnap.data || matchedSnap.state)) {
        const rawData = matchedSnap.data || matchedSnap.state;
        setShowVersionListModal(false);
        await processBackupDataRestoration(rawData, snapLabel || matchedSnap.label || "Snapshot", "Time Machine");
        setModalRestoringId("");
        return;
      }

      const targetUid = (user && !user.isGuest && user.uid) ? user.uid : "google-sangeethajihoo2301-gmail-com";
      const res = await restoreSpecificBackup(snapId, targetUid);
      flushAllSync();
      toast({
        title: "✓ Version Restored Instantly!",
        description: `Successfully restored ${res.count || "all"} modules from ${snapLabel}.`,
      });
      setModalRestoringId("");
      setShowVersionListModal(false);
      if (onClose) onClose();
    } catch (err) {
      toast({
        title: "Restore Failed",
        description: err?.message || "Could not restore this version.",
        variant: "destructive",
      });
      setModalRestoringId("");
    }
  };

  useEffect(() => {
    const handleSnapshotUpdated = () => {
      loadLocalSnapshots();
    };
    window.addEventListener('ssc-snapshot-updated', handleSnapshotUpdated);
    return () => {
      window.removeEventListener('ssc-snapshot-updated', handleSnapshotUpdated);
    };
  }, []);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      setTempName(resolveEffectiveDisplayName());
      setTempPhoto(resolveEffectivePhoto());
      setPhotoCleared(false);
      setIsEditingName(false);
      setShowPhotoPicker(false);
      setShowConfirmReset(false);
      setCustomUrlInput("");
      setIsSaved(false);
    } else if (!open) {
      wasOpenRef.current = false;
    }
  }, [open]);

  // Keep tempName & tempPhoto reactive when Google/Cloud sign-in or profile hydration completes while ProfileModal is open
  useEffect(() => {
    if (!open) return;
    if (!isEditingName) {
      const nextName = resolveEffectiveDisplayName();
      if (nextName && (tempName === "Aspirant" || !tempName || nextName !== "Aspirant")) {
        setTempName(nextName);
      }
    }
    if (!photoCleared) {
      const nextPhoto = resolveEffectivePhoto();
      if (nextPhoto) {
        setTempPhoto(nextPhoto);
      }
    }

    const handleLiveProfileSync = (e) => {
      if (!isEditingName) {
        const evtName = e?.detail?.name || e?.detail?.display_name || resolveEffectiveDisplayName();
        if (evtName && evtName !== "Aspirant") {
          setTempName(evtName);
        }
      }
      if (!photoCleared) {
        const evtPhoto = e?.detail?.photo || e?.detail?.photoURL || resolveEffectivePhoto();
        if (evtPhoto && !evtPhoto.includes("default-profile-avatar.svg")) {
          setTempPhoto(evtPhoto);
        }
      }
    };

    window.addEventListener("apex-profile-updated", handleLiveProfileSync);
    window.addEventListener("ssc-username-updated", handleLiveProfileSync);
    window.addEventListener("ssc-photo-updated", handleLiveProfileSync);
    return () => {
      window.removeEventListener("apex-profile-updated", handleLiveProfileSync);
      window.removeEventListener("ssc-username-updated", handleLiveProfileSync);
      window.removeEventListener("ssc-photo-updated", handleLiveProfileSync);
    };
  }, [open, user?.name, user?.photoURL, userName, userPhoto, isEditingName, photoCleared]);

  if (!open) return null;

  const persistPhotoImmediately = (photoValue) => {
    const now = Date.now();
    const trimmedName = (tempName || currentName || "Aspirant").trim();
    const isBase64 = photoValue && photoValue.startsWith("data:image/");
    const profileData = {
      display_name: trimmedName,
      avatar_url: isBase64 ? "" : (photoValue || ""),
      photo_base64: isBase64 ? photoValue : "",
      photoURL: photoValue || "",
      photoUpdatedAt: now,
      updated_at: now,
    };
    saveStoredProfile(profileData);
    if (typeof localStorage !== "undefined") {
      try {
        if (photoValue) {
          localStorage.setItem("ssc_user_photo", photoValue);
          localStorage.setItem("ssc_profile_photo", photoValue);
          localStorage.setItem("ssc_profile_photo_updated_at", String(now));
        } else {
          localStorage.removeItem("ssc_user_photo");
          localStorage.removeItem("ssc_profile_photo");
          localStorage.removeItem("ssc_profile_photo_updated_at");
        }
      } catch {}
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: photoValue || "", photoURL: photoValue || "", photoUpdatedAt: now } }));
      window.dispatchEvent(new CustomEvent("apex-profile-updated", { detail: profileData }));
      window.dispatchEvent(new Event("ssc-storage"));
    }
    if (updateProfile) {
      updateProfile({ displayName: trimmedName, photoURL: photoValue || "" }).catch(() => {});
    }
  };

  const handleSelectAvatar = (url) => {
    setPhotoCleared(false);
    setTempPhoto(url);
    persistPhotoImmediately(url);
    toast({
      title: "✓ Avatar Applied",
      description: "Profile avatar updated immediately.",
    });
  };

  const handleSavePhoto = () => {
    setShowPhotoPicker(false);
    persistPhotoImmediately(photoCleared ? "" : tempPhoto);
    toast({
      title: "✓ Profile Picture Saved",
      description: "Your profile picture has been saved.",
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. 0ms Optimistic Preview across both ProfileModal and top-left header avatar
    let previewUrl = "";
    try {
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        previewUrl = URL.createObjectURL(file);
        setPhotoCleared(false);
        setTempPhoto(previewUrl);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: previewUrl, photoURL: previewUrl } }));
          window.dispatchEvent(
            new CustomEvent("apex-profile-updated", {
              detail: {
                display_name: (tempName || currentName || "Aspirant").trim(),
                avatar_url: previewUrl,
                photoURL: previewUrl,
                photo: previewUrl,
                updated_at: Date.now(),
              },
            })
          );
        }
      }
    } catch {}

    try {
      setIsCompressing(true);
      // 2. Offscreen HTML5 <canvas> square crop & compression to 160x160 WebP/JPEG (quality: 0.82, ~10-15 KB) in <30ms
      const compressedBase64 = await compressProfileImage(file, {
        maxDimension: 160,
        quality: 0.82,
        mimeType: "image/webp",
        squareCrop: true,
      });
      if (compressedBase64) {
        setPhotoCleared(false);
        setTempPhoto(compressedBase64);
        persistPhotoImmediately(compressedBase64);
        toast({
          title: "✓ Profile Picture Updated",
          description: "Your new profile picture was applied and synced.",
        });
      }
    } catch (err) {
      console.error("[ProfileModal] Canvas compression error:", err);
      toast({
        title: "Photo Upload Failed",
        description: "Could not process the selected image. Please try another.",
        variant: "destructive",
      });
    } finally {
      if (previewUrl) {
        setTimeout(() => {
          try { URL.revokeObjectURL(previewUrl); } catch {}
        }, 2000);
      }
      setIsCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleApplyCustomUrl = (e) => {
    if (e) e.preventDefault();
    const trimmed = customUrlInput.trim();
    if (!trimmed) return;
    setPhotoCleared(false);
    setTempPhoto(trimmed);
    setCustomUrlInput("");
    setShowPhotoPicker(false);
    persistPhotoImmediately(trimmed);
    toast({
      title: "✓ Image URL Saved",
      description: "Custom profile image URL applied and saved.",
    });
  };

  const handleRemovePhoto = () => {
    setPhotoCleared(true);
    setTempPhoto("");
    setShowPhotoPicker(false);
    persistPhotoImmediately("");
    toast({
      title: "✓ Photo Removed",
      description: "Profile picture cleared.",
    });
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    if (isSaving) return;
    try {
      setIsSaving(true);
      const now = Date.now();
      const trimmedName = tempName.trim() || "Aspirant";

      // 1. If tempPhoto is a heavy data URL, compress to 160x160 WebP/JPEG 0.82
      let finalPhoto = tempPhoto || "";
      if (finalPhoto && finalPhoto.startsWith("data:image/") && finalPhoto.length > 40000) {
        finalPhoto = await compressProfileImage(finalPhoto, {
          maxDimension: 160,
          quality: 0.82,
          mimeType: "image/webp",
          squareCrop: true,
        });
      }

      const isBase64 = finalPhoto && finalPhoto.startsWith("data:image/");
      const profileData = {
        display_name: trimmedName,
        avatar_url: isBase64 ? "" : finalPhoto,
        photo_base64: isBase64 ? finalPhoto : "",
        photoURL: finalPhoto,
        photoUpdatedAt: now,
        updated_at: now,
      };

      // 1. Immediately save to isolated LocalStorage namespace 'apex_user_profile'
      saveStoredProfile(profileData);

      // 2. Synchronize legacy keys immediately
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("ssc_user_name", trimmedName);
        localStorage.setItem("ssc_user_name_updated_at", String(now));
        localStorage.setItem("ssc_is_custom_name", "true");
        if (finalPhoto) {
          localStorage.setItem("ssc_user_photo", finalPhoto);
          localStorage.setItem("ssc_profile_photo", finalPhoto);
          localStorage.setItem("ssc_profile_photo_updated_at", String(now));
        } else {
          localStorage.removeItem("ssc_user_photo");
          localStorage.removeItem("ssc_profile_photo");
          localStorage.removeItem("ssc_profile_photo_updated_at");
        }
      }

      // 3. Immediately dispatch all UI events across the app
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("apex-profile-updated", { detail: profileData }));
        window.dispatchEvent(new CustomEvent("ssc-photo-updated", { detail: { photo: finalPhoto, photoURL: finalPhoto, photoUpdatedAt: now } }));
        window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: trimmedName } }));
        window.dispatchEvent(new Event("ssc-storage"));
        window.dispatchEvent(new Event("storage"));
      }

      // 4. Update in-memory React state and Firestore in AuthContext non-blockingly
      if (updateProfile) {
        updateProfile({ displayName: trimmedName, photoURL: finalPhoto }).catch(() => {});
      } else {
        if (updateUserName) {
          updateUserName(trimmedName).catch(() => {});
        }
        if (updateProfilePhoto) {
          updateProfilePhoto(finalPhoto).catch(() => {});
        }
      }

      // 5. Instant visual feedback - no waiting!
      setIsSaved(true);
      setIsEditingName(false);
      setShowPhotoPicker(false);

      toast({
        title: "✓ Profile Saved!",
        description: `Profile updated for ${trimmedName}.`,
      });

      setTimeout(() => {
        setIsSaved(false);
        setIsSaving(false);
        onClose();
      }, 350);
    } catch (err) {
      console.error("[ProfileModal] Error saving profile:", err);
      setIsSaving(false);
      toast({
        title: "Error Saving Profile",
        description: err?.message || "Could not save profile changes.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    onClose();
    await logout();
    toast({
      title: "Logged Out",
      description: "You have successfully logged out.",
    });
  };



  return (
    <AnimatePresence>
      <div
        key="profile-settings-dialog"
        className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs touch-manipulation"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-card border border-border rounded-3xl p-4 sm:p-5 shadow-2xl relative overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header with Display Comfort, Settings & Close at top-right corner */}
          <div className="flex items-center justify-between pb-3 border-b border-border shrink-0 gap-2">
            <h2 className="text-base font-bold text-foreground truncate">Profile &amp; Account</h2>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowDisplayPanel((v) => !v)}
                title="Screen Comfort, Quiet Dark & Brightness"
                aria-label="Screen Comfort and Brightness"
                aria-expanded={showDisplayPanel}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer touch-manipulation shadow-2xs ${
                  showDisplayPanel || displayMode !== "light" || brightness < 100
                    ? "bg-primary/15 border-primary/40 text-primary"
                    : "bg-muted/70 hover:bg-muted text-foreground border-border"
                }`}
              >
                {displayMode === "quiet-dark" ? (
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                ) : displayMode === "eye-comfort" ? (
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="text-[11px] leading-none">
                  {brightness < 100
                    ? `${brightness}%`
                    : displayMode === "quiet-dark"
                      ? "Dark"
                      : displayMode === "eye-comfort"
                        ? "Comfort"
                        : "Display"}
                </span>
              </button>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenSettings?.();
                  }}
                  title="Open Settings & Setup"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-violet-600/15 hover:bg-violet-600/25 text-violet-700 dark:text-violet-300 border border-violet-500/30 text-xs font-bold transition-all active:scale-95 cursor-pointer touch-manipulation shadow-2xs"
                >
                  <Sliders className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  <span className="text-[11px] leading-none">Settings</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer touch-manipulation"
                aria-label="Close Profile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Display Comfort Panel (Light / Eye Comfort / Quiet Dark + Brightness Reducer) */}
          {showDisplayPanel && (
            <div className="mt-3 rounded-2xl border border-border bg-muted/45 p-3 space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Screen &amp; Eye Comfort
                </span>
                <button
                  type="button"
                  onClick={() => setShowDisplayPanel(false)}
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Done
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "light", label: "Light", icon: Sun },
                  { id: "eye-comfort", label: "Eye Comfort", icon: Eye },
                  { id: "quiet-dark", label: "Quiet Dark", icon: Moon },
                ].map((opt) => {
                  const active = displayMode === opt.id;
                  const IconComp = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDisplayMode(opt.id)}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer touch-manipulation ${
                        active
                          ? "bg-primary text-primary-foreground border-primary shadow-xs"
                          : "bg-card text-foreground border-border hover:border-primary/40"
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5 shrink-0" />
                      <span className="whitespace-nowrap leading-none">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                    <SunDim className="w-3.5 h-3.5 text-primary" />
                    Brightness
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold tabular-nums text-foreground">{brightness}%</span>
                    {brightness < 100 && (
                      <button
                        type="button"
                        onClick={() => setBrightness(100)}
                        className="text-[10px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={5}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  aria-label="Screen brightness reducer"
                  className="w-full h-2 rounded-lg accent-primary cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                  {[100, 85, 70, 55].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setBrightness(lvl)}
                      className={`py-1 rounded-lg border text-[10.5px] font-semibold tabular-nums transition-colors cursor-pointer touch-manipulation ${
                        brightness === lvl
                          ? "bg-primary/15 border-primary/45 text-primary"
                          : "bg-card border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {lvl}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y space-y-5 pt-4 pr-0.5">
            {/* SECTION 1: PROFILE & PHOTO */}
            <div className="space-y-3">
              <div className="flex items-center gap-3.5 bg-accent/30 p-3.5 rounded-2xl border border-border">
                <div className="relative group shrink-0">
                  {currentPhoto && !avatarImgError ? (
                    <img
                      src={currentPhoto}
                      alt={currentName}
                      onError={() => setAvatarImgError(true)}
                      className="w-14 h-14 rounded-full border-2 border-primary object-cover shadow-sm bg-background"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-primary/10 text-primary font-bold text-xl flex items-center justify-center border-2 border-primary/20 shadow-sm">
                      {currentName ? currentName.charAt(0).toUpperCase() : <User className="w-7 h-7" />}
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCompressing}
                    className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-primary-foreground shadow-md hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
                    title="Upload Photo (<30 KB auto-compressed)"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground truncate">{currentName || "Aspirant"}</h3>
                    {currentPhoto && (
                      <button
                        onClick={handleRemovePhoto}
                        className="text-[11px] font-medium text-rose-500 hover:underline flex items-center gap-1"
                        title="Remove Photo"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {user?.isGuest ? "Local Account" : user?.email || "Signed In"}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button
                      onClick={() => setShowPhotoPicker(!showPhotoPicker)}
                      className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
                    >
                      <Camera className="w-3 h-3" /> {showPhotoPicker ? "Hide Avatar Options" : "Choose Avatar / Upload Photo"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable Avatar & Photo Picker */}
              <AnimatePresence>
                {showPhotoPicker && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden rounded-2xl border border-primary/30 bg-card p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5" />
                        Choose Photo or Avatar
                      </span>
                      <button
                        onClick={() => setShowPhotoPicker(false)}
                        className="text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Close
                      </button>
                    </div>

                    {/* Direct Upload Action */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 flex items-center justify-center gap-2 text-xs font-semibold text-primary transition-colors"
                      >
                        <Camera className="w-4 h-4" />
                        Upload from Device
                      </button>
                      {currentPhoto && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center justify-center gap-1.5 text-xs font-semibold text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Photo
                        </button>
                      )}
                    </div>

                    {/* Preset Avatars Grid */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">Or pick a Student Avatar:</span>
                      <div className="grid grid-cols-4 gap-2">
                        {PRESET_AVATARS.map((av) => {
                          const isSelected = currentPhoto === av.url;
                          return (
                            <button
                              key={av.id}
                              type="button"
                              onClick={() => handleSelectAvatar(av.url)}
                              className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all ${
                                isSelected
                                  ? "border-primary bg-primary/10 ring-2 ring-primary/40"
                                  : "border-border hover:border-primary/50 hover:bg-accent/40"
                              }`}
                              title={av.name}
                            >
                              <img
                                src={av.url}
                                alt={av.name}
                                className="w-10 h-10 rounded-full object-cover bg-background"
                                referrerPolicy="no-referrer"
                              />
                              <span className="text-[10px] font-medium text-foreground truncate w-full text-center">
                                {av.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom URL Input */}
                    <form onSubmit={handleApplyCustomUrl} className="space-y-1.5 pt-1 border-t border-border">
                      <span className="text-[11px] font-medium text-muted-foreground">Or paste Image URL:</span>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={customUrlInput}
                          onChange={(e) => setCustomUrlInput(e.target.value)}
                          placeholder="https://example.com/photo.jpg"
                          className="flex-1 h-8 px-2.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                        <button
                          type="submit"
                          disabled={!customUrlInput.trim()}
                          className="px-3 h-8 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                        >
                          Apply
                        </button>
                      </div>
                    </form>

                    {/* Save Photo Button */}
                    <div className="pt-2 border-t border-border flex justify-end">
                      <button
                        type="button"
                        onClick={handleSavePhoto}
                        className="w-full py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
                      >
                        Save Profile Picture
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Profile Display Name Section */}
              <div className="rounded-2xl border border-border bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5 text-primary" />
                    Display Name
                  </label>
                </div>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="Enter aspirant name"
                  required
                  className="w-full h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
              </div>
            </div>

            {/* Explicit Save Profile Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving || isCompressing}
                className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isSaved
                    ? "bg-emerald-600 text-white shadow-emerald-500/20"
                    : "bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.99]"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving Profile...
                  </>
                ) : isSaved ? (
                  <>
                    <Check className="w-4 h-4 text-white animate-in zoom-in-50" />
                    Profile Saved!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>

            <hr className="border-border" />

            {/* SECTION: APP NOTIFICATIONS & STUDY REMINDERS */}
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5 text-amber-500" />
                  Notifications &amp; Study Reminders
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    appNotifEnabled
                      ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {appNotifEnabled
                    ? notifPermStatus === "granted"
                      ? "OS + In-App Active"
                      : "In-App + Sound Active"
                    : "Muted"}
                </span>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-background/80 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-foreground">App Notifications &amp; Task Alarms</p>
                    <p className="text-[10px] text-muted-foreground">Sound chimes, top banner &amp; background alerts</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleAppNotif}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      appNotifEnabled ? "bg-violet-600" : "bg-input"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        appNotifEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                  <div>
                    <p className="text-xs font-bold text-foreground">Daily Goal Slot Reminders</p>
                    <p className="text-[10px] text-muted-foreground">Alert when scheduled goal timings start</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleGoalReminders}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      goalRemindersEnabledState ? "bg-violet-600" : "bg-input"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        goalRemindersEnabledState ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSendTestAlert}
                  className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BellRing className="w-3.5 h-3.5 shrink-0" />
                  <span>Send Test Alert</span>
                </button>

                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="py-2 px-3 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    <span>AI Keys &amp; Setup</span>
                  </button>
                )}
              </div>
            </div>

            <hr className="border-border" />

            {/* SECTION: CLOUD ACCOUNT & RECOVERY */}
            <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  Google Cloud Sync & Progress Recovery
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${user && !user.isGuest ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'}`}>
                  {user && !user.isGuest ? 'Cloud Connected' : 'Local Mode'}
                </span>
              </div>

              {user && !user.isGuest ? (
                <div className="space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-background/80 border border-border flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{user.email}</p>
                      <p className="text-[10px] text-muted-foreground">Authorized account for cloud backups</p>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isRestoringCloud}
                      onClick={handleForceRestoreFromCloud}
                      className="py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <CloudDownload className={`w-3.5 h-3.5 ${isRestoringCloud ? "animate-spin" : ""}`} />
                      <span>{isRestoringCloud ? "Restoring..." : "Restore Progress"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSyncingCloud}
                      onClick={syncNow}
                      className="py-2.5 px-3 rounded-xl border border-violet-600/30 bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-900/40 text-violet-700 dark:text-violet-300 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <CloudUpload className={`w-3.5 h-3.5 ${isSyncingCloud ? "animate-spin" : ""}`} />
                      <span>{isSyncingCloud ? "Syncing..." : "Sync to Cloud"}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-2.5 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Sign in with your Google email account to seamlessly backup and restore all your study progress (ticks, revised status, focus time, tasks, quiz scores, drafts, and goals) from the cloud.
                  </p>

                  {authError && (
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-xs">{authError.title || "Sign-In Notice"}</p>
                        <p className="text-[10px] leading-tight mt-0.5 text-muted-foreground">{authError.description || authError.message}</p>
                      </div>
                      {clearAuthError && (
                        <button
                          type="button"
                          onClick={clearAuthError}
                          className="text-[10px] font-bold underline shrink-0 cursor-pointer"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSigningInGoogle || isLoggingIn}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-60"
                  >
                    {isSigningInGoogle || isLoggingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-violet-600 shrink-0" />
                        <span>Connecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <GoogleIcon className="w-4 h-4 shrink-0" />
                        <span>Sign in with Google to Sync Data</span>
                      </>
                    )}
                  </button>

                  {/* Fallback actions for sandboxed iframes or popup-blocked browsers */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <a
                      href={typeof window !== "undefined" ? window.location.href : "/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleOpenInNewTab}
                      className="flex-1 py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary font-semibold text-[11px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-primary/25"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>Open in New Tab to Sign In</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowEmailConnect(!showEmailConnect)}
                      className="py-2 px-3 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground font-semibold text-[11px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>{showEmailConnect ? "Hide Email" : "Link by Email"}</span>
                    </button>
                  </div>

                  {/* Direct Google Account Link Form: completely immune to iframe popup blockages */}
                  {(showEmailConnect || isInIframe || authError) && (
                    <form onSubmit={handleConnectEmail} className="mt-1.5 p-3 rounded-xl border border-primary/25 bg-primary/5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-foreground">
                          Direct Google Account Link
                        </span>
                        <span className="text-[9px] bg-primary/15 px-1.5 py-0.5 rounded text-primary font-medium">
                          Iframe-Safe
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground leading-tight">
                        Enter your Google email (e.g. sangeethajihoo2301@gmail.com) to immediately link your cloud study profile without popup interruptions.
                      </p>
                      <div className="flex gap-1.5">
                        <input
                          type="email"
                          value={googleEmailInput}
                          onChange={(e) => setGoogleEmailInput(e.target.value)}
                          placeholder="e.g. sangeethajihoo2301@gmail.com"
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                          required
                        />
                        <button
                          type="submit"
                          disabled={isConnectingEmail || !googleEmailInput}
                          className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {isConnectingEmail ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <span>Connect</span>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>

            <hr className="border-border" />

            {/* SECTION: LOCAL BACKUP & JSON RESTORATION */}
            <div className="rounded-2xl border border-border bg-card p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileJson className="w-3.5 h-3.5 text-primary" />
                  Backup & JSON Restore
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  Progress Only
                </span>
              </div>

              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Restore ticks, time records, tasks, quiz scores, and study progress from any saved <strong className="text-foreground">.json</strong> backup file without overriding default syllabus structures.
              </p>

              {/* Hidden file input for JSON upload */}
              <input
                type="file"
                ref={backupFileInputRef}
                onChange={handleUploadBackup}
                accept=".json,application/json"
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => backupFileInputRef.current?.click()}
                  className="py-2.5 px-3 rounded-xl bg-primary hover:opacity-90 active:scale-98 text-primary-foreground font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>Upload JSON File</span>
                </button>

                <button
                  type="button"
                  disabled={isPreparingBackup}
                  onClick={handleDownloadCleanBackup}
                  className="py-2.5 px-3 rounded-xl border border-border bg-muted/40 hover:bg-muted/80 active:scale-98 text-foreground font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Download className={`w-3.5 h-3.5 shrink-0 ${isPreparingBackup ? "animate-spin" : ""}`} />
                  <span>{isPreparingBackup ? "Exporting..." : "Download JSON"}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loadLocalSnapshots(true);
                    loadSnapshots(false);
                    setShowVersionListModal(true);
                  }}
                  className="py-2 px-3 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background hover:bg-accent/40 text-muted-foreground hover:text-foreground text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Time Machine History</span>
                </button>
                <button
                  type="button"
                  onClick={handleShowBackupText}
                  className="py-2 px-3 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background hover:bg-accent/40 text-muted-foreground hover:text-foreground text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Copy / Paste Raw JSON</span>
                </button>
              </div>
            </div>

            <hr className="border-border" />

            {/* SECTION: CLEAR LOCAL STORAGE & COMPLETE APP RESET */}
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Local Storage & Reset App
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  Clean Slate
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Clears all local storage data, old uploaded JSONs, and session caches so the app resets cleanly. The built-in syllabus, subjects, and app UI will remain intact.
              </p>
              <button
                type="button"
                onClick={() => setShowConfirmReset(true)}
                className="w-full py-2.5 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 active:scale-98 text-rose-600 dark:text-rose-400 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Local Storage & Reset Entire App</span>
              </button>
            </div>

            <hr className="border-border" />
            <div className="space-y-3 pb-2 pt-1">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 px-4 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 active:scale-98 text-rose-600 dark:text-rose-400 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{user && !user.isGuest ? "Sign Out & Log Out" : "Log Out / Exit Session"}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    
      {/* Version List Modal (Time-Machine Local + Cloud Date & Time) */}
      {showVersionListModal && (
        <div key="version-list-modal" className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg rounded-2xl bg-card border border-border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Time-Machine Backup Versions</h3>
                  <p className="text-[11px] text-muted-foreground">Restore or download any saved Local or Cloud snapshot</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCreateInstantLocalSnapshot}
                  className="py-1.5 px-2.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Snapshot Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowVersionListModal(false)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {loadingLocalSnaps && loadingSnapshots ? (
                <div className="py-8 text-center text-xs text-muted-foreground">Loading backup versions...</div>
              ) : (localSnapshots.length > 0 || snapshots.length > 0) ? (
                <div className="space-y-4">
                  {localSnapshots.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Local Vault Snapshots ({localSnapshots.length})
                      </span>
                      {localSnapshots.map((snap) => {
                        const st = snap.stats || {};
                        const details = [
                          st.syllabusCount ? `${st.syllabusCount} Topics` : null,
                          st.mocksCount ? `${st.mocksCount} Mocks` : null,
                          st.tasksCount ? `${st.tasksCount} Tasks` : null,
                          st.draftsCount ? `${st.draftsCount} Drafts` : null,
                          st.pausedCount ? `${st.pausedCount} Paused` : null,
                          st.hasCustomSyllabus ? "Custom Syllabus" : null,
                        ].filter(Boolean).join(" • ");
                        const isRestoring = modalRestoringId === snap.id;
                        return (
                          <div
                            key={`local-${snap.id}`}
                            className={`p-3 rounded-xl border ${snap.isBestBackup ? "border-emerald-500/60 bg-emerald-500/5" : "border-border bg-background/60"} hover:border-emerald-500/50 transition-all flex items-center justify-between gap-2`}
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span className="text-xs font-bold text-foreground truncate">{snap.label}</span>
                                {snap.isBestBackup && (
                                  <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                                    Best Full Backup
                                  </span>
                                )}
                              </div>
                              {details && (
                                <p className="text-[11px] text-muted-foreground pl-5 truncate">{details}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => downloadSnapshotAsJson(snap, "apex_surge_local_snapshot")}
                                className="p-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-foreground transition-colors cursor-pointer"
                                title="Download JSON"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteLocalSnapshot(snap.id);
                                  await loadLocalSnapshots(false);
                                  toast({ title: "Snapshot Deleted", description: `Removed snapshot: ${snap.label}` });
                                }}
                                className="p-1.5 rounded-lg border border-border bg-muted/40 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 text-muted-foreground transition-colors cursor-pointer"
                                title="Delete Snapshot"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isRestoring}
                                onClick={() => handleRestoreFromVersionModal(snap.id, snap.label)}
                                className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-1 disabled:opacity-50 shadow-xs cursor-pointer"
                              >
                                <RotateCcw className={`w-3 h-3 ${isRestoring ? "animate-spin" : ""}`} />
                                <span>{isRestoring ? "Restoring..." : "Restore"}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {snapshots.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                        Cloud Snapshots ({snapshots.length})
                      </span>
                      {snapshots.map((snap) => {
                        const st = snap.stats || {};
                        const details = [
                          st.syllabusCount ? `${st.syllabusCount} Topics` : null,
                          st.mocksCount ? `${st.mocksCount} Mocks` : null,
                          st.tasksCount ? `${st.tasksCount} Tasks` : null,
                          st.draftsCount ? `${st.draftsCount} Drafts` : null,
                          st.pausedCount ? `${st.pausedCount} Paused` : null,
                          st.hasCustomSyllabus ? "Custom Syllabus" : null,
                        ].filter(Boolean).join(" • ");
                        const isRestoring = modalRestoringId === snap.id;
                        return (
                          <div
                            key={`cloud-${snap.id}`}
                            className={`p-3 rounded-xl border ${snap.isBestBackup ? "border-primary/60 bg-primary/5" : "border-border bg-background/60"} hover:border-primary/50 transition-all flex items-center justify-between gap-2`}
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                                <span className="text-xs font-bold text-foreground truncate">{snap.label}</span>
                                {snap.isBestBackup && (
                                  <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/20 text-primary">
                                    Best Full Backup
                                  </span>
                                )}
                              </div>
                              {details && (
                                <p className="text-[11px] text-muted-foreground pl-5 truncate">{details}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => downloadSnapshotAsJson(snap, "apex_surge_cloud_snapshot")}
                                className="p-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-foreground transition-colors cursor-pointer"
                                title="Download JSON"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isRestoring}
                                onClick={() => handleRestoreFromVersionModal(snap.id, snap.label)}
                                className="py-1.5 px-3 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition-colors flex items-center gap-1 disabled:opacity-50 shadow-xs cursor-pointer"
                              >
                                <RotateCcw className={`w-3 h-3 ${isRestoring ? "animate-spin" : ""}`} />
                                <span>{isRestoring ? "Restoring..." : "Restore"}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center space-y-3">
                  <p className="text-xs font-semibold text-foreground">No Snapshots Saved Yet</p>
                  <p className="text-[11px] text-muted-foreground">
                    Click "Save Snapshot Now" above to record an instant restore point of all your study progress.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateInstantLocalSnapshot}
                    className="py-2 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create First Snapshot Now</span>
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-border bg-muted/20 flex justify-end">
              <button
                type="button"
                onClick={() => setShowVersionListModal(false)}
                className="py-1.5 px-4 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Real-time Upload & Restore Animated Progress Modal with Visual Percentage Bar */}
      {uploadProgressState.active && (
        <div key="upload-progress-modal" className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-2xl bg-card border border-border/80 shadow-2xl overflow-hidden flex flex-col p-6 space-y-5"
          >
            {/* Header with status icon */}
            <div className="flex items-center gap-3.5">
              <div
                className={`p-3 rounded-2xl flex items-center justify-center shrink-0 ${
                  uploadProgressState.stage === "completed"
                    ? "bg-emerald-500/15 text-emerald-500 ring-2 ring-emerald-500/30"
                    : uploadProgressState.stage === "error"
                    ? "bg-red-500/15 text-red-500 ring-2 ring-red-500/30"
                    : "bg-blue-500/15 text-blue-500 ring-2 ring-blue-500/30"
                }`}
              >
                {uploadProgressState.stage === "completed" ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 animate-bounce" />
                ) : uploadProgressState.stage === "error" ? (
                  <AlertCircle className="w-6 h-6 text-red-500" />
                ) : (
                  <UploadCloud className="w-6 h-6 text-blue-500 animate-pulse" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      uploadProgressState.stage === "completed"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : uploadProgressState.stage === "error"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {uploadProgressState.stage === "completed"
                      ? "100% Completed"
                      : uploadProgressState.stage === "error"
                      ? "Restore Error"
                      : "Restoring Study Backup"}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground truncate mt-0.5">
                  {uploadProgressState.stage === "completed"
                    ? "Study Records Restored!"
                    : uploadProgressState.stage === "error"
                    ? "Restoration Failed"
                    : "Applying Study Progress..."}
                </h3>
              </div>
            </div>

            {/* File info pill */}
            <div className="p-3 rounded-xl bg-background/80 border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 truncate pr-2">
                <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="font-semibold text-foreground truncate">
                  {uploadProgressState.fileName || "Backup File"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {uploadProgressState.fileSize && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                    {uploadProgressState.fileSize}
                  </span>
                )}
                {uploadProgressState.totalItems > 0 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-400">
                    {uploadProgressState.totalItems} keys
                  </span>
                )}
              </div>
            </div>

            {/* Main Percentage Loading Bar & Real-time Progress */}
            {uploadProgressState.stage !== "error" ? (
              <div className="space-y-2.5">
                <div className="flex items-end justify-between">
                  <span className="text-xs font-semibold text-muted-foreground truncate pr-2">
                    {uploadProgressState.statusMessage}
                  </span>
                  <div className="flex items-baseline gap-0.5 shrink-0">
                    <span className="text-2xl font-black tracking-tight text-foreground font-mono">
                      {uploadProgressState.percentage}
                    </span>
                    <span className="text-xs font-bold text-blue-500">%</span>
                  </div>
                </div>

                {/* Animated Line Progress Bar */}
                <div className="relative w-full h-3 bg-secondary/80 rounded-full overflow-hidden p-0.5 border border-border/80">
                  <motion.div
                    className={`h-full rounded-full transition-all duration-200 ${
                      uploadProgressState.stage === "completed"
                        ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                        : "bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                    }`}
                    style={{ width: `${uploadProgressState.percentage}%` }}
                  />
                </div>

                {/* Active item status / Subtitle */}
                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping shrink-0" />
                    <span className="truncate">{uploadProgressState.currentItem || "Processing..."}</span>
                  </div>
                  {uploadProgressState.totalItems > 0 && (
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground/80 pl-2">
                      {uploadProgressState.restoredItems}/{uploadProgressState.totalItems}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs space-y-1">
                <p className="font-bold">Error details:</p>
                <p className="text-[11px] leading-relaxed">
                  {uploadProgressState.errorMessage || "Unknown error parsing backup file."}
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            {uploadProgressState.stage === "completed" ? (
              <div className="pt-2 flex flex-col items-center gap-2">
                <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>All study progress applied instantaneously!</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadProgressState((prev) => ({ ...prev, active: false }));
                    if (onClose) onClose();
                  }}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : uploadProgressState.stage === "error" ? (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setUploadProgressState({
                      active: false,
                      fileName: "",
                      fileSize: "",
                      percentage: 0,
                      stage: "idle",
                      statusMessage: "",
                      currentItem: "",
                      totalItems: 0,
                      restoredItems: 0,
                      errorMessage: "",
                    })
                  }
                  className="py-2 px-4 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-semibold text-xs transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin text-blue-500" />
                <span>Please do not close this window during restore</span>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Backup Text Modal */}
      {showBackupTextModal && (
        <div key="backup-text-modal" className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-2xl rounded-2xl bg-card border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Master Backup JSON</h3>
                  <p className="text-[11px] text-muted-foreground">Copy your backup data or paste JSON to restore</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBackupTextModal(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              <p className="text-xs text-muted-foreground">
                You can copy your complete JSON backup text below, or paste external backup JSON text to restore:
              </p>
              <textarea
                value={backupJsonText}
                onChange={(e) => setBackupJsonText(e.target.value)}
                rows={12}
                placeholder="Paste backup JSON text here..."
                className="w-full font-mono text-xs p-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
              />
            </div>

            <div className="px-5 py-3 border-t border-border bg-muted/20 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBackupText}
                  className="py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copyingBackup ? "Copied!" : "Copy to Clipboard"}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (!backupJsonText.trim()) {
                        toast({
                          title: "Empty JSON Text",
                          description: "Please paste your backup JSON content into the box above.",
                          variant: "destructive",
                        });
                        return;
                      }
                      const parsed = JSON.parse(backupJsonText);
                      const rawData = parsed.raw || parsed.cleanedData || parsed.state || parsed;
                      setShowBackupTextModal(false);
                      await processBackupDataRestoration(rawData, "Pasted JSON Text", `${Math.round(backupJsonText.length / 1024)} KB`);
                    } catch (err) {
                      toast({
                        title: "Invalid JSON Format",
                        description: err?.message || "The pasted text is not valid JSON.",
                        variant: "destructive",
                      });
                    }
                  }}
                  className="py-2 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restore from this JSON</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowBackupTextModal(false)}
                className="py-2 px-4 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-semibold text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Complete Reset & Clear Storage Confirmation Dialog */}
      {showConfirmReset && (
        <div key="confirm-reset-dialog" className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-2xl bg-card border border-rose-500/30 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">Reset App & Clear Storage</h3>
                <p className="text-xs text-muted-foreground">Are you sure you want a fresh start?</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground space-y-1.5 leading-relaxed">
              <p>• Clears all local storage, indexed databases, and uploaded JSON files.</p>
              <p>• Resets ticks, time logs, and session statistics back to default.</p>
              <p>• <strong className="text-foreground">Preserves default syllabus, subjects, quiz engines, and UI untouched.</strong></p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmReset(false)}
                className="py-2 px-4 rounded-xl border border-border bg-background hover:bg-accent text-foreground text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await executeCompleteAppReset();
                  } catch (e) {
                    console.error("Reset error:", e);
                  }
                }}
                className="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Reset Entire App</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
</AnimatePresence>
  );
}
