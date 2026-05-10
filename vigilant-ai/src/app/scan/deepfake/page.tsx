import { AppShell } from "@/components/layout/app-shell";
import { DeepfakeAnalysisZone } from "@/components/scan/deepfake-analysis-zone";

export default function DeepfakeScanPage() {
  return (
    <AppShell>
      <DeepfakeAnalysisZone />
    </AppShell>
  );
}
