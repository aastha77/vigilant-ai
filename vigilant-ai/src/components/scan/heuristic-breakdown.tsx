"use client";

import type { HeuristicCheck } from "@/types/analysis";

type HeuristicBreakdownProps = {
  checks: HeuristicCheck[];
};

export function HeuristicBreakdown({ checks }: HeuristicBreakdownProps) {
  return (
    <section className="mt-4 rounded-lg border border-white/15 bg-white/5 p-3">
      <h4 className="text-sm font-semibold text-[var(--primary)]">Heuristic Breakdown</h4>
      <div className="mt-3 space-y-2">
        {checks.map((check) => (
          <div
            key={`${check.name}-${check.details}`}
            className="rounded-md border border-cyan-300/15 bg-black/20 p-3"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-cyan-100">
                {check.passed ? "✅" : "❌"} {check.name}
              </p>
              <p
                className={`text-sm font-semibold ${
                  check.points_delta >= 0 ? "text-emerald-300" : "text-red-300"
                }`}
              >
                {check.points_delta >= 0 ? `+${check.points_delta}` : check.points_delta} pts
              </p>
            </div>
            <p className="mt-1 text-xs text-slate-300">{check.details}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
