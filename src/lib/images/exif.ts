/**
 * Lightweight JPEG EXIF / GPS detection and APP1 stripping.
 * Works on raw bytes (browser or Node) — no canvas required.
 */

function readUint16(view: DataView, offset: number, le: boolean): number {
  return le ? view.getUint16(offset, true) : view.getUint16(offset, false);
}

function readUint32(view: DataView, offset: number, le: boolean): number {
  return le ? view.getUint32(offset, true) : view.getUint32(offset, false);
}

/** True if the JPEG buffer contains a GPS IFD (tag 0x8825) in EXIF. */
export function hasGpsExif(data: Uint8Array): boolean {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return false;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let offset = 2;
  while (offset + 4 < data.length) {
    if (data[offset] !== 0xff) break;
    const marker = data[offset + 1];
    if (marker === 0xda) break; // SOS
    const size = view.getUint16(offset + 2, false);
    if (size < 2 || offset + 2 + size > data.length) break;
    if (marker === 0xe1) {
      // APP1
      const start = offset + 4;
      if (
        data[start] === 0x45 &&
        data[start + 1] === 0x78 &&
        data[start + 2] === 0x69 &&
        data[start + 3] === 0x66 &&
        data[start + 4] === 0x00
      ) {
        if (scanExifForGps(view, start + 6, offset + 2 + size)) return true;
      }
    }
    offset += 2 + size;
  }
  return false;
}

function scanExifForGps(
  view: DataView,
  tiffStart: number,
  end: number,
): boolean {
  if (tiffStart + 8 > end) return false;
  const byte0 = view.getUint8(tiffStart);
  const byte1 = view.getUint8(tiffStart + 1);
  const le = byte0 === 0x49 && byte1 === 0x49;
  if (!le && !(byte0 === 0x4d && byte1 === 0x4d)) return false;
  const ifd0 = tiffStart + readUint32(view, tiffStart + 4, le);
  return scanIfdForGpsTag(view, ifd0, tiffStart, end, le);
}

function scanIfdForGpsTag(
  view: DataView,
  ifd: number,
  tiffStart: number,
  end: number,
  le: boolean,
): boolean {
  if (ifd + 2 > end) return false;
  const count = readUint16(view, ifd, le);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > end) return false;
    const tag = readUint16(view, entry, le);
    if (tag === 0x8825) {
      // GPSInfo IFD pointer — presence is enough for our reject rule
      return true;
    }
  }
  return false;
}

/**
 * Remove APP1 (EXIF) segments from a JPEG. Other segments kept.
 * Returns a new buffer; if not JPEG, returns the original.
 */
export function stripJpegExif(data: Uint8Array): Uint8Array {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return data;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const out: number[] = [0xff, 0xd8];
  let offset = 2;
  while (offset + 4 < data.length) {
    if (data[offset] !== 0xff) {
      // Copy rest (compressed data after markers we understand)
      for (let i = offset; i < data.length; i++) out.push(data[i]);
      break;
    }
    const marker = data[offset + 1];
    if (marker === 0xda) {
      for (let i = offset; i < data.length; i++) out.push(data[i]);
      break;
    }
    if (marker === 0xd9) {
      out.push(0xff, 0xd9);
      break;
    }
    const size = view.getUint16(offset + 2, false);
    if (size < 2 || offset + 2 + size > data.length) {
      for (let i = offset; i < data.length; i++) out.push(data[i]);
      break;
    }
    if (marker !== 0xe1) {
      for (let i = offset; i < offset + 2 + size; i++) out.push(data[i]);
    }
    offset += 2 + size;
  }
  return Uint8Array.from(out);
}
