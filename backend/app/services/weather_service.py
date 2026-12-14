from typing import Any

import httpx
from fastapi import HTTPException, status

from app.core.config import Settings

DEFAULT_TIMEOUT_SECONDS = 8.0


def fetch_real_weather_risk(location: str, settings: Settings) -> dict[str, Any]:
    """Fetch live weather telemetry from the configured Weather API (no fabricated data)."""
    if not settings.weather_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Weather API credentials are not configured. "
                "Set WEATHER_API_KEY and WEATHER_API_BASE_URL in backend/.env."
            ),
        )

    cleaned_location = location.strip()
    if not cleaned_location:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A location query or profile location is required to fetch live weather data.",
        )

    base_url = settings.WEATHER_API_BASE_URL.strip().rstrip("/")
    api_key = settings.WEATHER_API_KEY.strip()

    try:
        current_resp = httpx.get(
            f"{base_url}/weather",
            params={"q": cleaned_location, "appid": api_key, "units": "metric"},
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
        forecast_resp = httpx.get(
            f"{base_url}/forecast",
            params={"q": cleaned_location, "appid": api_key, "units": "metric", "cnt": 8},
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach external Weather API.",
        ) from exc

    if current_resp.status_code == 401:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Weather API rejected the configured WEATHER_API_KEY.",
        )
    if current_resp.status_code == 404:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Location '{cleaned_location}' was not found by the Weather API.",
        )
    if current_resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Weather API returned unexpected status {current_resp.status_code}.",
        )

    current_data = current_resp.json()
    main = current_data.get("main") or {}
    wind = current_data.get("wind") or {}
    weather_list = current_data.get("weather") or [{}]

    temperature_c = float(main["temp"])
    humidity_pct = int(main["humidity"])
    wind_kmh = round(float(wind.get("speed", 0.0)) * 3.6, 1)
    condition = str(weather_list[0].get("description") or "Clear").title()
    resolved_name = str(current_data.get("name") or cleaned_location)
    country = str((current_data.get("sys") or {}).get("country") or "")
    display_location = f"{resolved_name}, {country}".strip(", ")

    rainfall_prob_pct = 0
    if forecast_resp.status_code == 200:
        forecast_items = forecast_resp.json().get("list") or []
        if forecast_items:
            max_pop = max(float(item.get("pop", 0.0)) for item in forecast_items)
            rainfall_prob_pct = round(max_pop * 100)

    if humidity_pct >= 80 or (humidity_pct >= 70 and rainfall_prob_pct >= 60):
        risk_level = "High Fungal Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "conditions favor moisture-driven foliar diseases."
        )
    elif humidity_pct >= 65 or rainfall_prob_pct >= 40:
        risk_level = "Moderate Fungal Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "monitor lower leaf surfaces and prefer morning root watering."
        )
    else:
        risk_level = "Low Moisture Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "ambient conditions show low moisture-driven disease pressure."
        )

    return {
        "location": display_location,
        "temperature_c": round(temperature_c, 1),
        "condition": condition,
        "humidity_pct": humidity_pct,
        "rainfall_probability_pct": rainfall_prob_pct,
        "wind_kmh": wind_kmh,
        "risk_level": risk_level,
        "advisory": advisory,
        "source": "openweathermap",
    }
