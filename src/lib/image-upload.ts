const MAX_DIMENSION = 1400;
const QUALITY = 0.85;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image_load_failed"));
    };
    image.src = url;
  });
}

function renameExtension(name: string, extension: string): string {
  const base = name.replace(/\.[^.]+$/, "").trim() || "foto";
  return `${base}.${extension}`;
}

/**
 * Downscales a photo in the browser before uploading it.
 * Keeps the exact aspect ratio, caps the longest side at `maxDimension`
 * and re-encodes as JPEG (or WebP for PNG) at quality 0.85.
 * Returns the original file when it is already small, is a vector/animation
 * or when the canvas pipeline is not available.
 */
export async function downscaleImage(
  file: File,
  maxDimension = MAX_DIMENSION,
): Promise<File> {
  if (typeof document === "undefined" || typeof Image === "undefined") return file;
  if (!file.type.startsWith("image/")) return file;
  if (file.type === "image/svg+xml" || file.type === "image/gif") return file;

  let image: HTMLImageElement;
  try {
    image = await loadImage(file);
  } catch {
    return file;
  }

  const { naturalWidth: width, naturalHeight: height } = image;
  const longest = Math.max(width, height);
  if (!longest || longest <= maxDimension) return file;

  const scale = maxDimension / longest;
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) return file;

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, targetWidth, targetHeight);

  const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
  const extension = outputType === "image/webp" ? "webp" : "jpg";

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, outputType, QUALITY);
  });
  if (!blob) return file;

  return new File([blob], renameExtension(file.name, extension), {
    type: outputType,
    lastModified: Date.now(),
  });
}
