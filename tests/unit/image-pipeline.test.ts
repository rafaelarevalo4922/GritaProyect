import { describe, expect, it } from "vitest";
import { hasGpsExif, stripJpegExif } from "@/lib/images/exif";
import { assessQuality, laplacianVariance, meanLuminance } from "@/lib/images/quality";

/**
 * Minimal JPEG with an APP1 EXIF segment that declares a GPS IFD pointer
 * (tag 0x8825). Enough for hasGpsExif / stripJpegExif unit tests.
 */
function buildJpegWithGpsExif(): Uint8Array {
  // SOI
  const parts: number[] = [0xff, 0xd8];

  // Build a tiny TIFF/EXIF with IFD0 containing GPSInfo tag
  // Byte order II, magic 42, IFD0 at offset 8
  const tiff: number[] = [];
  // "Exif\0\0"
  const exifHeader = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00];
  // TIFF header
  tiff.push(0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00);
  // IFD0: 1 entry
  tiff.push(0x01, 0x00);
  // Tag GPSInfo (0x8825), type LONG (4), count 1, value/offset 0x0000001A
  tiff.push(0x25, 0x88, 0x04, 0x00, 0x01, 0x00, 0x00, 0x00, 0x1a, 0x00, 0x00, 0x00);
  // next IFD = 0
  tiff.push(0x00, 0x00, 0x00, 0x00);
  // dummy GPS IFD at 0x1A relative to TIFF start (pad)
  while (tiff.length < 0x1a) tiff.push(0x00);
  tiff.push(0x00, 0x00); // 0 entries

  const app1Payload = [...exifHeader, ...tiff];
  const app1Size = app1Payload.length + 2;
  parts.push(0xff, 0xe1, (app1Size >> 8) & 0xff, app1Size & 0xff, ...app1Payload);

  // Minimal SOF-less path: SOS + EOI (not a valid image, but fine for marker scan)
  parts.push(0xff, 0xda, 0x00, 0x08, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00);
  parts.push(0xff, 0xd9);
  return Uint8Array.from(parts);
}

describe("EXIF GPS strip", () => {
  it("detects GPS EXIF and strips it", () => {
    const withGps = buildJpegWithGpsExif();
    expect(hasGpsExif(withGps)).toBe(true);
    const stripped = stripJpegExif(withGps);
    expect(hasGpsExif(stripped)).toBe(false);
    expect(stripped[0]).toBe(0xff);
    expect(stripped[1]).toBe(0xd8);
  });
});

describe("image quality performance", () => {
  it("laplacian on ~480px frame stays under 40ms", () => {
    const w = 480;
    const h = 360;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      const v = (i / 4) % 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    const start = performance.now();
    const variance = laplacianVariance(data, w, h);
    const elapsed = performance.now() - start;
    expect(variance).toBeGreaterThanOrEqual(0);
    expect(elapsed).toBeLessThan(40);
  });
});

describe("image quality", () => {
  it("flags a flat (blurry) image", () => {
    const w = 32;
    const h = 32;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 128;
      data[i + 1] = 128;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
    const variance = laplacianVariance(data, w, h);
    expect(variance).toBeLessThan(1);
    const q = assessQuality(data, w, h, {
      blurMinVariance: 80,
      darkMaxLuminance: 40,
      brightMinLuminance: 15,
    });
    expect(q.isBlurry).toBe(true);
  });

  it("flags a dark image", () => {
    const w = 16;
    const h = 16;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 5;
      data[i + 1] = 5;
      data[i + 2] = 5;
      data[i + 3] = 255;
    }
    expect(meanLuminance(data)).toBeLessThan(40);
    const q = assessQuality(data, w, h, {
      blurMinVariance: 80,
      darkMaxLuminance: 40,
      brightMinLuminance: 15,
    });
    expect(q.isDark).toBe(true);
  });

  it("gives higher blur variance to a sharp checkerboard", () => {
    const w = 32;
    const h = 32;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = (x + y) % 2 === 0 ? 0 : 255;
        const i = (y * w + x) * 4;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
    }
    expect(laplacianVariance(data, w, h)).toBeGreaterThan(80);
  });
});
