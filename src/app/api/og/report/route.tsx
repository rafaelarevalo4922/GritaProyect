import { ImageResponse } from "next/og";

export const runtime = "edge";

/**
 * Open Graph card for shared reports — city + level only, never an address.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const level = (searchParams.get("level") ?? "yellow").toLowerCase();
  const city = searchParams.get("city") ?? "Latin America";
  const safeCity = city.slice(0, 40).replace(/[<>]/g, "");

  const colors: Record<string, { bg: string; fg: string; word: string }> = {
    green: { bg: "#e8f5e4", fg: "#3b6d11", word: "GREEN" },
    yellow: { bg: "#fff4e0", fg: "#b54708", word: "YELLOW" },
    red: { bg: "#fde8e6", fg: "#b42318", word: "RED" },
  };
  const c = colors[level] ?? colors.yellow;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 48,
          background: "linear-gradient(160deg, #1a2230 0%, #2a3340 55%, #3d2a28 100%)",
          color: "#f5f1ea",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 1 }}>
          Grieta
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 180,
              height: 64,
              borderRadius: 12,
              background: c.bg,
              color: c.fg,
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            {c.word}
          </div>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 700 }}>
            Pre-diagnosis · {safeCity}
          </div>
          <div style={{ display: "flex", fontSize: 20, opacity: 0.85, maxWidth: 900 }}>
            Rapid visual screening — not a structural certificate.
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
