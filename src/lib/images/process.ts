import { hasGpsExif, stripJpegExif } from "./exif";
import { assessQuality, type ImageQuality } from "./quality";

export type ProcessImageResult = {
  blob: Blob;
  bytes: Uint8Array;
  width: number;
  height: number;
  quality: ImageQuality;
  hadGpsExif: boolean;
};

const DEFAULT_THRESHOLDS = {
  blurMinVariance: 80,
  darkMaxLuminance: 40,
  brightMinLuminance: 15,
};

/**
 * Browser pipeline: decode → resize ≤ maxEdge → JPEG re-encode (drops EXIF)
 * → quality scores. Also strips APP1 as a belt-and-suspenders step.
 */
export async function processImageFile(
  file: Blob,
  options: {
    maxEdgePx?: number;
    jpegQuality?: number;
    thresholds?: typeof DEFAULT_THRESHOLDS;
  } = {},
): Promise<ProcessImageResult> {
  const maxEdgePx = options.maxEdgePx ?? 2000;
  const jpegQuality = options.jpegQuality ?? 0.85;
  const thresholds = options.thresholds ?? DEFAULT_THRESHOLDS;

  const inputBytes = new Uint8Array(await file.arrayBuffer());
  const hadGpsExif = hasGpsExif(inputBytes);

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdgePx / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas 2D unavailable");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // Quality on a downsampled frame — Laplacian on full ≤2000px stalls the UI.
  const qualityMaxEdge = 480;
  const qScale = Math.min(1, qualityMaxEdge / Math.max(width, height));
  let qWidth = width;
  let qHeight = height;
  let qData: Uint8ClampedArray;
  if (qScale < 1) {
    qWidth = Math.max(1, Math.round(width * qScale));
    qHeight = Math.max(1, Math.round(height * qScale));
    const sample = document.createElement("canvas");
    sample.width = qWidth;
    sample.height = qHeight;
    const sctx = sample.getContext("2d");
    if (!sctx) throw new Error("Canvas 2D unavailable");
    sctx.drawImage(canvas, 0, 0, qWidth, qHeight);
    qData = sctx.getImageData(0, 0, qWidth, qHeight).data;
  } else {
    qData = ctx.getImageData(0, 0, width, height).data;
  }
  const quality = assessQuality(qData, qWidth, qHeight, thresholds);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("JPEG encode failed"))),
      "image/jpeg",
      jpegQuality,
    );
  });

  const encoded = new Uint8Array(await blob.arrayBuffer());
  const cleaned = hasGpsExif(encoded) ? stripJpegExif(encoded) : encoded;
  const out = Uint8Array.from(cleaned);

  return {
    blob: new Blob([out], { type: "image/jpeg" }),
    bytes: out,
    width,
    height,
    quality,
    hadGpsExif,
  };
}
