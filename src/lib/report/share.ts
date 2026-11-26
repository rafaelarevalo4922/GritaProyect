import { randomBytes } from "crypto";
import type {
  Diagnosis,
  DiagnosisProvenance,
  Level,
  Soil,
  Typology,
} from "@/domain/types";

export type ShareReportPayload = {
  v: 1;
  level: Level;
  riskIndex: number;
  reasons: Diagnosis["reasons"];
  recommendations: Diagnosis["recommendations"];
  redFlags: Diagnosis["redFlags"];
  configVersion: string;
  city?: string;
  countryCode?: string;
  soil?: Soil;
  hazardLevel?: 1 | 2 | 3 | 4;
  typology?: Typology;
  floors?: number;
  completedAt: string;
  provenance?: DiagnosisProvenance;
  confidence?: Diagnosis["confidence"];
};

/** Opaque token ≥ 128 bits (24 random bytes, base64url). */
export function randomShareToken(): string {
  return randomBytes(24).toString("base64url");
}

type SharedRpcRow = {
  level?: Level;
  risk_index?: number;
  diagnosis?: Diagnosis | null;
  typology?: Typology | null;
  floors?: number | null;
  soil?: Soil | null;
  hazard_level?: number | null;
  city?: string | null;
  country_code?: string | null;
  completed_at?: string | null;
  config_version?: string | null;
};

export function payloadFromSharedRow(
  row: SharedRpcRow | null,
): ShareReportPayload | null {
  if (!row?.level || row.risk_index == null || !row.diagnosis) return null;
  const diagnosis = row.diagnosis;
  return {
    v: 1,
    level: row.level,
    riskIndex: Number(row.risk_index),
    reasons: diagnosis.reasons ?? [],
    recommendations: diagnosis.recommendations ?? [],
    redFlags: diagnosis.redFlags ?? [],
    configVersion: row.config_version ?? diagnosis.configVersion ?? "",
    city: row.city ?? undefined,
    countryCode: row.country_code ?? undefined,
    soil: row.soil ?? undefined,
    typology: row.typology ?? undefined,
    floors: row.floors ?? undefined,
    hazardLevel: (row.hazard_level as 1 | 2 | 3 | 4 | null) ?? undefined,
    completedAt: row.completed_at ?? new Date().toISOString(),
    provenance: diagnosis.provenance,
    confidence: diagnosis.confidence,
  };
}

export function assertNoExactCoords(payload: ShareReportPayload): boolean {
  const unsafe = payload as ShareReportPayload & {
    lat?: unknown;
    lng?: unknown;
    address?: unknown;
  };
  return unsafe.lat == null && unsafe.lng == null && unsafe.address == null;
}
