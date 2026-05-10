"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";

type ScanResult = {
  riskScore: number;
  verdict: "Safe" | "Malicious";
  checks: {
    suspiciousTld: boolean;
    brandSpoofing: boolean;
    hasHttps: boolean;
  };
};

const suspiciousTlds = [".xyz", ".top", ".info"];
const spoofPatterns = ["g00gle.com", "faceboook.com"];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PhishingScanPage() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const normalizedUrl = useMemo(() => url.trim().toLowerCase(), [url]);

  const analyzeLink = async () => {
    if (!normalizedUrl) {
      setError("Please enter a URL to analyze.");
      return;
    }

    setError(null);
    setIsScanning(true);
    setResult(null);

    await wait(2000);

    const suspiciousTld = suspiciousTlds.some((tld) => normalizedUrl.includes(tld));
    const brandSpoofing = spoofPatterns.some((pattern) =>
      normalizedUrl.includes(pattern),
    );
    const hasHttps = normalizedUrl.startsWith("https://");

    let riskScore = 8;
    if (suspiciousTld) riskScore += 35;
    if (brandSpoofing) riskScore += 40;
    if (!hasHttps) riskScore += 30;
    riskScore = Math.min(100, riskScore);

    setResult({
      riskScore,
      verdict: riskScore >= 50 ? "Malicious" : "Safe",
      checks: { suspiciousTld, brandSpoofing, hasHttps },
    });
    setIsScanning(false);
  };

  return (
    <AppShell>
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-5"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/90">
          Scan Module
        </p>
        <h2 className="text-3xl font-semibold text-[var(--primary)]">
          Phishing Detection Console
        </h2>
        <p className="max-w-2xl text-sm text-slate-300">
          Run rapid URL heuristics for phishing indicators and brand impersonation
          vectors before users interact with suspicious links.
        </p>

        <div className="glass-panel rounded-xl border border-cyan-300/25 p-5">
          <label htmlFor="url-input" className="text-xs text-cyan-200">
            URL Input
          </label>
          <input
            id="url-input"
            type="text"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com"
            className="mt-2 w-full rounded-lg border border-cyan-300/30 bg-black/35 px-4 py-3 text-sm text-cyan-100 outline-none placeholder:text-slate-400 focus:border-cyan-300/70"
          />

          <div className="mt-4">
            <button
              type="button"
              onClick={analyzeLink}
              disabled={isScanning}
              className="neon-btn rounded-lg border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isScanning ? "Analyzing..." : "Analyze Link"}
            </button>
          </div>

          {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        </div>

        {result && (
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-panel rounded-xl border border-cyan-300/25 p-5"
          >
            <h3 className="text-lg font-semibold text-[var(--primary)]">Verdict Card</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/15 bg-white/5 p-3">
                <p className="text-xs text-slate-300">Risk Score</p>
                <p className="mt-2 text-3xl font-semibold text-cyan-100">
                  {result.riskScore}%
                </p>
              </div>
              <div className="rounded-lg border border-white/15 bg-white/5 p-3">
                <p className="text-xs text-slate-300">Verdict</p>
                <p
                  className={`mt-2 text-xl font-semibold ${
                    result.verdict === "Malicious" ? "text-red-300" : "text-emerald-300"
                  }`}
                >
                  {result.verdict}
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              <li>
                Suspicious TLDs:{" "}
                <span className="text-cyan-100">
                  {result.checks.suspiciousTld ? "Detected" : "Not detected"}
                </span>
              </li>
              <li>
                Brand Spoofing:{" "}
                <span className="text-cyan-100">
                  {result.checks.brandSpoofing ? "Detected" : "Not detected"}
                </span>
              </li>
              <li>
                HTTPS Status:{" "}
                <span className="text-cyan-100">
                  {result.checks.hasHttps ? "Secure (HTTPS)" : "Insecure (No HTTPS)"}
                </span>
              </li>
            </ul>
          </motion.article>
        )}
      </motion.section>
    </AppShell>
  );
}
