import type { CrackAnalyzer } from "./types";
import { MockCrackAnalyzer } from "./mock";
import { OpenAiCrackAnalyzer } from "./openai";
import { getFeatures } from "@/lib/features";

/**
 * Factory for CrackAnalyzer.
 * Demo / tests / FEATURE_REAL_AI=false → mock.
 * AI_PROVIDER=openai + key → real adapter (failures bubble to API for manual path).
 */
export function createCrackAnalyzer(opts?: {
  forceMock?: boolean;
}): CrackAnalyzer {
  if (opts?.forceMock) return new MockCrackAnalyzer();

  const provider = (process.env.AI_PROVIDER ?? "mock").toLowerCase();
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  const features = getFeatures();

  if (demo || !features.realAI || provider === "mock") {
    return new MockCrackAnalyzer();
  }

  if (provider === "openai") {
    const key = process.env.AI_API_KEY;
    if (!key) return new MockCrackAnalyzer();
    return new OpenAiCrackAnalyzer(key);
  }

  return new MockCrackAnalyzer();
}

/** True when the live vision path will receive image bytes (not fixture hints). */
export function usesRealVisionBytes(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return false;
  if (!getFeatures().realAI) return false;
  const provider = (process.env.AI_PROVIDER ?? "mock").toLowerCase();
  if (provider === "mock" || provider === "") return false;
  return Boolean(process.env.AI_API_KEY);
}
