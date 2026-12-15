/**
 * src/utils/audioSingleton.js
 *
 * Leak-free, singleton HTML5 Audio and Web Audio chime manager.
 * Replaces recurring AudioContext / HTMLAudioElement allocations to eliminate
 * "Aw, Snap!" Out-Of-Memory (OOM) renderer crashes in Chrome.
 */

import { SILENT_AUDIO_DATA_URI } from "./silentAudio";

let singletonAudioElement = null;
let sharedAudioContext = null;

/**
 * Returns a persistent, reusable HTML5 audio element singleton.
 * Configured with silent loop track for background thread execution without leaking memory.
 */
export function getSingletonAudio() {
  if (typeof window === "undefined") return null;

  if (!singletonAudioElement) {
    singletonAudioElement = new Audio();
    singletonAudioElement.src = SILENT_AUDIO_DATA_URI;
    singletonAudioElement.loop = true;
    singletonAudioElement.preload = "auto";
    singletonAudioElement.volume = 0.01; // Non-zero volume for OS background detection
  }
  return singletonAudioElement;
}

/**
 * Plays the singleton silent background anchor track.
 */
export async function playSingletonSilentAudio() {
  const audio = getSingletonAudio();
  if (!audio) return false;

  try {
    if (audio.paused) {
      audio.currentTime = 0;
      const promise = audio.play();
      if (promise !== undefined) {
        await promise;
      }
    }
    return true;
  } catch (err) {
    // Autoplay policy or interaction wait - non-critical
    return false;
  }
}

/**
 * Pauses the singleton silent audio track.
 */
export function pauseSingletonSilentAudio() {
  if (singletonAudioElement && !singletonAudioElement.paused) {
    try {
      singletonAudioElement.pause();
    } catch {}
  }
}

/**
 * Stops and resets the singleton silent audio track.
 */
export function stopSingletonSilentAudio() {
  if (singletonAudioElement) {
    try {
      singletonAudioElement.pause();
      singletonAudioElement.currentTime = 0;
    } catch {}
  }
}

let _audioUnlocked = false;

/**
 * Unlock shared Web Audio context on first user gesture so background/timer reminders can chime reliably.
 */
export function unlockAlertAudio() {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sharedAudioContext || sharedAudioContext.state === "closed") {
      sharedAudioContext = new AudioContextClass();
    }
    if (sharedAudioContext.state === "suspended") {
      sharedAudioContext.resume().catch(() => {});
    }
    _audioUnlocked = true;
  } catch {}
}

if (typeof window !== "undefined") {
  const onFirstGesture = () => {
    if (_audioUnlocked) return;
    unlockAlertAudio();
  };
  window.addEventListener("pointerdown", onFirstGesture, { once: true, passive: true });
  window.addEventListener("touchstart", onFirstGesture, { once: true, passive: true });
  window.addEventListener("keydown", onFirstGesture, { once: true, passive: true });
}

/**
 * Reusable Web Audio chime using a shared AudioContext instance.
 * Avoids creating new AudioContext() on every notification or completion.
 */
export async function playReusableAlertChime() {
  if (typeof window === "undefined") return;

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!sharedAudioContext || sharedAudioContext.state === "closed") {
      sharedAudioContext = new AudioContextClass();
    }

    if (sharedAudioContext.state === "suspended") {
      await sharedAudioContext.resume().catch(() => {});
    }

    if (sharedAudioContext.state !== "running") return;

    const now = sharedAudioContext.currentTime;

    // Harmonic bell sequence: 880Hz (A5) -> 1320Hz (E6) -> 1760Hz (A6)
    const tones = [
      { freq: 880, start: 0, dur: 0.5, gain: 0.3 },
      { freq: 1320, start: 0.15, dur: 0.6, gain: 0.35 },
      { freq: 1760, start: 0.3, dur: 0.8, gain: 0.4 },
    ];

    tones.forEach(({ freq, start, dur, gain: vol }) => {
      const osc = sharedAudioContext.createOscillator();
      const gain = sharedAudioContext.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc.connect(gain);
      gain.connect(sharedAudioContext.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    });
  } catch (err) {
    console.debug("[AudioSingleton] Chime notice:", err);
  }
}

export default {
  getSingletonAudio,
  playSingletonSilentAudio,
  pauseSingletonSilentAudio,
  stopSingletonSilentAudio,
  unlockAlertAudio,
  playReusableAlertChime,
};
