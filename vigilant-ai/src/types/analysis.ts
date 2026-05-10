export type MetadataReport = {
  noise_patterns: string;
  pixel_inconsistencies: string;
};

export type ChartPoint = {
  index: number;
  value: number;
};

export type HeuristicCheck = {
  name: string;
  passed: boolean;
  points_delta: number;
  details: string;
};

export type AnomalyRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
  intensity: number;
};

export type AnalyzeResponse = {
  file_name: string;
  scan_timestamp: string;
  authenticity_score: number;
  is_manipulated: boolean;
  metadata_report: MetadataReport;
  anomalies: string[];
  heuristic_checks: HeuristicCheck[];
  noise_distribution: ChartPoint[];
  frequency_domain: ChartPoint[];
  confidence_scores?: Record<string, number>;
  anomaly_coordinates?: AnomalyRegion[];
  heatmap_png_base64?: string | null;
};

export type HistoryVerdict = "Real" | "Fake" | "Safe" | "Malicious";

export type HistoryEntry = {
  id: string;
  timestamp: string;
  file_name: string;
  verdict: HistoryVerdict;
  authenticity_score: number;
  anomalies: string[];
  heuristic_checks: HeuristicCheck[];
  report?: AnalyzeResponse;
  scan_type?: "deepfake" | "phishing";
  url?: string;
  risk_score?: number;
  feature_preview?: Record<string, number>;
};
