import type { CrackAnalyzer, RawCrackAnalysis } from "./types";

export const MOCK_CRACK_FIXTURES: Record<string, RawCrackAnalysis> = {
  hairline_plaster: {
    element: "plaster_only",
    pattern: "map_pattern",
    width: "hairline",
    confidence: { element: 0.9, pattern: 0.85, width: 0.8 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  diagonal_fine_lbw: {
    element: "load_bearing_wall",
    pattern: "diagonal",
    width: "fine",
    confidence: { element: 0.88, pattern: 0.9, width: 0.7 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  x_wide_wall: {
    element: "load_bearing_wall",
    pattern: "x_shape",
    width: "wide",
    confidence: { element: 0.92, pattern: 0.86, width: 0.75 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  horizontal_column: {
    element: "column",
    pattern: "horizontal",
    width: "fine",
    confidence: { element: 0.91, pattern: 0.88, width: 0.7 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  vertical_beam: {
    element: "beam",
    pattern: "vertical",
    width: "hairline",
    confidence: { element: 0.8, pattern: 0.78, width: 0.72 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  no_scale: {
    element: "load_bearing_wall",
    pattern: "diagonal",
    width: "fine",
    confidence: { element: 0.7, pattern: 0.65, width: 0.2 },
    scaleReferenceDetected: false,
    qualityIssues: ["no_scale_reference"],
  },
  stair_step_wall: {
    element: "load_bearing_wall",
    pattern: "stair_step",
    width: "fine",
    confidence: { element: 0.8, pattern: 0.75, width: 0.7 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  foundation_wide: {
    element: "foundation_base",
    pattern: "diagonal",
    width: "wide",
    confidence: { element: 0.85, pattern: 0.8, width: 0.78 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  partition_diagonal: {
    element: "partition_wall",
    pattern: "diagonal",
    width: "fine",
    confidence: { element: 0.82, pattern: 0.84, width: 0.7 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  column_wide: {
    element: "column",
    pattern: "horizontal",
    width: "wide",
    confidence: { element: 0.9, pattern: 0.85, width: 0.8 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  slab_map: {
    element: "slab_ceiling",
    pattern: "map_pattern",
    width: "hairline",
    confidence: { element: 0.78, pattern: 0.8, width: 0.75 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  beam_diagonal: {
    element: "beam",
    pattern: "diagonal",
    width: "fine",
    confidence: { element: 0.83, pattern: 0.8, width: 0.72 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  wall_vertical: {
    element: "load_bearing_wall",
    pattern: "vertical",
    width: "fine",
    confidence: { element: 0.86, pattern: 0.82, width: 0.7 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  plaster_fine: {
    element: "plaster_only",
    pattern: "map_pattern",
    width: "fine",
    confidence: { element: 0.88, pattern: 0.84, width: 0.76 },
    scaleReferenceDetected: true,
    qualityIssues: [],
  },
  unknown_dark: {
    element: "unknown",
    pattern: "unknown",
    width: "unknown",
    confidence: { element: 0.2, pattern: 0.2, width: 0.1 },
    scaleReferenceDetected: false,
    qualityIssues: ["too_dark"],
  },
};

function pickFixture(hint: string): RawCrackAnalysis {
  const lower = hint.toLowerCase();
  for (const key of Object.keys(MOCK_CRACK_FIXTURES) as Array<
    keyof typeof MOCK_CRACK_FIXTURES
  >) {
    if (lower.includes(key)) return MOCK_CRACK_FIXTURES[key];
  }
  if (lower.includes("plaster") || lower.includes("hairline")) {
    return MOCK_CRACK_FIXTURES.hairline_plaster;
  }
  if (lower.includes("x_shape") || lower.includes("x_wide")) {
    return MOCK_CRACK_FIXTURES.x_wide_wall;
  }
  if (lower.includes("noscale") || lower.includes("no_scale")) {
    return MOCK_CRACK_FIXTURES.no_scale;
  }
  if (lower.includes("column") || lower.includes("horizontal")) {
    return MOCK_CRACK_FIXTURES.horizontal_column;
  }
  if (lower.includes("beam") || lower.includes("vertical")) {
    return MOCK_CRACK_FIXTURES.vertical_beam;
  }
  if (lower.includes("wide")) {
    return MOCK_CRACK_FIXTURES.x_wide_wall;
  }
  return MOCK_CRACK_FIXTURES.diagonal_fine_lbw;
}

export class MockCrackAnalyzer implements CrackAnalyzer {
  async analyze(
    images: { bytes: Uint8Array; mimeType: string }[],
  ): Promise<RawCrackAnalysis> {
    const hint = images[0] ? String(images[0].bytes.length) : "default";
    // Prefer ASCII name smuggled in trailing bytes for tests
    const text = new TextDecoder().decode(images[0]?.bytes.slice(0, 64) ?? []);
    return structuredClone(pickFixture(text || hint));
  }
}

/** Test helper: analyze by fixture id directly. */
export function mockAnalyzeById(id: keyof typeof MOCK_CRACK_FIXTURES): RawCrackAnalysis {
  return structuredClone(MOCK_CRACK_FIXTURES[id]);
}
