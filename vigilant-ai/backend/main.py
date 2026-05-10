from __future__ import annotations

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.schemas import DeepfakeResponse, PhishingResponse
from app.services.deepfake_cnn import analyze_image_bytes, analyze_video_placeholder
from app.services.phishing_rf import predict_phishing

app = FastAPI(title="Vigilant-AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PhishingRequest(BaseModel):
    url: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "vigilant-ai-engine"}


@app.post("/predict/deepfake", response_model=DeepfakeResponse)
async def predict_deepfake(file: UploadFile = File(...)):
    try:
        data = await file.read()
        if not data:
            raise HTTPException(status_code=400, detail="Empty file")

        ctype = (file.content_type or "").lower()
        if ctype.startswith("video/"):
            payload = analyze_video_placeholder(data)
        else:
            payload = analyze_image_bytes(data)

        coords = payload["anomaly_coordinates"]
        return DeepfakeResponse(
            authenticity_score=payload["authenticity_score"],
            is_manipulated=payload["is_manipulated"],
            confidence_scores=payload["confidence_scores"],
            anomaly_coordinates=coords,
            metadata_report=payload["metadata_report"],
            anomalies=payload["anomalies"],
            heuristic_checks=payload["heuristic_checks"],
            noise_distribution=payload["noise_distribution"],
            frequency_domain=payload["frequency_domain"],
            heatmap_png_base64=payload.get("heatmap_png_base64"),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {e!s}") from e


@app.post("/predict/phishing", response_model=PhishingResponse)
async def predict_phishing_route(body: PhishingRequest):
    if not body.url or not body.url.strip():
        raise HTTPException(status_code=400, detail="url required")
    risk, _prob, preview = predict_phishing(body.url)
    verdict = "Malicious" if risk >= 50 else "Safe"
    return PhishingResponse(risk_score=risk, verdict=verdict, feature_vector_preview=preview)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
