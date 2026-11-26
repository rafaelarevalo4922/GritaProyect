export type RawCrackAnalysis = {
  element: string;
  pattern: string;
  width: string;
  confidence: {
    element: number;
    pattern: number;
    width: number;
  };
  scaleReferenceDetected: boolean;
  qualityIssues: string[];
};

export interface CrackAnalyzer {
  analyze(images: { bytes: Uint8Array; mimeType: string }[]): Promise<RawCrackAnalysis>;
}
