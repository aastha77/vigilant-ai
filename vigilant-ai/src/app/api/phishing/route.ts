import { NextResponse } from "next/server";
import { forwardPhishingUrl, newScanId } from "@/lib/ai-engine";
import { addHistoryEntry } from "@/lib/history-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { url?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const url = body.url?.trim();
  if (!url) {
    return NextResponse.json({ error: "url is required." }, { status: 400 });
  }

  let engine: Record<string, unknown>;
  try {
    engine = await forwardPhishingUrl(url);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "AI Engine request failed. Ensure the FastAPI backend is running.",
        detail: message,
      },
      { status: 503 },
    );
  }

  const risk_score = Number(engine.risk_score);
  const verdict = String(engine.verdict) as "Safe" | "Malicious";
  const featurePreview =
    (engine.feature_vector_preview as Record<string, number> | undefined) ?? {};
  const timestamp = new Date().toISOString();
  const id = newScanId();

  await addHistoryEntry({
    id,
    timestamp,
    file_name: url,
    verdict,
    authenticity_score: Math.max(0, 100 - risk_score),
    anomalies: [],
    heuristic_checks: [],
    scan_type: "phishing",
    url,
    risk_score,
    report: undefined,
    feature_preview: featurePreview,
  });

  return NextResponse.json({
    risk_score,
    verdict,
    feature_vector_preview: featurePreview,
  });
}
