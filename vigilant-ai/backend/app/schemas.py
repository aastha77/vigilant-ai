from pydantic import BaseModel, Field
from typing import Any


class AnomalyRegion(BaseModel):
    """Normalized bounding region for manipulation cues (0–1)."""

    x: float
    y: float
    width: float
    height: float
    intensity: float = Field(ge=0.0, le=1.0)


class DeepfakeResponse(BaseModel):
    authenticity_score: int = Field(ge=0, le=100)
    is_manipulated: bool
    confidence_scores: dict[str, float]
    anomaly_coordinates: list[AnomalyRegion]
    metadata_report: dict[str, str]
    anomalies: list[str]
    heuristic_checks: list[dict[str, Any]]
    noise_distribution: list[dict[str, float | int]]
    frequency_domain: list[dict[str, float | int]]
    heatmap_png_base64: str | None = None


class PhishingResponse(BaseModel):
    risk_score: int = Field(ge=0, le=100)
    verdict: str
    feature_vector_preview: dict[str, float | int]
