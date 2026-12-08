export interface ProcessedMediaResult {
  dataUrl: string;
  kind: "image" | "gif" | "video";
  sizeLabel: string;
  dimensions?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isVideoMediaUrl(url: string): boolean {
  const clean = url.trim().toLowerCase();
  return (
    clean.startsWith("data:video/") ||
    /\.(mp4|webm|mov)(\?.*)?$/.test(clean)
  );
}

export function isAnimatedGifUrl(url: string): boolean {
  const clean = url.trim().toLowerCase();
  return clean.startsWith("data:image/gif") || /\.gif(\?.*)?$/.test(clean);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read media file."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function processUploadedMedia(
  file: File,
  options: {
    allowVideoOrGif?: boolean;
    maxWidth?: number;
    quality?: number;
  } = {}
): Promise<ProcessedMediaResult> {
  const { allowVideoOrGif = false, maxWidth = 1400, quality = 0.86 } = options;

  // Preserve animated GIFs without flattening onto a static canvas
  if (file.type === "image/gif") {
    if (file.size > 3 * 1024 * 1024) {
      throw new Error("GIF must be smaller than 3 MB for instant cloud saving.");
    }
    const dataUrl = await readFileAsDataUrl(file);
    return {
      dataUrl,
      kind: "gif",
      sizeLabel: formatBytes(file.size),
    };
  }

  // Short MP4 / WebM video upload support (for hero portrait motion)
  if (file.type.startsWith("video/")) {
    if (!allowVideoOrGif) {
      throw new Error("Please select an image file (PNG, JPG, WebP, or GIF).");
    }
    if (!["video/mp4", "video/webm"].includes(file.type)) {
      throw new Error("Please upload an MP4 or WebM video clip.");
    }
    if (file.size > 3 * 1024 * 1024) {
      throw new Error(
        "Video clip must be under 3 MB (for larger videos, paste a hosted URL)."
      );
    }
    const dataUrl = await readFileAsDataUrl(file);
    return {
      dataUrl,
      kind: "video",
      sizeLabel: formatBytes(file.size),
    };
  }

  if (!file.type.startsWith("image/")) {
    throw new Error(
      allowVideoOrGif
        ? "Unsupported format. Use JPG, PNG, WebP, GIF, MP4, or WebM."
        : "Please select an image file (PNG, JPG, WebP, or GIF)."
    );
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Image must be smaller than 15 MB.");
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("Invalid image file."));
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          dataUrl: rawDataUrl,
          kind: "image",
          sizeLabel: formatBytes(file.size),
          dimensions: `${img.width}×${img.height}`,
        });
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      const outputType =
        file.type === "image/png" || file.type === "image/webp"
          ? "image/webp"
          : "image/jpeg";
      const compressed = canvas.toDataURL(outputType, quality);
      const approxBytes = Math.round((compressed.length * 3) / 4);
      resolve({
        dataUrl: compressed,
        kind: "image",
        sizeLabel: formatBytes(approxBytes),
        dimensions: `${width}×${height}`,
      });
    };
    img.src = rawDataUrl;
  });
}

export async function fileToCompressedDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.86
): Promise<string> {
  const res = await processUploadedMedia(file, {
    allowVideoOrGif: true,
    maxWidth,
    quality,
  });
  return res.dataUrl;
}
