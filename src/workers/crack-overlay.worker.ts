/**
 * Guidance-only crack/coin overlay worker.
 * Downscales frames, runs Sobel edges + simple Hough line + coin circle heuristic.
 * Never writes width bands — UI confirmation remains the source of truth.
 */

export type OverlayIn = {
  type: "frame";
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

export type OverlayOut = {
  type: "overlay";
  line: { x1: number; y1: number; x2: number; y2: number } | null;
  coin: { cx: number; cy: number; r: number } | null;
  fpsHint: number;
};

function grayscale(
  data: Uint8ClampedArray,
  w: number,
  h: number,
): Float32Array {
  const out = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    out[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return out;
}

function sobel(gray: Float32Array, w: number, h: number): Float32Array {
  const mag = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -gray[i - w - 1] +
        gray[i - w + 1] -
        2 * gray[i - 1] +
        2 * gray[i + 1] -
        gray[i + w - 1] +
        gray[i + w + 1];
      const gy =
        -gray[i - w - 1] -
        2 * gray[i - w] -
        gray[i - w + 1] +
        gray[i + w - 1] +
        2 * gray[i + w] +
        gray[i + w + 1];
      mag[i] = Math.hypot(gx, gy);
    }
  }
  return mag;
}

function dominantLine(
  mag: Float32Array,
  w: number,
  h: number,
): OverlayOut["line"] {
  let best = { score: 0, x1: 0, y1: 0, x2: 0, y2: 0 };
  const step = 4;
  for (let y = step; y < h - step; y += step) {
    for (let x = step; x < w - step; x += step) {
      const i = y * w + x;
      if (mag[i] < 40) continue;
      // Probe 4 angles
      for (const ang of [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) {
        let score = 0;
        for (let t = -20; t <= 20; t++) {
          const xx = Math.round(x + Math.cos(ang) * t);
          const yy = Math.round(y + Math.sin(ang) * t);
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          score += mag[yy * w + xx];
        }
        if (score > best.score) {
          best = {
            score,
            x1: x + Math.cos(ang) * -24,
            y1: y + Math.sin(ang) * -24,
            x2: x + Math.cos(ang) * 24,
            y2: y + Math.sin(ang) * 24,
          };
        }
      }
    }
  }
  if (best.score < 800) return null;
  return { x1: best.x1, y1: best.y1, x2: best.x2, y2: best.y2 };
}

function detectCoin(
  gray: Float32Array,
  w: number,
  h: number,
): OverlayOut["coin"] {
  // Look for a bright/dark circular blob near the bottom third (coin guide).
  let best: { cx: number; cy: number; r: number; score: number } | null = null;
  const y0 = Math.floor(h * 0.55);
  for (let y = y0; y < h - 8; y += 3) {
    for (let x = 8; x < w - 8; x += 3) {
      for (const r of [6, 8, 10, 12]) {
        let rim = 0;
        let n = 0;
        for (let a = 0; a < Math.PI * 2; a += 0.4) {
          const xx = Math.round(x + Math.cos(a) * r);
          const yy = Math.round(y + Math.sin(a) * r);
          if (xx < 1 || yy < 1 || xx >= w - 1 || yy >= h - 1) continue;
          const c = gray[y * w + x];
          const e = gray[yy * w + xx];
          rim += Math.abs(c - e);
          n++;
        }
        if (!n) continue;
        const score = rim / n;
        if (score > 18 && (!best || score > best.score)) {
          best = { cx: x, cy: y, r, score };
        }
      }
    }
  }
  return best ? { cx: best.cx, cy: best.cy, r: best.r } : null;
}

let last = 0;

self.onmessage = (ev: MessageEvent<OverlayIn>) => {
  if (ev.data?.type !== "frame") return;
  const t0 = performance.now();
  const { width, height, data } = ev.data;
  // Downscale target ~320px wide
  const scale = Math.min(1, 320 / width);
  const w = Math.max(32, Math.floor(width * scale));
  const h = Math.max(32, Math.floor(height * scale));
  // Nearest-neighbor downsample into a temp buffer
  const small = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.min(width - 1, Math.floor(x / scale));
      const sy = Math.min(height - 1, Math.floor(y / scale));
      const si = (sy * width + sx) * 4;
      const di = (y * w + x) * 4;
      small[di] = data[si];
      small[di + 1] = data[si + 1];
      small[di + 2] = data[si + 2];
      small[di + 3] = 255;
    }
  }
  const gray = grayscale(small, w, h);
  const mag = sobel(gray, w, h);
  const line = dominantLine(mag, w, h);
  const coin = detectCoin(gray, w, h);
  const dt = performance.now() - t0;
  const fpsHint = dt > 0 ? 1000 / dt : 60;
  last = fpsHint;
  const out: OverlayOut = {
    type: "overlay",
    line: line
      ? {
          x1: line.x1 / scale,
          y1: line.y1 / scale,
          x2: line.x2 / scale,
          y2: line.y2 / scale,
        }
      : null,
    coin: coin
      ? {
          cx: coin.cx / scale,
          cy: coin.cy / scale,
          r: coin.r / scale,
        }
      : null,
    fpsHint: last,
  };
  (self as unknown as Worker).postMessage(out);
};

export {};
