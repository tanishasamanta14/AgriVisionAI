from datetime import datetime
from typing import Any

import httpx
from fastapi import HTTPException, status

from app.core.config import Settings

DEFAULT_TIMEOUT_SECONDS = 8.0
OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
REVERSE_GEOCODE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client"

WMO_WEATHER_LABELS: dict[int, str] = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    56: "Light Freezing Drizzle",
    57: "Dense Freezing Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    66: "Light Freezing Rain",
    67: "Heavy Freezing Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Slight Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    85: "Slight Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Slight Hail",
    99: "Thunderstorm with Heavy Hail",
}


def _describe_wmo_code(code: int | None) -> str:
    if code is None:
        return "Clear Sky"
    return WMO_WEATHER_LABELS.get(int(code), "Variable Clouds")


def _compute_disease_risk(
    *,
    temperature_c: float,
    humidity_pct: int,
    rainfall_prob_pct: int,
    wind_kmh: float,
) -> tuple[str, str, list[str]]:
    """Compute fungal disease risk tier, summary advisory, and actionable field tips."""
    if humidity_pct >= 80 or (humidity_pct >= 70 and rainfall_prob_pct >= 60):
        risk_level = "High Fungal Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "conditions strongly favor moisture-driven foliar diseases like blight and mildew."
        )
    elif humidity_pct >= 65 or rainfall_prob_pct >= 40:
        risk_level = "Moderate Fungal Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "monitor lower leaf surfaces and prefer early-morning root watering."
        )
    else:
        risk_level = "Low Moisture Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "ambient conditions show low moisture-driven disease pressure."
        )

    guidance: list[str] = []
    if rainfall_prob_pct >= 50:
        guidance.append(
            "Avoid foliar sprays before rainfall; schedule protective treatments after leaves dry."
        )
    elif wind_kmh >= 18:
        guidance.append(
            f"Wind speed is {wind_kmh} km/h — delay misting or spraying to prevent drift."
        )
    else:
        guidance.append(
            f"Calm wind window ({wind_kmh} km/h) is suitable for targeted morning leaf inspections or treatments."
        )

    if humidity_pct >= 75:
        guidance.append(
            "Improve airflow around dense tomato, potato, and chilli canopies and avoid overhead irrigation."
        )
    elif temperature_c >= 34:
        guidance.append(
            f"High heat ({temperature_c:.1f}°C) increases transpiration stress — water at dawn and mulch root zones."
        )
    else:
        guidance.append(
            "Maintain consistent root-zone irrigation in the morning so foliage stays dry overnight."
        )

    if risk_level == "High Fungal Risk":
        guidance.append(
            "Inspect older lower leaves for dark concentric lesions or white powdery patches today."
        )
    else:
        guidance.append(
            "Continue routine weekly leaf scans to establish a clean baseline across tracked plots."
        )

    return risk_level, advisory, guidance


def _format_hour_label(iso_time: str) -> str:
    try:
        dt = datetime.fromisoformat(iso_time)
        return dt.strftime("%I %p").lstrip("0")
    except ValueError:
        return iso_time[-5:] if len(iso_time) >= 5 else iso_time


def _geocode_open_meteo(location: str) -> tuple[float, float, str]:
    """Resolve a city/location string into coordinates via Open-Meteo Geocoding API."""
    parts = [part.strip() for part in location.split(",") if part.strip()]
    city_query = parts[0] if parts else location.strip()
    region_hint = parts[1].lower() if len(parts) > 1 else ""

    try:
        geo_resp = httpx.get(
            OPEN_METEO_GEOCODING_URL,
            params={"name": city_query, "count": 5, "language": "en", "format": "json"},
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach Open-Meteo geocoding service.",
        ) from exc

    if geo_resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Geocoding service returned unexpected status {geo_resp.status_code}.",
        )

    results = geo_resp.json().get("results") or []
    if not results:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Location '{location}' was not found. Try a nearby city name (e.g. Kolkata, IN).",
        )

    chosen = results[0]
    if region_hint:
        for candidate in results:
            country_code = str(candidate.get("country_code") or "").lower()
            country_name = str(candidate.get("country") or "").lower()
            admin1 = str(candidate.get("admin1") or "").lower()
            if region_hint in (country_code, country_name, admin1) or region_hint in country_name:
                chosen = candidate
                break

    name = str(chosen.get("name") or city_query)
    country_code = str(chosen.get("country_code") or "")
    admin1 = str(chosen.get("admin1") or "")
    if country_code:
        display_location = f"{name}, {country_code}"
    elif admin1:
        display_location = f"{name}, {admin1}"
    else:
        display_location = name

    return float(chosen["latitude"]), float(chosen["longitude"]), display_location


