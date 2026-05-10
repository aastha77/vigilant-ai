import { notFound } from "next/navigation";
import { ForensicEvidenceCard } from "@/components/scan/forensic-evidence-card";
import { AppShell } from "@/components/layout/app-shell";
import { getHistoryEntryById } from "@/lib/history-store";
import type { AnalyzeResponse, HistoryEntry } from "@/types/analysis";

type PageProps = {
  params: { id: string };
};

function buildLegacyReport(entry: HistoryEntry): AnalyzeResponse {
  return {
    file_name: entry.file_name,
    scan_timestamp: entry.timestamp,
    authenticity_score: entry.authenticity_score,
    is_manipulated: entry.verdict === "Fake",
    metadata_report: {
      noise_patterns: "Legacy scan record: detailed metadata narrative unavailable.",
      pixel_inconsistencies: "Legacy scan record retained for archive continuity.",
    },
    anomalies: entry.anomalies ?? [],
    heuristic_checks: entry.heuristic_checks ?? [],
    noise_distribution: Array.from({ length: 8 }, (_, index) => ({
      index: index + 1,
      value: Math.max(5, Math.min(95, entry.authenticity_score - 10 + index * 2)),
    })),
    frequency_domain: Array.from({ length: 8 }, (_, index) => ({
      index: index + 1,
      value: Math.max(5, Math.min(95, 100 - entry.authenticity_score + index * 2)),
    })),
  };
}

export default async function HistoryReportPage({ params }: PageProps) {
  const entry = await getHistoryEntryById(params.id);
  if (!entry) notFound();

  const report = entry.report ?? buildLegacyReport(entry);

  return (
    <AppShell>
      <section className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/90">Forensic Archive</p>
          <h2 className="mt-2 text-3xl font-semibold text-[var(--primary)]">
            Full Forensic Report
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Archived evidence snapshot for <span className="text-cyan-100">{entry.file_name}</span>
          </p>
        </div>
        <ForensicEvidenceCard report={report} />
      </section>
    </AppShell>
  );
}
