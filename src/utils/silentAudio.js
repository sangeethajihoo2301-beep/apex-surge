/**
 * Base64 silent audio loop track and manager for background audio anchoring.
 * Using a valid 1-second 8-bit PCM mono silent WAV allows mobile browsers
 * (Chrome/Android, Samsung Internet, iOS Safari) to maintain background execution
 * and hold the MediaSession lock screen and notification shade widget active.
 */

// Generate a valid 1-second 8kHz 8-bit mono silent WAV (PCM samples 128 = zero amplitude)
function createSilentWavDataUri() {
  const sampleRate = 8000;
  const numSamples = 8000; // 1 second
  const buffer = new Uint8Array(44 + numSamples);
  const view = new DataView(buffer.buffer);

  // "RIFF" chunk descriptor
  buffer.set([0x52, 0x49, 0x46, 0x46], 0);
  view.setUint32(4, 36 + numSamples, true);
  buffer.set([0x57, 0x41, 0x56, 0x45], 8); // "WAVE"

  // "fmt " subchunk
  buffer.set([0x66, 0x6d, 0x74, 0x20], 12);
  view.setUint32(16, 16, true); // Subchunk1Size
  view.setUint16(20, 1, true);  // AudioFormat 1 = PCM
  view.setUint16(22, 1, true);  // NumChannels 1 = Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true); // ByteRate (sampleRate * 1 * 1)
  view.setUint16(32, 1, true);  // BlockAlign
  view.setUint16(34, 8, true);  // BitsPerSample 8

  // "data" subchunk
  buffer.set([0x64, 0x61, 0x74, 0x61], 36);
  view.setUint32(40, numSamples, true);
  buffer.fill(128, 44); // 8-bit PCM silence = 128

  let binary = "";
  const len = buffer.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return "data:audio/wav;base64," + btoa(binary);
}

export const SILENT_AUDIO_DATA_URI =
  typeof window !== "undefined"
    ? createSilentWavDataUri()
    : "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

let silentAudioInstance = null;

/**
 * Initializes or returns the singleton HTML5 silent Audio element.
 */
export function getSilentAudio() {
  if (typeof window === "undefined") return null;

  if (!silentAudioInstance) {
    silentAudioInstance = new Audio();
    silentAudioInstance.src = SILENT_AUDIO_DATA_URI;
    silentAudioInstance.loop = true;
    silentAudioInstance.preload = "auto";
    // Non-zero volume (0.01) is required by mobile OS (Android/iOS) to recognize
    // active audio playback, but the audio file itself is completely silent PCM.
    silentAudioInstance.volume = 0.01;
  }
  return silentAudioInstance;
}

/**
 * Starts playing silent looping audio to establish background media anchor.
 */
export async function playSilentAudio() {
  const audio = getSilentAudio();
  if (!audio) return false;

  try {
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      await playPromise;
    }
    return true;
  } catch (err) {
    console.debug("[SilentAudio] Autoplay or playback deferred until interaction:", err);
    return false;
  }
}

/**
 * Pauses the silent looping audio track.
 */
export function pauseSilentAudio() {
  if (silentAudioInstance && !silentAudioInstance.paused) {
    try {
      silentAudioInstance.pause();
    } catch {}
  }
}

/**
 * Stops and resets the silent audio track.
 */
export function stopSilentAudio() {
  if (silentAudioInstance) {
    try {
      silentAudioInstance.pause();
      silentAudioInstance.currentTime = 0;
    } catch {}
  }
}

export function isSilentAudioPlaying() {
  return !!(silentAudioInstance && !silentAudioInstance.paused);
}

export default {
  SILENT_AUDIO_DATA_URI,
  getSilentAudio,
  playSilentAudio,
  pauseSilentAudio,
  stopSilentAudio,
  isSilentAudioPlaying,
};
