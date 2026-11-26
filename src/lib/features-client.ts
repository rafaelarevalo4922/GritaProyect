"use client";

export type ClientFeatureFlags = {
  institutionalView: boolean;
  reminders: boolean;
  prosDirectory: boolean;
  liveOverlay: boolean;
  realAI: boolean;
  countryEC: boolean;
  xrayView: boolean;
};

/**
 * Client flags. Prefer NEXT_PUBLIC_FEATURES JSON; otherwise demo-safe defaults
 * matching config/features.json for the hackathon build.
 */
export function getClientFeatures(): ClientFeatureFlags {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_FEATURES) {
    try {
      return JSON.parse(process.env.NEXT_PUBLIC_FEATURES) as ClientFeatureFlags;
    } catch {
      /* fall through */
    }
  }
  return {
    institutionalView: false,
    reminders: true,
    prosDirectory: true,
    liveOverlay: false,
    realAI: false,
    countryEC: false,
    xrayView: true,
  };
}
