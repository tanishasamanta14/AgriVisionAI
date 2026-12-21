from typing import Literal
from fastapi import APIRouter, Depends, Query

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import WeatherRiskResponse
from app.services.weather_service import fetch_real_weather_risk

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get(
    "/risk",
    response_model=WeatherRiskResponse,
    summary="Get live weather-based plant disease risk",
)
def get_weather_risk(
    location: str = Query(default="", max_length=160),
    lat: float | None = Query(default=None, ge=-90.0, le=90.0),
    lon: float | None = Query(default=None, ge=-180.0, le=180.0),
    language: Literal["en", "hi", "bn"] = Query(default="en"),
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> WeatherRiskResponse:
    target_location = location.strip() or auth.user.location
    payload = fetch_real_weather_risk(
        target_location,
        settings,
        latitude=lat,
        longitude=lon,
        language=language,
    )
    return WeatherRiskResponse(**payload)
