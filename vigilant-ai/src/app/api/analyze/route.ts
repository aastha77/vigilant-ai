import { NextResponse } from "next/server";
import { forwardDeepfakeUpload, newScanId } from "@/lib/ai-engine";
import { addHistoryEntry } from "@/lib/history-store";
import type { AnalyzeResponse } from "@/types/analysis";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file found in request payload." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let engine: Record<string, unknown>;
  try {
    engine = await forwardDeepfakeUpload(file.name, file.type || "application/octet-stream", buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "AI Engine request failed. Ensure the FastAPI backend is running (see backend/).",
        detail: message,
      },
      { status: 503 },
    );
  }

  const scan_timestamp = new Date().toISOString();
  const scanId = newScanId();

  const confidence_scores = engine.confidence_scores as Record<string, number> | undefined;
  const anomaly_coordinates = (engine.anomaly_coordinates ?? []) as AnalyzeResponse["anomaly_coordinates"];
  const heuristic_checks = (engine.heuristic_checks ?? []) as AnalyzeResponse["heuristic_checks"];

  const result: AnalyzeResponse = {
    file_name: file.name,
    scan_timestamp,
    authenticity_score: Number(engine.authenticity_score),
    is_manipulated: Boolean(engine.is_manipulated),
    metadata_report: engine.metadata_report as AnalyzeResponse["metadata_report"],
    anomalies: (engine.anomalies ?? []) as string[],
    heuristic_checks,
    noise_distribution: (engine.noise_distribution ?? []) as AnalyzeResponse["noise_distribution"],
    frequency_domain: (engine.frequency_domain ?? []) as AnalyzeResponse["frequency_domain"],
    confidence_scores,
    anomaly_coordinates,
    heatmap_png_base64: (engine.heatmap_png_base64 ?? null) as string | null,
  };

  await addHistoryEntry({
    id: scanId,
    timestamp: scan_timestamp,
    file_name: file.name,
    verdict: result.is_manipulated ? "Fake" : "Real",
    authenticity_score: result.authenticity_score,
    anomalies: result.anomalies,
    heuristic_checks: result.heuristic_checks,
    report: result,
    scan_type: "deepfake",
  });

  return NextResponse.json(result);
}
