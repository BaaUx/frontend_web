const MAX_DIMENSION = 1400;
const QUALITY = 0.85;
const OUTPUT_TYPE = "image/jpeg";
const UNSUPPORTED_IMAGE_MESSAGE =
  "Tu teléfono tomó la foto en formato HEIC no compatible. Sube una imagen JPG/PNG o cambia el formato de cámara a Más compatible.";

const SUPPORTED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "heic", "heif"]);

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

function extensionOf(name: string): string {
  const match = /\.([^.]+)$/.exec(name.trim().toLowerCase());
  return match?.[1] ?? "";
}

/**
 * Algunos navegadores móviles entregan fotos de cámara con `file.type === ""`.
 * En ese caso se acepta cualquier extensión conocida (o sin extensión) y se
 * intenta decodificar; si el formato real no es compatible, se lanza un error.
 */
function looksLikeImage(file: File): boolean {
  const type = file.type.toLowerCase();
  if (type.startsWith("image/")) return true;
  if (type === "") {
    const extension = extensionOf(file.name);
    return extension === "" || SUPPORTED_EXTENSIONS.has(extension);
  }
  return false;
}

function renameExtension(name: string, extension: string): string {
  const base = name.replace(/\.[^.]+$/, "").trim() || "foto";
  return `${base}.${extension}`;
}

function loadImageElement(file: File): Promise<{ image: HTMLImageElement; url: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(UNSUPPORTED_IMAGE_MESSAGE));
    };
    image.src = url;
  });
}

async function decodeImage(file: File): Promise<DecodedImage> {
  // `createImageBitmap` decodifica fuera del DOM y usa mucha menos memoria que
  // `Image` + Object URL en fotos de 48 MP. Si falla, se conserva el respaldo.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        dispose: () => bitmap.close(),
      };
    } catch {
      // Puede ser HEIC/HEIF no soportado; se intenta con `<img>` antes de fallar.
    }
  }

  const { image, url } = await loadImageElement(file);
  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    dispose: () => {
      URL.revokeObjectURL(url);
      image.src = "";
    },
  };
}

/**
 * Downscales a photo in the browser before uploading it.
 * Accepts camera files even when the MIME type is empty (detects the extension)
 * and always re-encodes to JPEG so `POST /api/uploads/image` receives a
 * compatible file. Caps the longest side at `maxDimension` and uses quality 0.85.
 * Throws a descriptive Spanish error when the browser cannot decode the file.
 */
export async function downscaleImage(
  file: File,
  maxDimension = MAX_DIMENSION,
): Promise<File> {
  if (typeof document === "undefined") return file;
  if (!looksLikeImage(file)) {
    throw new Error("Selecciona una imagen JPG, PNG o WebP.");
  }

  let decoded: DecodedImage;
  try {
    decoded = await decodeImage(file);
  } catch {
    throw new Error(UNSUPPORTED_IMAGE_MESSAGE);
  }

  try {
    const { width, height } = decoded;
    if (!width || !height) throw new Error(UNSUPPORTED_IMAGE_MESSAGE);

    const longest = Math.max(width, height);
    const scale = longest > maxDimension ? maxDimension / longest : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No pudimos procesar la imagen en este dispositivo.");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    // JPEG no admite transparencia: se aplana sobre blanco.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.drawImage(decoded.source, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, OUTPUT_TYPE, QUALITY);
    });
    if (!blob) throw new Error("No pudimos convertir la foto. Intenta de nuevo.");

    return new File([blob], renameExtension(file.name, "jpg"), {
      type: OUTPUT_TYPE,
      lastModified: Date.now(),
    });
  } finally {
    decoded.dispose();
  }
}
