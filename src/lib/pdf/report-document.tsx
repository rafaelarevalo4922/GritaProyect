import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ShareReportPayload } from "@/lib/report/share";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#142033",
  },
  title: { fontSize: 18, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  meta: { fontSize: 9, color: "#5a544c", marginBottom: 16 },
  h2: { fontSize: 13, fontFamily: "Helvetica-Bold", marginTop: 14, marginBottom: 6 },
  row: { marginBottom: 4 },
  footnote: { fontSize: 8, color: "#5a544c", marginTop: 2, marginBottom: 4 },
  disclaimer: {
    marginTop: 24,
    padding: 10,
    fontSize: 9,
    backgroundColor: "#ebe7e1",
    color: "#3d4a5c",
  },
});

type Props = {
  report: ShareReportPayload;
  disclaimer: string;
  title: string;
};

/**
 * PDF section order per R53.1:
 * summary → why → what to do → seismic context → data and methods → disclaimer
 * (X-ray / live map sections are HTML-only.)
 */
export function ReportDocument({ report, disclaimer, title }: Props) {
  const footnotes = [
    `1. Hazard source: ${report.provenance?.hazardSource ?? report.hazardLevel ?? "—"}`,
    `2. Soil: ${report.provenance?.soilSource ?? report.soil ?? "user"}`,
    `3. Config/rules: ${report.provenance?.rulesVersion ?? report.configVersion}`,
    `4. AI model: ${report.provenance?.aiModelId ?? "none"}`,
    `5. App: ${report.provenance?.appVersion ?? "—"}`,
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Grieta — {title}</Text>
        <Text style={styles.meta}>
          {report.completedAt.slice(0, 10)} · config {report.configVersion}
          {report.city ? ` · ${report.city}` : ""}
        </Text>

        <Text style={styles.h2}>1. Summary</Text>
        <Text style={styles.row}>
          {report.level.toUpperCase()} · risk index {report.riskIndex}*
        </Text>
        <Text style={styles.footnote}>
          * Home vulnerability index from screening rules (not an earthquake
          probability). Config {report.configVersion}.
        </Text>
        {report.confidence ? (
          <Text style={styles.row}>
            Confidence: {report.confidence.band} (
            {Math.round(report.confidence.score * 100)}%)
          </Text>
        ) : null}

        <Text style={styles.h2}>2. Why</Text>
        {report.reasons.slice(0, 8).map((r) => (
          <Text key={`${r.code}-${r.contribution}`} style={styles.row}>
            • {r.code} ({r.contribution})
          </Text>
        ))}

        <Text style={styles.h2}>3. What to do</Text>
        {report.recommendations.map((a) => (
          <Text key={a.code} style={styles.row}>
            • [{a.urgency}] {a.code}
          </Text>
        ))}

        <Text style={styles.h2}>4. Seismic context</Text>
        <Text style={styles.row}>
          Hazard {report.hazardLevel ?? "—"}¹ · soil {report.soil ?? "—"}² ·
          typology {report.typology ?? "—"} · floors {report.floors ?? "—"}
        </Text>
        <Text style={styles.footnote}>
          Zone history, recurrence and tsunami (if coastal) are on the shared
          HTML report / result view with USGS ComCat and NOAA NCEI citations.
        </Text>

        <Text style={styles.h2}>5. Scenario impact</Text>
        <Text style={styles.row}>
          See result view: Modified Mercalli descriptions (USGS MMI scale).
          Labelled scenario, not a forecast.
        </Text>

        <Text style={styles.h2}>6. Data and methods</Text>
        {footnotes.map((line) => (
          <Text key={line} style={styles.row}>
            {line}
          </Text>
        ))}

        <View style={styles.disclaimer}>
          <Text>{disclaimer}</Text>
          <Text style={{ marginTop: 6 }}>
            This is a long-term screening report, not an earthquake forecast.
            Nobody can predict when an earthquake will occur.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
