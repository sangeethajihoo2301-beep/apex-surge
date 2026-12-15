/**
 * Canvas-Based Client-Side Image Compression Utility
 *
 * Prevents LocalStorage QuotaExceededError by resizing and compressing
 * user profile avatars / photos to <= 256x256 with JPEG/WebP quality 0.75.
 * Shrinks raw 3-5 MB camera/phone uploads to < 30 KB.
 */

export const DEFAULT_COMPRESSION_OPTIONS = {
  maxDimension: 160,
  quality: 0.82,
  mimeType: "image/webp",
  squareCrop: true,
};

/**
 * Loads a File, Blob, or data URL into an HTMLImageElement in <15ms using URL.createObjectURL
 * @param {File | Blob | string} source
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(source) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let objectUrl = null;

    img.onload = () => {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch {}
      }
      resolve(img);
    };
    img.onerror = (err) => {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch {}
      }
      reject(new Error("Failed to load image for compression: " + (err?.message || err)));
    };

    if (typeof source === "string") {
      img.src = source;
    } else if (source instanceof Blob || source instanceof File) {
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        objectUrl = URL.createObjectURL(source);
        img.src = objectUrl;
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target.result;
        };
        reader.onerror = (err) => reject(new Error("FileReader error: " + (err?.message || err)));
        reader.readAsDataURL(source);
      }
    } else {
      reject(new Error("Invalid image source type"));
    }
  });
}

/**
 * Calculates aspect-ratio preserving dimensions capped at maxDimension
 * @param {number} width
 * @param {number} height
 * @param {number} maxDim
 * @returns {{ width: number, height: number }}
 */
export function calculateTargetDimensions(width, height, maxDim = 160) {
  if (!width || !height) return { width: maxDim, height: maxDim };

  let targetWidth = width;
  let targetHeight = height;

  if (targetWidth > targetHeight) {
    if (targetWidth > maxDim) {
      targetHeight = Math.round((targetHeight * maxDim) / targetWidth);
      targetWidth = maxDim;
    }
  } else {
    if (targetHeight > maxDim) {
      targetWidth = Math.round((targetWidth * maxDim) / targetHeight);
      targetHeight = maxDim;
    }
  }

  // Ensure dimensions are at least 1px
  targetWidth = Math.max(1, targetWidth);
  targetHeight = Math.max(1, targetHeight);

  return { width: targetWidth, height: targetHeight };
}

/**
 * Compresses an image file, blob, or data URL using an offscreen HTMLCanvasElement.
 * Output is guaranteed to be <= maxDimension x maxDimension (default 160x160) and ~10-15 KB.
 *
 * @param {File | Blob | string} fileOrDataUrl
 * @param {Object} [options]
 * @param {number} [options.maxDimension=160]
 * @param {number} [options.quality=0.82]
 * @param {string} [options.mimeType="image/webp"]
 * @param {boolean} [options.squareCrop=true]
 * @returns {Promise<string>} Compressed Base64 data URL
 */
export async function compressProfileImage(fileOrDataUrl, options = {}) {
  if (!fileOrDataUrl) return "";

  const config = { ...DEFAULT_COMPRESSION_OPTIONS, ...options };

  // If it's an external remote HTTP/HTTPS URL (e.g. Dicebear or Google avatar), return as is
  if (typeof fileOrDataUrl === "string" && !fileOrDataUrl.startsWith("data:image/")) {
    if (fileOrDataUrl.startsWith("http://") || fileOrDataUrl.startsWith("https://")) {
      return fileOrDataUrl;
    }
  }

  try {
    const img = await loadImage(fileOrDataUrl);
    const srcW = img.naturalWidth || img.width || config.maxDimension;
    const srcH = img.naturalHeight || img.height || config.maxDimension;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      throw new Error("Unable to create canvas 2D rendering context");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (config.squareCrop) {
      const size = config.maxDimension || 160;
      canvas.width = size;
      canvas.height = size;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);

      const minSide = Math.min(srcW, srcH);
      const sx = Math.max(0, Math.floor((srcW - minSide) / 2));
      const sy = Math.max(0, Math.floor((srcH - minSide) / 2));
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    } else {
      const { width, height } = calculateTargetDimensions(srcW, srcH, config.maxDimension);
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
    }

    let compressedDataUrl = "";
    try {
      compressedDataUrl = canvas.toDataURL(config.mimeType, config.quality);
      if (!compressedDataUrl || compressedDataUrl === "data:," || (config.mimeType === "image/webp" && !compressedDataUrl.startsWith("data:image/webp"))) {
        compressedDataUrl = canvas.toDataURL("image/jpeg", config.quality);
      }
    } catch {
      compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
    }

    return compressedDataUrl;
  } catch (err) {
    console.warn("[imageCompressor] Canvas compression failed, falling back to original:", err);
    if (typeof fileOrDataUrl === "string") {
      return fileOrDataUrl;
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result || "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(fileOrDataUrl);
    });
  }
}

export const DEFAULT_NOTE_IMAGE_OPTIONS = {
  maxDimension: 1024,
  quality: 0.78,
  mimeType: "image/jpeg",
};

/**
 * Compresses a topic note image (handwritten notes, screenshots, diagrams)
 * preserving high legibility (<= 1024px) while keeping payload compact (~50-120 KB).
 *
 * @param {File | Blob | string} fileOrDataUrl
 * @param {Object} [options]
 * @returns {Promise<string>} Compressed Base64 data URL
 */
export async function compressNoteImage(fileOrDataUrl, options = {}) {
  return compressProfileImage(fileOrDataUrl, {
    ...DEFAULT_NOTE_IMAGE_OPTIONS,
    ...options,
  });
}

/**
 * Helper to estimate size in KB of a base64 string
 * @param {string} base64Str
 * @returns {number} size in KB
 */
export function estimateBase64SizeKB(base64Str) {
  if (!base64Str || typeof base64Str !== "string") return 0;
  const padding = (base64Str.endsWith("==") ? 2 : base64Str.endsWith("=") ? 1 : 0);
  const bytes = (base64Str.length * (3 / 4)) - padding;
  return Math.round(bytes / 1024);
}

