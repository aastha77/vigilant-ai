import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { connectMongo } from "@/lib/mongodb";
import { ScanReport } from "@/models/ScanReport";
import type { AnalyzeResponse, HistoryEntry, HistoryVerdict } from "@/types/analysis";

const historyDir = path.join(process.cwd(), "data");
const historyFile = path.join(historyDir, "scan-history.json");

async function ensureStore() {
  await mkdir(historyDir, { recursive: true });
  try {
    await readFile(historyFile, "utf-8");
  } catch {
    await writeFile(historyFile, "[]", "utf-8");
  }
}

function mongoDocToEntry(doc: {
  scanId: string;
  timestamp: Date;
  fileName?: string;
  url?: string;
  scanType: string;
  verdict: string;
  authenticityScore?: number;
  riskScore?: number;
  confidenceScore?: number;
  reportPayload: unknown;
}): HistoryEntry {
  const payload = doc.reportPayload as AnalyzeResponse | Record<string, unknown> | undefined;

  if (doc.scanType === "phishing") {
    const rp = (doc.reportPayload ?? {}) as Record<string, unknown>;
    return {
      id: doc.scanId,
      timestamp: new Date(doc.timestamp).toISOString(),
      file_name: String(doc.url ?? doc.fileName ?? "URL scan"),
      verdict: doc.verdict as HistoryVerdict,
      authenticity_score: doc.authenticityScore ?? Math.max(0, 100 - (doc.riskScore ?? 0)),
      anomalies: [],
      heuristic_checks: [],
      scan_type: "phishing",
      url: doc.url,
      risk_score: doc.riskScore ?? Number(rp.risk_score ?? 0),
      report: undefined,
      feature_preview: (rp.feature_vector_preview as Record<string, number>) ?? undefined,
    };
  }

  const report =
    payload && typeof payload === "object" && "authenticity_score" in payload
      ? (payload as AnalyzeResponse)
      : undefined;

  return {
    id: doc.scanId,
    timestamp: new Date(doc.timestamp).toISOString(),
    file_name: doc.fileName ?? report?.file_name ?? "unknown",
    verdict: doc.verdict as HistoryVerdict,
    authenticity_score: doc.authenticityScore ?? report?.authenticity_score ?? 0,
    anomalies: report?.anomalies ?? [],
    heuristic_checks: report?.heuristic_checks ?? [],
    report,
    scan_type: "deepfake",
  };
}

export async function getHistoryEntries(): Promise<HistoryEntry[]> {
  const mongo = await connectMongo().catch(() => null);
  if (mongo) {
    const docs = await ScanReport.find().sort({ timestamp: -1 }).limit(500).lean().exec();
    return docs.map((d) =>
      mongoDocToEntry({
        scanId: d.scanId,
        timestamp: d.timestamp,
        fileName: d.fileName,
        url: d.url,
        scanType: d.scanType,
        verdict: d.verdict,
        authenticityScore: d.authenticityScore,
        riskScore: d.riskScore,
        confidenceScore: d.confidenceScore,
        reportPayload: d.reportPayload,
      }),
    );
  }

  await ensureStore();
  const raw = await readFile(historyFile, "utf-8");
  return JSON.parse(raw) as HistoryEntry[];
}

export async function addHistoryEntry(entry: HistoryEntry) {
  const mongo = await connectMongo().catch(() => null);
  if (mongo) {
    const confidenceScore =
      entry.report?.confidence_scores?.combined_fake_probability !== undefined
        ? Math.round(
            (1 - Number(entry.report.confidence_scores.combined_fake_probability)) * 100,
          )
        : entry.authenticity_score;

    const reportPayload =
      entry.report ??
      (entry.scan_type === "phishing"
        ? {
            risk_score: entry.risk_score,
            verdict: entry.verdict,
            url: entry.url,
            feature_vector_preview: entry.feature_preview,
            timestamp: entry.timestamp,
          }
        : {
            file_name: entry.file_name,
            scan_timestamp: entry.timestamp,
            authenticity_score: entry.authenticity_score,
            verdict: entry.verdict,
          });

    await ScanReport.create({
      scanId: entry.id,
      timestamp: new Date(entry.timestamp),
      fileName: entry.scan_type === "phishing" ? undefined : entry.file_name,
      url: entry.scan_type === "phishing" ? entry.url : undefined,
      scanType: entry.scan_type ?? "deepfake",
      verdict: entry.verdict,
      authenticityScore: entry.scan_type === "phishing" ? undefined : entry.authenticity_score,
      riskScore: entry.scan_type === "phishing" ? entry.risk_score : undefined,
      confidenceScore,
      reportPayload,
    });
    return;
  }

  await ensureStore();
  const existing = await getHistoryEntries();
  existing.unshift(entry);
  await writeFile(historyFile, JSON.stringify(existing, null, 2), "utf-8");
}

export async function getHistoryEntryById(id: string): Promise<HistoryEntry | null> {
  const mongo = await connectMongo().catch(() => null);
  if (mongo) {
    const doc = await ScanReport.findOne({ scanId: id }).lean().exec();
    if (!doc) return null;
    return mongoDocToEntry({
      scanId: doc.scanId,
      timestamp: doc.timestamp,
      fileName: doc.fileName,
      url: doc.url,
      scanType: doc.scanType,
      verdict: doc.verdict,
      authenticityScore: doc.authenticityScore,
      riskScore: doc.riskScore,
      confidenceScore: doc.confidenceScore,
      reportPayload: doc.reportPayload,
    });
  }

  const entries = await getHistoryEntries();
  return entries.find((e) => e.id === id) ?? null;
}