def _fetch_open_meteo_weather(
    *,
    latitude: float,
    longitude: float,
    display_location: str,
) -> dict[str, Any]:
    """Fetch live current weather and 24h hourly forecast from Open-Meteo (no API key needed)."""
    try:
        forecast_resp = httpx.get(
            OPEN_METEO_FORECAST_URL,
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": (
                    "temperature_2m,relative_humidity_2m,apparent_temperature,"
                    "weather_code,wind_speed_10m"
                ),
                "hourly": (
                    "temperature_2m,relative_humidity_2m,precipitation_probability,weather_code"
                ),
                "forecast_days": 2,
                "timezone": "auto",
            },
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach Open-Meteo weather service.",
        ) from exc

    if forecast_resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Open-Meteo returned unexpected status {forecast_resp.status_code}.",
        )

    payload = forecast_resp.json()
    current = payload.get("current") or {}
    hourly = payload.get("hourly") or {}

    temperature_c = round(float(current.get("temperature_2m", 0.0)), 1)
    feels_like_raw = current.get("apparent_temperature")
    feels_like_c = round(float(feels_like_raw), 1) if feels_like_raw is not None else None
    humidity_pct = int(round(float(current.get("relative_humidity_2m", 0))))
    wind_kmh = round(float(current.get("wind_speed_10m", 0.0)), 1)
    condition = _describe_wmo_code(current.get("weather_code"))

    times: list[str] = hourly.get("time") or []
    temps: list[Any] = hourly.get("temperature_2m") or []
    humidities: list[Any] = hourly.get("relative_humidity_2m") or []
    rain_probs: list[Any] = hourly.get("precipitation_probability") or []
    codes: list[Any] = hourly.get("weather_code") or []

    current_time = str(current.get("time") or "")
    current_hour_prefix = current_time[:13] if len(current_time) >= 13 else ""
    start_idx = 0
    if current_hour_prefix and times:
        for idx, t in enumerate(times):
            if str(t).startswith(current_hour_prefix):
                start_idx = idx
                break

    window_end = min(len(times), start_idx + 24)
    window_rain = [
        int(round(float(rain_probs[i])))
        for i in range(start_idx, min(window_end, len(rain_probs)))
        if rain_probs[i] is not None
    ]
    rainfall_prob_pct = max(window_rain) if window_rain else 0

    hourly_forecast: list[dict[str, Any]] = []
    for idx in range(start_idx, window_end, 4):
        if len(hourly_forecast) >= 6:
            break
        t_val = temps[idx] if idx < len(temps) and temps[idx] is not None else temperature_c
        h_val = (
            humidities[idx]
            if idx < len(humidities) and humidities[idx] is not None
            else humidity_pct
        )
        r_val = (
            rain_probs[idx]
            if idx < len(rain_probs) and rain_probs[idx] is not None
            else 0
        )
        c_val = codes[idx] if idx < len(codes) else current.get("weather_code")
        hourly_forecast.append(
            {
                "time_label": _format_hour_label(str(times[idx])),
                "temperature_c": round(float(t_val), 1),
                "humidity_pct": int(round(float(h_val))),
                "rainfall_probability_pct": int(round(float(r_val))),
                "condition": _describe_wmo_code(c_val),
            }
        )

    risk_level, advisory, crop_guidance = _compute_disease_risk(
        temperature_c=temperature_c,
        humidity_pct=humidity_pct,
        rainfall_prob_pct=rainfall_prob_pct,
        wind_kmh=wind_kmh,
    )

    return {
        "location": display_location,
        "temperature_c": temperature_c,
        "feels_like_c": feels_like_c,
        "condition": condition,
        "humidity_pct": humidity_pct,
        "rainfall_probability_pct": rainfall_prob_pct,
        "wind_kmh": wind_kmh,
        "risk_level": risk_level,
        "advisory": advisory,
        "crop_guidance": crop_guidance,
        "hourly_forecast": hourly_forecast,
        "source": "open-meteo",
    }


