export type ImageQuality = {
  blurVariance: number;
  meanLuminance: number;
  isBlurry: boolean;
  isDark: boolean;
};

export type QualityThresholds = {
  blurMinVariance: number;
  darkMaxLuminance: number;
  brightMinLuminance: number;
};

/**
 * Laplacian variance on grayscale luminance (higher = sharper).
 * `data` is RGBA ImageData.data.
 */
export function laplacianVariance(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): number {
  if (width < 3 || height < 3) return 0;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap =
        -4 * gray[i] +
        gray[i - 1] +
        gray[i + 1] +
        gray[i - width] +
        gray[i + width];
      sum += lap;
      sumSq += lap * lap;
      n++;
    }
  }
  if (n === 0) return 0;
  const mean = sum / n;
  return sumSq / n - mean * mean;
}

export function meanLuminance(
  data: Uint8ClampedArray,
): number {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    n++;
  }
  return n === 0 ? 0 : sum / n;
}

export function assessQuality(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  thresholds: QualityThresholds,
): ImageQuality {
  const blurVariance = laplacianVariance(data, width, height);
  const mean = meanLuminance(data);
  return {
    blurVariance,
    meanLuminance: mean,
    isBlurry: blurVariance < thresholds.blurMinVariance,
    isDark: mean < thresholds.darkMaxLuminance,
  };
}
