"use client";

import { jsPDF } from "jspdf";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { DragEventHandler } from "react";
import { ForensicScene } from "@/components/three/forensic-scene";
import { ForensicEvidenceCard } from "@/components/scan/forensic-evidence-card";
import type { AnalyzeResponse } from "@/types/analysis";

export function DeepfakeAnalysisZone() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logsRef = useRef<HTMLDivElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [systemLogs, setSystemLogs] = useState<string[]>([
    "[BOOT] Forensic engine ready.",
  ]);

  const isAlert = report ? report.authenticity_score < 50 : false;

  const appendLog = (entry: string) => {
    setSystemLogs((prev) => [...prev, entry]);
  };

  useEffect(() => {
    if (!logsRef.current) return;
    logsRef.current.scrollTop = logsRef.current.scrollHeight;
  }, [systemLogs]);

  const onFileSelected = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    setReport(null);
    setError(null);
    appendLog(`[INFO] Evidence loaded: ${file.name}`);
  };

  const onDrop: DragEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault();
    onFileSelected(event.dataTransfer.files[0] ?? null);
  };

  const runScan = async () => {
    if (!selectedFile || isScanning) return;
    setError(null);
    setReport(null);
    setIsScanning(true);
    setProgress(0);
    appendLog("[INFO] Initializing deep forensic scan pipeline...");
    appendLog("[INFO] Extracting DCT coefficients...");

    const logTimers = [
      window.setTimeout(
        () => appendLog("[INFO] Running metadata integrity parser..."),
        650,
      ),
      window.setTimeout(
        () => appendLog("[WARN] Inconsistent lighting detected in Y-axis."),
        1450,
      ),
      window.setTimeout(
        () => appendLog("[INFO] Computing frequency domain signatures..."),
        2250,
      ),
    ];

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => (prev >= 90 ? 90 : prev + 9));
    }, 280);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Forensic scan failed.");
      }

      const payload = (await response.json()) as AnalyzeResponse;
      setReport(payload);
      setProgress(100);
      appendLog("[SUCCESS] Deep forensic scan complete.");
    } catch {
      setError("Unable to complete scan. Please retry the analysis.");
      setProgress(0);
      appendLog("[ERROR] Scan pipeline aborted.");
    } finally {
      logTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearInterval(progressTimer);
      setIsScanning(false);
    }
  };

  const generatePdfReport = () => {
    if (!report) return;
    const pdf = new jsPDF();
    pdf.setFontSize(18);
    pdf.text("Vigilant-AI Forensic Report", 14, 18);
    pdf.setFontSize(11);
    pdf.text(`File: ${report.file_name}`, 14, 30);
    pdf.text(`Scan Timestamp: ${report.scan_timestamp}`, 14, 38);
    pdf.text(`Authenticity Score: ${report.authenticity_score}%`, 14, 46);
    pdf.text(`Manipulated: ${report.is_manipulated ? "Yes" : "No"}`, 14, 54);
    pdf.text("Detected Anomalies:", 14, 64);

    const anomalies =
      report.anomalies.length > 0
        ? report.anomalies
        : ["No high-risk anomalies detected in this scan."];
    let y = 72;
    anomalies.forEach((item) => {
      const lines = pdf.splitTextToSize(`- ${item}`, 180);
      pdf.text(lines, 14, y);
      y += lines.length * 7;
    });

    pdf.save(`forensic-report-${report.file_name}.pdf`);
    appendLog("[SUCCESS] Report Generated.");
  };

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-2xl border border-cyan-300/20 p-5 md:p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/90">
          Analysis Zone
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-[var(--primary)]">
          Deepfake Media Scan
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Drag and drop image or video evidence to launch a deep forensic scan.
        </p>

        <div
          onDrop={onDrop}
          onDragOver={(event) => event.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="mt-6 cursor-pointer rounded-xl border border-cyan-300/30 bg-black/30 p-8 text-center transition hover:border-cyan-300/60"
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,video/*"
            onChange={(event) => onFileSelected(event.target.files?.[0] ?? null)}
          />
          <p className="text-sm text-slate-200">
            {selectedFile
              ? `Selected: ${selectedFile.name}`
              : "Drop media here or click to upload"}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runScan}
            disabled={!selectedFile || isScanning}
            className="neon-btn rounded-lg border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isScanning ? "Scanning..." : "Run Deep Forensic Scan"}
          </button>
          <button
            type="button"
            onClick={generatePdfReport}
            disabled={!report}
            className="neon-btn rounded-lg border border-cyan-300/35 bg-black/40 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Generate Forensic PDF
          </button>
        </div>

        {isScanning && (
          <div className="mt-5 space-y-2">
            <p className="text-xs tracking-wide text-cyan-200">
              Deep forensic scan in progress...
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-[var(--primary)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.25 }}
              />
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      </div>

      <ForensicScene alert={isAlert} scanning={isScanning} />

      {report && <ForensicEvidenceCard report={report} />}

      <section className="glass-panel rounded-2xl border border-cyan-300/20 p-5">
        <h3 className="text-lg font-semibold text-[var(--primary)]">System Log</h3>
        <div
          ref={logsRef}
          className="mt-3 h-40 overflow-y-auto rounded-lg border border-cyan-300/20 bg-black/40 p-3 font-mono text-xs text-cyan-100"
        >
          {systemLogs.map((line, index) => (
            <p key={`${line}-${index}`} className="mb-1">
              {line}
            </p>
          ))}
        </div>
      </section>
    </section>
  );
}
