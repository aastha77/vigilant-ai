"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyzeResponse } from "@/types/analysis";
import { HeuristicBreakdown } from "@/components/scan/heuristic-breakdown";

type ForensicEvidenceCardProps = {
  report: AnalyzeResponse;
};

export function ForensicEvidenceCard({ report }: ForensicEvidenceCardProps) {
  return (
    <article className="glass-panel rounded-2xl border border-cyan-300/20 p-5">
      <h3 className="text-lg font-semibold text-[var(--primary)]">Forensic Evidence Card</h3>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-white/15 bg-white/5 p-3">
          <p className="text-xs text-slate-300">Authenticity Score</p>
          <p className="mt-2 text-2xl font-semibold text-cyan-100">
            {report.authenticity_score}%
          </p>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-3">
          <p className="text-xs text-slate-300">Manipulation Flag</p>
          <p className="mt-2 text-sm font-semibold text-cyan-100">
            {report.is_manipulated ? "Potentially Manipulated" : "Likely Authentic"}
          </p>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-3">
          <p className="text-xs text-slate-300">Anomalies Detected</p>
          <p className="mt-2 text-2xl font-semibold text-cyan-100">
            {report.anomalies.length}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-cyan-300/15 bg-black/25 p-3">
          <p className="mb-2 text-xs uppercase tracking-wide text-cyan-300/90">
            Noise Distribution (Stub)
          </p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.noise_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#164e63" />
                <XAxis dataKey="index" stroke="#67e8f9" />
                <YAxis stroke="#67e8f9" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "#050505",
                    border: "1px solid #00D1FF55",
                    color: "#e6fbff",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#00D1FF"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border border-cyan-300/15 bg-black/25 p-3">
          <p className="mb-2 text-xs uppercase tracking-wide text-cyan-300/90">
            Frequency Domain (Stub)
          </p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.frequency_domain}>
                <CartesianGrid strokeDasharray="3 3" stroke="#164e63" />
                <XAxis dataKey="index" stroke="#67e8f9" />
                <YAxis stroke="#67e8f9" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "#050505",
                    border: "1px solid #00D1FF55",
                    color: "#e6fbff",
                  }}
                />
                <Bar dataKey="value" fill="#00D1FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-white/15 bg-white/5 p-3">
        <p className="text-xs text-slate-300">Metadata Report</p>
        <p className="mt-2 text-sm text-cyan-100">{report.metadata_report.noise_patterns}</p>
        <p className="mt-2 text-sm text-slate-300">
          Pixel inconsistency check:{" "}
          <span className="text-cyan-100">{report.metadata_report.pixel_inconsistencies}</span>
        </p>
      </div>

      <div className="mt-4 rounded-lg border border-white/15 bg-white/5 p-3">
        <p className="text-xs uppercase tracking-wide text-cyan-300/90">Detected anomalies</p>
        <ul className="mt-2 space-y-2 text-sm text-slate-200">
          {report.anomalies.length > 0 ? (
            report.anomalies.map((item) => <li key={item}>- {item}</li>)
          ) : (
            <li>- No high-risk anomalies detected in this scan.</li>
          )}
        </ul>
      </div>

      <HeuristicBreakdown checks={report.heuristic_checks} />
    </article>
  );
}
