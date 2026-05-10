import mongoose, { Schema, type InferSchemaType } from "mongoose";

const scanReportSchema = new Schema(
  {
    scanId: { type: String, required: true, unique: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    fileName: { type: String },
    url: { type: String },
    scanType: {
      type: String,
      required: true,
      enum: ["deepfake", "phishing"],
      index: true,
    },
    verdict: { type: String, required: true },
    authenticityScore: { type: Number },
    riskScore: { type: Number },
    confidenceScore: { type: Number },
    reportPayload: { type: Schema.Types.Mixed, required: true },
  },
  { collection: "scanreports" },
);

export type ScanReportDoc = InferSchemaType<typeof scanReportSchema>;

export const ScanReport =
  mongoose.models.ScanReport ?? mongoose.model("ScanReport", scanReportSchema);
