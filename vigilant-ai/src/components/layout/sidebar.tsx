"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Threat Console", href: "/" },
  { label: "Deepfake Scanner", href: "/scan/deepfake" },
  { label: "Phishing Analyzer", href: "/scan/phishing" },
  { label: "History Vault", href: "/history" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -28, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="glass-panel w-full max-w-72 rounded-2xl p-5"
    >
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] text-cyan-300/90">VIGILANT-AI</p>
        <h1 className="mt-2 text-xl font-semibold text-[var(--primary)]">
          Cyber Forensics
        </h1>
        <div className="mt-3 flex items-center gap-2 text-xs text-emerald-200">
          <motion.span
            className="h-2.5 w-2.5 rounded-full bg-emerald-400"
            animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <span>Core Online</span>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
              pathname === item.href
                ? "border-cyan-300/45 bg-cyan-300/15 text-cyan-100"
                : "border-white/10 text-slate-200 hover:border-cyan-300/40 hover:bg-cyan-300/10"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </motion.aside>
  );
}