def _fetch_openweathermap_weather(location: str, settings: Settings) -> dict[str, Any]:
    """Fetch live weather telemetry from OpenWeatherMap when WEATHER_API_KEY is configured."""
    base_url = settings.WEATHER_API_BASE_URL.strip().rstrip("/")
    api_key = settings.WEATHER_API_KEY.strip()

    try:
        current_resp = httpx.get(
            f"{base_url}/weather",
            params={"q": location, "appid": api_key, "units": "metric"},
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
        forecast_resp = httpx.get(
            f"{base_url}/forecast",
            params={"q": location, "appid": api_key, "units": "metric", "cnt": 8},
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
            detail=f"Location '{location}' was not found by the Weather API.",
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

    temperature_c = round(float(main["temp"]), 1)
    feels_like_raw = main.get("feels_like")
    feels_like_c = round(float(feels_like_raw), 1) if feels_like_raw is not None else None
    humidity_pct = int(main["humidity"])
    wind_kmh = round(float(wind.get("speed", 0.0)) * 3.6, 1)
    condition = str(weather_list[0].get("description") or "Clear").title()
    resolved_name = str(current_data.get("name") or location)
    country = str((current_data.get("sys") or {}).get("country") or "")
    display_location = f"{resolved_name}, {country}".strip(", ")

    rainfall_prob_pct = 0
    hourly_forecast: list[dict[str, Any]] = []
    if forecast_resp.status_code == 200:
        forecast_items = forecast_resp.json().get("list") or []
        if forecast_items:
            max_pop = max(float(item.get("pop", 0.0)) for item in forecast_items)
            rainfall_prob_pct = round(max_pop * 100)
            for item in forecast_items[:6]:
                item_main = item.get("main") or {}
                item_weather = (item.get("weather") or [{}])[0]
                dt_txt = str(item.get("dt_txt") or "").replace(" ", "T")
                hourly_forecast.append(
                    {
                        "time_label": _format_hour_label(dt_txt),
                        "temperature_c": round(float(item_main.get("temp", temperature_c)), 1),
                        "humidity_pct": int(item_main.get("humidity", humidity_pct)),
                        "rainfall_probability_pct": round(float(item.get("pop", 0.0)) * 100),
                        "condition": str(item_weather.get("description") or condition).title(),
                    }
                )

    risk_level, advisory, crop_guidance = _compute_disease_risk(
        temperature_c=temperature_c,
        humidity_pct=humidity_pct,
        rainfall_prob_pct=rainfall_prob_pct,
        wind_kmh=wind_kmh,
    )

    return {
        "location": display_location,
        "temperature_c": temperature_c,
        "feels_like_c": feels_like_c,
        "condition": condition,
        "humidity_pct": humidity_pct,
        "rainfall_probability_pct": rainfall_prob_pct,
        "wind_kmh": wind_kmh,
        "risk_level": risk_level,
        "advisory": advisory,
        "crop_guidance": crop_guidance,
        "hourly_forecast": hourly_forecast,
        "source": "openweathermap",
    }


def _reverse_geocode_coords(latitude: float, longitude: float) -> str:
    """Resolve coordinates into a friendly 'City, CC' label; falls back to coordinates."""
    fallback = f"Current Location ({latitude:.2f}°, {longitude:.2f}°)"
    try:
        resp = httpx.get(
            REVERSE_GEOCODE_URL,
            params={
                "latitude": latitude,
                "longitude": longitude,
                "localityLanguage": "en",
            },
            timeout=3.0,
        )
        if resp.status_code != 200:
            return fallback
        data = resp.json() or {}
        city = str(
            data.get("city")
            or data.get("locality")
            or data.get("principalSubdivision")
            or ""
        ).strip()
        country_code = str(data.get("countryCode") or "").strip()
        if city and country_code:
            return f"{city}, {country_code}"
        if city:
            return city
    except (httpx.HTTPError, ValueError):
        return fallback
    return fallback


def fetch_real_weather_risk(
    location: str,
    settings: Settings,
    *,
    latitude: float | None = None,
    longitude: float | None = None,
) -> dict[str, Any]:
    """Fetch live weather telemetry using OpenWeatherMap (if configured) or Open-Meteo."""
    if latitude is not None and longitude is not None:
        label = location.strip() or _reverse_geocode_coords(latitude, longitude)
        return _fetch_open_meteo_weather(
            latitude=latitude,
            longitude=longitude,
            display_location=label,
        )

    cleaned_location = location.strip()
    if not cleaned_location:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Enter a city or save your farm location in Profile to view live weather risk.",
        )

    if settings.weather_configured:
        return _fetch_openweathermap_weather(cleaned_location, settings)

    lat, lon, resolved_label = _geocode_open_meteo(cleaned_location)
    return _fetch_open_meteo_weather(
        latitude=lat,
        longitude=lon,
        display_location=resolved_label,
    )
