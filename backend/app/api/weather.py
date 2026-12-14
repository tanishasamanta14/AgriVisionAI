from fastapi import APIRouter, Depends, Query

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import WeatherRiskResponse
from app.services.weather_service import fetch_real_weather_risk

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get(
    "/risk",
    response_model=WeatherRiskResponse,
    summary="Get real weather-based disease risk",
)
def get_weather_risk(
    location: str = Query(default="", max_length=160),
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> WeatherRiskResponse:
    target_location = location.strip() or auth.user.location
    payload = fetch_real_weather_risk(target_location, settings)
    return WeatherRiskResponse(**payload)
