"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { HistoryEntry } from "@/types/analysis";

export function HistoryTable() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await fetch("/api/history");
        if (!response.ok) throw new Error("History fetch failed.");
        const payload = (await response.json()) as HistoryEntry[];
        setEntries(payload);
      } catch {
        setError("Unable to load scan history at this time.");
      }
    };
    void loadHistory();
  }, []);

  const summary = useMemo(() => {
    const total = entries.length;
    const fake = entries.filter((entry) => entry.verdict === "Fake").length;
    return { total, fake, real: total - fake };
  }, [entries]);

  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/90">History Vault</p>
        <h2 className="mt-2 text-3xl font-semibold text-[var(--primary)]">
          Forensic Scan Archive
        </h2>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm">
          Total Scans: <span className="font-semibold text-cyan-100">{summary.total}</span>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm">
          Real Verdicts: <span className="font-semibold text-cyan-100">{summary.real}</span>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm">
          Fake Verdicts: <span className="font-semibold text-cyan-100">{summary.fake}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-cyan-300/20 bg-black/25">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">File Name</th>
              <th className="px-4 py-3 font-medium">Verdict</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-b border-white/10">
                <td className="px-4 py-3 text-slate-300">
                  {new Date(entry.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-cyan-100">{entry.file_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-1 text-xs ${
                      entry.verdict === "Fake"
                        ? "bg-red-500/20 text-red-200"
                        : "bg-emerald-500/20 text-emerald-200"
                    }`}
                  >
                    {entry.verdict}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-200">{entry.authenticity_score}%</td>
                <td className="px-4 py-3">
                  <Link
                    href={`/history/${entry.id}`}
                    className="neon-btn rounded-md border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100"
                  >
                    View Full Report
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}
      {entries.length === 0 && !error && (
        <article className="glass-panel rounded-xl border border-cyan-300/20 p-8 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-full border border-cyan-300/30 bg-cyan-300/10" />
          <h3 className="text-xl font-semibold text-[var(--primary)]">No Scans Found</h3>
          <p className="mt-2 text-sm text-slate-300">
            The archive is empty. Run your first deep forensic scan to populate the vault.
          </p>
        </article>
      )}
    </section>
  );
}
