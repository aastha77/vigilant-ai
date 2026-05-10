import { randomUUID } from "node:crypto";
import axios from "axios";

const DEFAULT_ENGINE = "http://127.0.0.1:8000";

export function getAiEngineBaseUrl(): string {
  return process.env.AI_ENGINE_URL?.replace(/\/$/, "") ?? DEFAULT_ENGINE;
}

export const aiEngineClient = axios.create({
  baseURL: getAiEngineBaseUrl(),
  timeout: 180_000,
});

export async function forwardDeepfakeUpload(
  fileName: string,
  mimeType: string,
  buffer: Buffer,
): Promise<Record<string, unknown>> {
  const FormData = (await import("form-data")).default;
  const fd = new FormData();
  fd.append("file", buffer, {
    filename: fileName,
    contentType: mimeType || "application/octet-stream",
  });

  const res = await aiEngineClient.post<Record<string, unknown>>("/predict/deepfake", fd, {
    headers: fd.getHeaders(),
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });

  return res.data;
}

export async function forwardPhishingUrl(url: string): Promise<Record<string, unknown>> {
  const res = await aiEngineClient.post<Record<string, unknown>>("/predict/phishing", { url });
  return res.data;
}

export function newScanId(): string {
  return randomUUID();
}
