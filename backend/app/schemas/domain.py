from typing import Literal
from pydantic import BaseModel, Field


class DashboardSummaryResponse(BaseModel):
    """Real aggregated counts computed from authenticated user's database rows."""

    total_scans: int
    healthy_scans: int
    diseases_detected: int
    high_risk_alerts: int
    total_plants: int
    unread_notifications: int


class DailyScanTrendPoint(BaseModel):
    date: str
    label: str
    scans: int
    healthy: int
    diseased: int


class DistributionSegment(BaseModel):
    name: str
    count: int
    percentage: float


class TopDiseaseItem(BaseModel):
    disease_name: str
    count: int
    highest_severity: str


class DashboardAnalyticsResponse(BaseModel):
    days: int
    has_data: bool
    total_scans: int
    healthy_scans: int
    diseases_detected: int
    daily_trends: list[DailyScanTrendPoint]
    distribution: list[DistributionSegment]
    top_diseases: list[TopDiseaseItem]


class PlantCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    crop_type: str = Field(..., min_length=1, max_length=80)
    botanical_name: str = Field(default="", max_length=120)
    plot_location: str = Field(default="", max_length=120)
    notes: str = Field(default="", max_length=2000)


class PlantUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    crop_type: str | None = Field(default=None, min_length=1, max_length=80)
    botanical_name: str | None = Field(default=None, max_length=120)
    plot_location: str | None = Field(default=None, max_length=120)
    notes: str | None = Field(default=None, max_length=2000)


class PlantResponse(BaseModel):
    id: str
    user_id: str
    name: str
    crop_type: str
    botanical_name: str = ""
    plot_location: str = ""
    health_status: str = "unscanned"
    last_scanned_at: str | None = None
    notes: str = ""
    created_at: str
    updated_at: str


class ScanCreateRequest(BaseModel):
    plant_id: str | None = None
    notes: str = Field(default="", max_length=500)
    storage_path: str | None = Field(default=None, max_length=400)
    mime_type: str | None = Field(default=None, max_length=64)
    file_size_bytes: int | None = Field(default=None, gt=0)


class DiseaseRecordResponse(BaseModel):
    id: str
    scan_id: str
    disease_name: str
    severity: Literal["low", "moderate", "high"]
    confidence: float | None = None
    affected_area_pct: float | None = None
    detected_at: str


class RecommendationResponse(BaseModel):
    id: str
    scan_id: str | None = None
    disease_record_id: str | None = None
    category: str
    title: str
    description: str
    source: str
    is_completed: bool
    created_at: str


class ScanResponse(BaseModel):
    id: str
    user_id: str
    plant_id: str | None = None
    plant_name: str | None = None
    crop_identified: str | None = None
    is_healthy: bool | None = None
    overall_severity: str
    model_status: str
    ai_confidence: float | None = None
    notes: str = ""
    summary: str = ""
    scanned_at: str
    created_at: str
    diseases: list[DiseaseRecordResponse] = Field(default_factory=list)
    recommendations: list[RecommendationResponse] = Field(default_factory=list)


class DiseaseAnalyticsResponse(BaseModel):
    has_data: bool
    total_detections: int
    by_severity: dict[str, int]
    top_diseases: list[TopDiseaseItem]
    recent_alerts: list[DiseaseRecordResponse]


class RecommendationUpdateRequest(BaseModel):
    is_completed: bool


class NotificationResponse(BaseModel):
    id: str
    scan_id: str | None = None
    title: str
    message: str
    severity: str
    is_read: bool
    created_at: str


class HourlyWeatherPoint(BaseModel):
    time_label: str
    temperature_c: float
    humidity_pct: int
    rainfall_probability_pct: int
    condition: str
    weather_code: int | None = None
    is_day: bool = True


class WeatherRiskResponse(BaseModel):
    location: str
    temperature_c: float
    feels_like_c: float | None = None
    condition: str
    weather_code: int | None = None
    is_day: bool = True
    humidity_pct: int
    rainfall_probability_pct: int
    wind_kmh: float
    risk_tier: Literal["low", "moderate", "high"] = "low"
    risk_level: str
    advisory: str
    crop_guidance: list[str] = []
    hourly_forecast: list[HourlyWeatherPoint] = []
    source: str


class ScanAnalyzeRequest(BaseModel):
    image_base64: str = Field(..., min_length=16)
    mime_type: str = Field(default="image/jpeg", max_length=64)
    plant_id: str | None = None
    notes: str = Field(default="", max_length=500)
    storage_path: str | None = Field(default=None, max_length=400)
    file_size_bytes: int | None = Field(default=None, gt=0)
    language: Literal["en", "hi", "bn"] = "en"


class ScanAnalyzeResponse(BaseModel):
    scan: ScanResponse
    is_plant_leaf: bool
    summary: str
    recommendations: list[RecommendationResponse] = []
    model_used: str


class ChatMessageItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    previous_interaction_id: str | None = None
    history: list[ChatMessageItem] = []
    weather_summary: str = Field(default="", max_length=400)
    language: Literal["en", "hi", "bn"] = "en"


class AIChatResponse(BaseModel):
    reply: str
    interaction_id: str | None = None
    model_used: str
    context_plants_count: int = 0
    context_scans_count: int = 0
