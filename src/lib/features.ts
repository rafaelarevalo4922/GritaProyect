import { readFileSync } from "fs";
import path from "path";

export type FeatureFlags = {
  institutionalView: boolean;
  reminders: boolean;
  prosDirectory: boolean;
  liveOverlay: boolean;
  realAI: boolean;
  countryEC: boolean;
  xrayView: boolean;
};

const DEFAULTS: FeatureFlags = {
  institutionalView: false,
  reminders: true,
  prosDirectory: true,
  liveOverlay: false,
  realAI: false,
  countryEC: false,
  xrayView: true,
};

function envBool(name: string): boolean | undefined {
  const v = process.env[name];
  if (v == null || v === "") return undefined;
  if (v === "1" || v.toLowerCase() === "true") return true;
  if (v === "0" || v.toLowerCase() === "false") return false;
  return undefined;
}

function loadFile(): Partial<FeatureFlags> {
  try {
    const raw = readFileSync(
      path.join(process.cwd(), "config", "features.json"),
      "utf8",
    );
    return JSON.parse(raw) as Partial<FeatureFlags>;
  } catch {
    return {};
  }
}

/** Server-safe feature flags: config/features.json + FEATURE_* env overrides. */
export function getFeatures(): FeatureFlags {
  const file = loadFile();
  return {
    institutionalView:
      envBool("FEATURE_INSTITUTIONAL_VIEW") ??
      file.institutionalView ??
      DEFAULTS.institutionalView,
    reminders:
      envBool("FEATURE_REMINDERS") ?? file.reminders ?? DEFAULTS.reminders,
    prosDirectory:
      envBool("FEATURE_PROS_DIRECTORY") ??
      file.prosDirectory ??
      DEFAULTS.prosDirectory,
    liveOverlay:
      envBool("FEATURE_LIVE_OVERLAY") ??
      file.liveOverlay ??
      DEFAULTS.liveOverlay,
    realAI: envBool("FEATURE_REAL_AI") ?? file.realAI ?? DEFAULTS.realAI,
    countryEC:
      envBool("FEATURE_COUNTRY_EC") ?? file.countryEC ?? DEFAULTS.countryEC,
    xrayView:
      envBool("FEATURE_XRAY_VIEW") ?? file.xrayView ?? DEFAULTS.xrayView,
  };
}

/** Client-exposed subset via NEXT_PUBLIC_FEATURES JSON or defaults. */
export function getPublicFeatures(): FeatureFlags {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_FEATURES) {
    try {
      return { ...DEFAULTS, ...JSON.parse(process.env.NEXT_PUBLIC_FEATURES) };
    } catch {
      /* fall through */
    }
  }
  // Browser: bake from build-time public defaults matching config for demo.
  return {
    ...DEFAULTS,
    institutionalView: false,
    liveOverlay: false,
    realAI: false,
    countryEC: false,
  };
}
