"use client";

import Image from "next/image";
import type { AnomalyRegion } from "@/types/analysis";

type ForensicHeatmapProps = {
  imageSrc: string | null;
  heatmapBase64?: string | null;
  regions?: AnomalyRegion[];
  alt?: string;
};

export function ForensicHeatmap({
  imageSrc,
  heatmapBase64,
  regions,
  alt = "Evidence preview",
}: ForensicHeatmapProps) {
  if (!imageSrc) return null;

  return (
    <div className="glass-panel relative mt-4 overflow-hidden rounded-2xl border border-cyan-300/25">
      <p className="absolute left-3 top-3 z-10 rounded bg-black/60 px-2 py-1 text-xs text-cyan-200">
        Forensic heatmap overlay (CNN residual saliency)
      </p>
      <div className="relative aspect-video w-full bg-black/40">
        <Image src={imageSrc} alt={alt} fill className="object-contain" unoptimized />
        {heatmapBase64 && (
          <img
            src={`data:image/png;base64,${heatmapBase64}`}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-65 mix-blend-screen"
          />
        )}
        {regions?.map((r, i) => (
          <div
            key={`${r.x}-${r.y}-${i}`}
            className="pointer-events-none absolute border-2 border-[#FF3B3B]/85 shadow-[0_0_12px_rgba(255,59,59,0.45)]"
            style={{
              left: `${r.x * 100}%`,
              top: `${r.y * 100}%`,
              width: `${r.width * 100}%`,
              height: `${r.height * 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
