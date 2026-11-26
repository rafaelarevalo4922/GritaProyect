import "server-only";
import type { CrackAnalyzer, RawCrackAnalysis } from "./types";
import { CRACK_ANALYSIS_PROMPT } from "./prompt";

/**
 * OpenAI vision adapter. Only constructed when AI_PROVIDER=openai and a key exists.
 * Failures throw — callers must fall back to the manual path.
 */
export class OpenAiCrackAnalyzer implements CrackAnalyzer {
  constructor(
    private readonly apiKey: string,
    private readonly model = process.env.AI_MODEL ?? "gpt-4o-mini",
  ) {}

  async analyze(
    images: { bytes: Uint8Array; mimeType: string }[],
  ): Promise<RawCrackAnalysis> {
    const image = images[0];
    if (!image) throw new Error("No image provided");

    const b64 = Buffer.from(image.bytes).toString("base64");
    const dataUrl = `data:${image.mimeType};base64,${b64}`;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: CRACK_ANALYSIS_PROMPT },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: 'Return JSON: {"element","pattern","width","confidence":{"element","pattern","width"},"scaleReferenceDetected","qualityIssues":[]}',
              },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (!res.ok) {
      throw new Error(`OpenAI HTTP ${res.status}`);
    }
    const body = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = body.choices?.[0]?.message?.content;
    if (!raw) throw new Error("Empty OpenAI response");
    const parsed = JSON.parse(raw) as RawCrackAnalysis;
    return {
      element: String(parsed.element ?? "unknown"),
      pattern: String(parsed.pattern ?? "unknown"),
      width: String(parsed.width ?? "unknown"),
      confidence: {
        element: Number(parsed.confidence?.element ?? 0.5),
        pattern: Number(parsed.confidence?.pattern ?? 0.5),
        width: Number(parsed.confidence?.width ?? 0.5),
      },
      scaleReferenceDetected: Boolean(parsed.scaleReferenceDetected),
      qualityIssues: Array.isArray(parsed.qualityIssues)
        ? parsed.qualityIssues.map(String)
        : [],
    };
  }
}
