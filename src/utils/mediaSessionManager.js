/**
 * Web MediaSession API manager for mobile lock screen & notification shade persistence.
 * Enables Android Chrome, Samsung Internet, and iOS to display the running focus timer
 * in the system pull-down tray with real-time progress bar, play/pause controls, and metadata.
 */

const APP_ARTWORK = [
  { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
  { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
  { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
  { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
];

export function isMediaSessionSupported() {
  return typeof navigator !== "undefined" && "mediaSession" in navigator && typeof window !== "undefined" && "MediaMetadata" in window;
}

/**
 * Initializes and updates MediaSession metadata, action handlers, and playback state.
 */
export function setupMediaSession({
  title = "SSC CGL Focus Mode: In Progress",
  subject = "Apex Surge",
  targetSeconds = 1500,
  elapsedSeconds = 0,
  isPaused = false,
  onPlay = null,
  onPause = null,
  onStop = null,
} = {}) {
  if (!isMediaSessionSupported()) return false;

  try {
    const artistStr = subject ? `${subject} • Target Goal` : "Target Focus Block";

    // Set lock screen & notification shade metadata
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: isPaused ? `⏸️ Paused: ${title}` : title,
      artist: artistStr,
      album: "Apex Surge Focus",
      artwork: APP_ARTWORK,
    });

    // Set playback state (playing, paused, or none)
    navigator.mediaSession.playbackState = isPaused ? "paused" : "playing";

    // Bind pull-down notification action handlers
    if (typeof onPlay === "function") {
      try {
        navigator.mediaSession.setActionHandler("play", () => {
          onPlay();
        });
      } catch (e) {
        console.debug("[MediaSession] play action error:", e);
      }
    }

    if (typeof onPause === "function") {
      try {
        navigator.mediaSession.setActionHandler("pause", () => {
          onPause();
        });
      } catch (e) {
        console.debug("[MediaSession] pause action error:", e);
      }
    }

    if (typeof onStop === "function") {
      try {
        navigator.mediaSession.setActionHandler("stop", () => {
          onStop();
        });
      } catch (e) {
        console.debug("[MediaSession] stop action error:", e);
      }
    }

    // Update duration & current position progress bar in notification shade
    updateMediaSessionPosition({
      duration: targetSeconds > 0 ? targetSeconds : Math.max(elapsedSeconds, 1800),
      position: Math.min(elapsedSeconds, targetSeconds > 0 ? targetSeconds : elapsedSeconds),
      isPaused,
    });

    return true;
  } catch (err) {
    console.warn("[MediaSession] Setup error:", err);
    return false;
  }
}

/**
 * Updates navigator.mediaSession.setPositionState for dynamic progress bar in lock screen & notification shade.
 */
export function updateMediaSessionPosition({ duration = 1500, position = 0, isPaused = false } = {}) {
  if (!isMediaSessionSupported()) return;
  if (!("setPositionState" in navigator.mediaSession) || typeof navigator.mediaSession.setPositionState !== "function") {
    return;
  }

  const safeDuration = Number.isFinite(duration) && duration > 0 ? Math.floor(duration) : 1500;
  const safePosition = Number.isFinite(position) && position >= 0 ? Math.min(Math.floor(position), safeDuration) : 0;

  try {
    navigator.mediaSession.setPositionState({
      duration: safeDuration,
      playbackRate: isPaused ? 0 : 1,
      position: safePosition,
    });
  } catch {
    // Some browser implementations reject playbackRate: 0; fallback to playbackRate: 1
    try {
      navigator.mediaSession.setPositionState({
        duration: safeDuration,
        playbackRate: 1,
        position: safePosition,
      });
    } catch {}
  }
}

/**
 * Updates just the playback state (e.g. when toggled).
 */
export function setMediaSessionPlaybackState(state = "none") {
  if (!isMediaSessionSupported()) return;
  try {
    navigator.mediaSession.playbackState = state;
  } catch {}
}

/**
 * Clears MediaSession state and removes all action handlers when timer is stopped/reset.
 */
export function clearMediaSession() {
  if (!isMediaSessionSupported()) return;

  try {
    navigator.mediaSession.playbackState = "none";
    navigator.mediaSession.metadata = null;

    const actions = ["play", "pause", "stop", "seekto", "previoustrack", "nexttrack"];
    for (const action of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch {}
    }
  } catch (err) {
    console.debug("[MediaSession] Clear warning:", err);
  }
}

export default {
  isMediaSessionSupported,
  setupMediaSession,
  updateMediaSessionPosition,
  setMediaSessionPlaybackState,
  clearMediaSession,
};
