"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const labelMap: Record<string, string> = {
  scan: "Scan",
  deepfake: "Deepfake Scan",
  phishing: "Phishing Scan",
  history: "History Vault",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = [{ label: "Dashboard", href: "/" }].concat(
    segments.map((segment, index) => {
      const href = `/${segments.slice(0, index + 1).join("/")}`;
      const label = labelMap[segment] ?? (segment.length > 12 ? "Result" : segment);
      return { label, href };
    }),
  );

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={crumb.href} className="flex items-center gap-2">
            {isLast ? (
              <span className="text-cyan-100">{crumb.label}</span>
            ) : (
              <Link className="hover:text-cyan-100" href={crumb.href}>
                {crumb.label}
              </Link>
            )}
            {!isLast && <span className="text-slate-500">{">"}</span>}
          </span>
        );
      })}
    </div>
  );
}
