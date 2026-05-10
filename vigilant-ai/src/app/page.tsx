import { AppShell } from "@/components/layout/app-shell";
import { ForensicScene } from "@/components/three/forensic-scene";

export default function Home() {
  return (
    <AppShell>
      <section className="space-y-6">
        <ForensicScene className="h-[26rem] shadow-[0_0_30px_rgba(0,209,255,0.2)]" />

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/90">
            Incident Intelligence
          </p>
          <h2 className="text-3xl font-semibold text-[var(--primary)]">
            Advanced AI Forensic Platform
          </h2>
          <p className="max-w-2xl text-sm text-slate-300">
            Analyze manipulated media and phishing vectors with real-time forensic
            pipelines, evidence integrity checks, and explainable AI verdicting.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Deepfake Detection", value: "98.4%", sub: "Model confidence" },
            { title: "Phishing Threats", value: "42", sub: "Flagged this week" },
            { title: "Evidence Hashes", value: "1,284", sub: "Verified artifacts" },
          ].map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-white/15 bg-white/5 p-4"
            >
              <p className="text-xs tracking-wide text-slate-300">{card.title}</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--primary)]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
