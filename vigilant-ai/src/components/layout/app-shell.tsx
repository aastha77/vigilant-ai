import type { ReactNode } from "react";
import { AiForensicAssistant } from "@/components/assistant/ai-forensic-assistant";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageTransition } from "@/components/layout/page-transition";
import { Sidebar } from "./sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="cyber-grid min-h-screen px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[280px_1fr]">
        <Sidebar />
        <main className="glass-panel rounded-2xl p-5 md:p-8">
          <Breadcrumbs />
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <AiForensicAssistant />
    </div>
  );
}
