import { readFileSync } from "fs";
import path from "path";
import { setRequestLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { Disclaimer } from "@/components/ui/disclaimer";
import { SafetyGuarantees } from "@/components/result/safety-guarantees";
import { PendingReviewBanner } from "@/components/result/pending-review-banner";

type PageProps = { params: Promise<{ locale: string }> };

function loadMethodologyMarkdown(): string {
  let base: string;
  try {
    base = readFileSync(
      path.join(process.cwd(), "src/content/methodology.generated.md"),
      "utf8",
    );
  } catch {
    base = "# Methodology\n\nRun `npm run rules:build` to generate this page.\n";
  }
  try {
    const seismic = readFileSync(
      path.join(process.cwd(), "src/content/methodology-seismic.md"),
      "utf8",
    );
    return `${base}\n\n${seismic}`;
  } catch {
    return base;
  }
}

/** Very small markdown → HTML for generated methodology (headings + lists). */
function renderSimpleMarkdown(md: string): string {
  return md
    .replace(/^<!--[\s\S]*?-->\n*/m, "")
    .split("\n")
    .map((line) => {
      if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
      if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
      if (line.startsWith("### ")) return `<h3>${line.slice(4)}</h3>`;
      if (line.startsWith("- ")) return `<li>${line.slice(2)}</li>`;
      if (!line.trim()) return "";
      return `<p>${line}</p>`;
    })
    .join("\n")
    .replace(/(<li>[\s\S]*?<\/li>\n?)+/g, (block) => `<ul>${block}</ul>`);
}

export default async function MethodologyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const html = renderSimpleMarkdown(loadMethodologyMarkdown());

  return (
    <AppShell>
      <article className="prose mx-auto max-w-[48rem] space-y-6">
        <Disclaimer>
          This is a rapid visual screening methodology. It does not replace a
          structural engineer assessment.
        </Disclaimer>
        <PendingReviewBanner />
        <SafetyGuarantees />
        <div
          className="space-y-3 text-[var(--color-ink)] [&_h1]:font-[family-name:var(--font-heading)] [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_li]:ml-4 [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>
    </AppShell>
  );
}
