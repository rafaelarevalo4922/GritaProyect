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

export function ReportDocument({ report, disclaimer, title }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Grieta — {title}</Text>
        <Text style={styles.meta}>
          {report.completedAt.slice(0, 10)} · config {report.configVersion}
          {report.city ? ` · ${report.city}` : ""}
        </Text>

        <Text style={styles.h2}>Level</Text>
        <Text style={styles.row}>
          {report.level.toUpperCase()} · risk index {report.riskIndex}
        </Text>

        <Text style={styles.h2}>Reasons</Text>
        {report.reasons.slice(0, 8).map((r) => (
          <Text key={`${r.code}-${r.contribution}`} style={styles.row}>
            • {r.code} ({r.contribution})
          </Text>
        ))}

        <Text style={styles.h2}>Actions</Text>
        {report.recommendations.map((a) => (
          <Text key={a.code} style={styles.row}>
            • [{a.urgency}] {a.code}
          </Text>
        ))}

        <Text style={styles.h2}>Context</Text>
        <Text style={styles.row}>
          Hazard {report.hazardLevel ?? "—"} · soil {report.soil ?? "—"} ·
          typology {report.typology ?? "—"} · floors {report.floors ?? "—"}
        </Text>

        <Text style={styles.h2}>Data and methods</Text>
        <Text style={styles.row}>
          Hazard source: {report.provenance?.hazardSource ?? "—"}
        </Text>
        <Text style={styles.row}>
          Soil source: {report.provenance?.soilSource ?? "user"}
        </Text>
        <Text style={styles.row}>
          Config/rules:{" "}
          {report.provenance?.rulesVersion ?? report.configVersion}
        </Text>
        <Text style={styles.row}>
          AI model: {report.provenance?.aiModelId ?? "none"}
        </Text>
        <Text style={styles.row}>
          App: {report.provenance?.appVersion ?? "—"}
        </Text>

        <View style={styles.disclaimer}>
          <Text>{disclaimer}</Text>
        </View>
      </Page>
    </Document>
  );
}
