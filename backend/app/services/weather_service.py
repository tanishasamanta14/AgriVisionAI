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


WMO_WEATHER_LABELS_HI: dict[int, str] = {
    0: "साफ आसमान",
    1: "मुख्यतः साफ",
    2: "आंशिक बादल",
    3: "घने बादल",
    45: "कोहरा",
    48: "घना कोहरा",
    51: "हल्की बूंदाबांदी",
    53: "मध्यम बूंदाबांदी",
    55: "तेज़ बूंदाबांदी",
    61: "हल्की बारिश",
    63: "मध्यम बारिश",
    65: "तेज़ बारिश",
    80: "हल्की बौछारें",
    81: "मध्यम बौछारें",
    82: "तेज़ बौछारें",
    95: "आंधी-तूफान",
    96: "ओलावृष्टि के साथ तूफान",
    99: "तेज़ ओलावृष्टि तूफान",
}

WMO_WEATHER_LABELS_BN: dict[int, str] = {
    0: "পরিষ্কার আকাশ",
    1: "প্রধানত পরিষ্কার",
    2: "আংশিক মেঘলা",
    3: "মেঘাচ্ছন্ন",
    45: "কুয়াশাচ্ছন্ন",
    48: "ঘন কুয়াশা",
    51: "হালকা গুঁড়ি গুঁড়ি বৃষ্টি",
    53: "মাঝারি গুঁড়ি গুঁড়ি বৃষ্টি",
    55: "ঘন গুঁড়ি গুঁড়ি বৃষ্টি",
    61: "হালকা বৃষ্টি",
    63: "মাঝারি বৃষ্টি",
    65: "ভারী বৃষ্টি",
    80: "হালকা বৃষ্টির ঝাপটা",
    81: "মাঝারি বৃষ্টির ঝাপটা",
    82: "প্রবল বৃষ্টির ঝাপটা",
    95: "বজ্রসহ বৃষ্টি",
    96: "হালকা শিলাবৃষ্টিসহ ঝড়",
    99: "ভারী শিলাবৃষ্টিসহ ঝড়",
}


def _describe_wmo_code(code: int | None, language: str = "en") -> str:
    if code is None:
        return (
            "साफ आसमान"
            if language == "hi"
            else "পরিষ্কার আকাশ"
            if language == "bn"
            else "Clear Sky"
        )
    idx = int(code)
    if language == "hi":
        return WMO_WEATHER_LABELS_HI.get(idx, "बदलते बादल")
    if language == "bn":
        return WMO_WEATHER_LABELS_BN.get(idx, "পরিবর্তনশীল মেঘ")
    return WMO_WEATHER_LABELS.get(idx, "Variable Clouds")


def _compute_disease_risk(
    *,
    temperature_c: float,
    humidity_pct: int,
    rainfall_prob_pct: int,
    wind_kmh: float,
    language: str = "en",
) -> tuple[str, str, str, list[str]]:
    """Compute fungal disease risk tier, localized risk label, summary advisory, and actionable field tips."""
    if humidity_pct >= 80 or (humidity_pct >= 70 and rainfall_prob_pct >= 60):
        risk_tier = "high"
    elif humidity_pct >= 65 or rainfall_prob_pct >= 40:
        risk_tier = "moderate"
    else:
        risk_tier = "low"

    if language == "hi":
        if risk_tier == "high":
            risk_level = "उच्च फंगल जोखिम"
            advisory = (
                f"नमी {humidity_pct}% और अगले 24 घंटे में बारिश की संभावना {rainfall_prob_pct}% है; "
                "झुलसा (ब्लाइट) और फफूंद रोग तेजी से फैल सकते हैं।"
            )
        elif risk_tier == "moderate":
            risk_level = "मध्यम फंगल जोखिम"
            advisory = (
                f"नमी {humidity_pct}% और 24 घंटे में बारिश की संभावना {rainfall_prob_pct}% है; "
                "निचली पत्तियों की जांच करें और सुबह जड़ों में पानी दें।"
            )
        else:
            risk_level = "कम नमी जोखिम"
            advisory = (
                f"नमी {humidity_pct}% और 24 घंटे में बारिश की संभावना {rainfall_prob_pct}% है; "
                "आज फफूंद रोग फैलने का खतरा कम है।"
            )

        guidance: list[str] = []
        if rainfall_prob_pct >= 50:
            guidance.append("बारिश से पहले छिड़काव न करें; पत्तियां सूखने के बाद ही सुरक्षा स्प्रे करें।")
        elif wind_kmh >= 18:
            guidance.append(f"हवा की गति {wind_kmh} किमी/घंटा है — दवा उड़ने से बचाने के लिए अभी छिड़काव टालें।")
        else:
            guidance.append(f"शांत हवा ({wind_kmh} किमी/घंटा) सुबह पत्तियों की जांच और सुरक्षित छिड़काव के लिए उपयुक्त है।")

        if humidity_pct >= 75:
            guidance.append("टमाटर, आलू और मिर्च के पौधों के बीच हवा का बहाव बढ़ाएं और ऊपर से पानी न डालें।")
        elif temperature_c >= 34:
            guidance.append(f"तेज़ गर्मी ({temperature_c:.1f}°C) में सुबह जल्दी जड़ों में पानी दें और मल्चिंग करें।")
        else:
            guidance.append("सुबह के समय केवल जड़ों में पानी दें ताकि रात तक पत्तियां सूखी रहें।")

        if risk_tier == "high":
            guidance.append("आज निचली पुरानी पत्तियों पर काले धब्बे या सफेद फफूंद की जांच ज़रूर करें।")
        else:
            guidance.append("फसल को स्वस्थ रखने के लिए हर सप्ताह पत्तियों का नियमित AI स्कैन करें।")

        return risk_tier, risk_level, advisory, guidance

    if language == "bn":
        if risk_tier == "high":
            risk_level = "উচ্চ ছত্রাক ঝুঁকি"
            advisory = (
                f"আর্দ্রতা {humidity_pct}% এবং আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা {rainfall_prob_pct}%; "
                "ব্লাইট ও ছত্রাকজনিত পাতার রোগ দ্রুত ছড়াতে পারে।"
            )
        elif risk_tier == "moderate":
            risk_level = "মাঝারি ছত্রাক ঝুঁকি"
            advisory = (
                f"আর্দ্রতা {humidity_pct}% এবং ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা {rainfall_prob_pct}%; "
                "গাছের নিচের পাতা পরীক্ষা করুন এবং সকালে গোড়ায় জল দিন।"
            )
        else:
            risk_level = "কম আর্দ্রতা ঝুঁকি"
            advisory = (
                f"আর্দ্রতা {humidity_pct}% এবং ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা {rainfall_prob_pct}%; "
                "আজ আর্দ্রতাজনিত ছত্রাক রোগের ঝুঁকি কম।"
            )

        guidance = []
        if rainfall_prob_pct >= 50:
            guidance.append("বৃষ্টির আগে স্প্রে করবেন না; পাতা শুকিয়ে যাওয়ার পর সুরক্ষামূলক স্প্রে করুন।")
        elif wind_kmh >= 18:
            guidance.append(f"বাতাসের গতি {wind_kmh} কিমি/ঘণ্টা — ওষুধ উড়ে যাওয়া এড়াতে এখন স্প্রে স্থগিত রাখুন।")
        else:
            guidance.append(f"শান্ত বাতাস ({wind_kmh} কিমি/ঘণ্টা) সকালে পাতা পরীক্ষা ও স্প্রে করার জন্য উপযোগী।")

        if humidity_pct >= 75:
            guidance.append("টমেটো, আলু ও মরিচ গাছের মাঝে বাতাস চলাচল বাড়ান এবং পাতার ওপর জল দেবেন না।")
        elif temperature_c >= 34:
            guidance.append(f"অতিরিক্ত গরমে ({temperature_c:.1f}°C) ভোরে গোড়ায় জল দিন এবং মাটি ঢেকে রাখুন।")
        else:
            guidance.append("সকালে শুধুমাত্র গাছের গোড়ায় জল দিন যাতে রাতে পাতা শুকনো থাকে।")

        if risk_tier == "high":
            guidance.append("আজ নিচের পুরনো পাতায় কালো দাগ বা সাদা ছত্রাক আছে কিনা পরীক্ষা করুন।")
        else:
            guidance.append("ফসল সুস্থ রাখতে প্রতি সপ্তাহে নিয়মিত পাতার AI স্ক্যান করুন।")

        return risk_tier, risk_level, advisory, guidance

    if risk_tier == "high":
        risk_level = "High Fungal Risk"
        advisory = (
            f"Observed humidity is {humidity_pct}% with {rainfall_prob_pct}% 24h rain probability; "
            "conditions strongly favor moisture-driven foliar diseases like blight and mildew."
        )
    elif risk_tier == "moderate":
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

    guidance = []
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

    if risk_tier == "high":
        guidance.append(
            "Inspect older lower leaves for dark concentric lesions or white powdery patches today."
        )
    else:
        guidance.append(
            "Continue routine weekly leaf scans to establish a clean baseline across tracked plots."
        )

    return risk_tier, risk_level, advisory, guidance


def _format_hour_label(iso_time: str) -> str:
    try:
        dt = datetime.fromisoformat(iso_time)
        return dt.strftime("%I %p").lstrip("0")
    except ValueError:
        return iso_time[-5:] if len(iso_time) >= 5 else iso_time


def _resolve_is_day(is_day_raw: Any, iso_time: str = "") -> bool:
    """Use Open-Meteo's astronomical is_day (1/0) when available, else infer from local hour."""
    if is_day_raw is not None:
        return bool(int(is_day_raw))
    try:
        dt = datetime.fromisoformat(iso_time)
        return 6 <= dt.hour < 18
    except ValueError:
        return True


def _map_owm_id_to_wmo(owm_id: int | None) -> int:
    if owm_id is None:
        return 0
    if 200 <= owm_id < 300:
        return 95
    if 300 <= owm_id < 400:
        return 53
    if 500 <= owm_id < 600:
        return 65 if owm_id >= 502 else 61
    if 600 <= owm_id < 700:
        return 73
    if 700 <= owm_id < 800:
        return 45
    if owm_id == 800:
        return 0
    if owm_id in (801, 802):
        return 2
    return 3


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
    language: str = "en",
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
                    "weather_code,is_day,wind_speed_10m"
                ),
                "hourly": (
                    "temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,is_day"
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
    current_code_raw = current.get("weather_code")
    current_code = int(current_code_raw) if current_code_raw is not None else 0
    condition = _describe_wmo_code(current_code, language)
    current_time = str(current.get("time") or "")
    current_is_day = _resolve_is_day(current.get("is_day"), current_time)

    times: list[str] = hourly.get("time") or []
    temps: list[Any] = hourly.get("temperature_2m") or []
    humidities: list[Any] = hourly.get("relative_humidity_2m") or []
    rain_probs: list[Any] = hourly.get("precipitation_probability") or []
    codes: list[Any] = hourly.get("weather_code") or []
    is_day_list: list[Any] = hourly.get("is_day") or []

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
        c_val = codes[idx] if idx < len(codes) else current_code
        slot_code = int(c_val) if c_val is not None else current_code
        slot_time = str(times[idx])
        slot_is_day_raw = is_day_list[idx] if idx < len(is_day_list) else None
        hourly_forecast.append(
            {
                "time_label": _format_hour_label(slot_time),
                "temperature_c": round(float(t_val), 1),
                "humidity_pct": int(round(float(h_val))),
                "rainfall_probability_pct": int(round(float(r_val))),
                "condition": _describe_wmo_code(slot_code, language),
                "weather_code": slot_code,
                "is_day": _resolve_is_day(slot_is_day_raw, slot_time),
            }
        )

    risk_tier, risk_level, advisory, crop_guidance = _compute_disease_risk(
        temperature_c=temperature_c,
        humidity_pct=humidity_pct,
        rainfall_prob_pct=rainfall_prob_pct,
        wind_kmh=wind_kmh,
        language=language,
    )

    return {
        "location": display_location,
        "temperature_c": temperature_c,
        "feels_like_c": feels_like_c,
        "condition": condition,
        "weather_code": current_code,
        "is_day": current_is_day,
        "humidity_pct": humidity_pct,
        "rainfall_probability_pct": rainfall_prob_pct,
        "wind_kmh": wind_kmh,
        "risk_tier": risk_tier,
        "risk_level": risk_level,
        "advisory": advisory,
        "crop_guidance": crop_guidance,
        "hourly_forecast": hourly_forecast,
        "source": "open-meteo",
    }


def _fetch_openweathermap_weather(
    location: str, settings: Settings, language: str = "en"
) -> dict[str, Any]:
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
    current_wmo = _map_owm_id_to_wmo(weather_list[0].get("id"))
    current_icon = str(weather_list[0].get("icon") or "01d")
    current_is_day = not current_icon.endswith("n")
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
                item_icon = str(item_weather.get("icon") or "")
                hourly_forecast.append(
                    {
                        "time_label": _format_hour_label(dt_txt),
                        "temperature_c": round(float(item_main.get("temp", temperature_c)), 1),
                        "humidity_pct": int(item_main.get("humidity", humidity_pct)),
                        "rainfall_probability_pct": round(float(item.get("pop", 0.0)) * 100),
                        "condition": str(item_weather.get("description") or condition).title(),
                        "weather_code": _map_owm_id_to_wmo(item_weather.get("id")),
                        "is_day": not item_icon.endswith("n") if item_icon else _resolve_is_day(None, dt_txt),
                    }
                )

    risk_tier, risk_level, advisory, crop_guidance = _compute_disease_risk(
        temperature_c=temperature_c,
        humidity_pct=humidity_pct,
        rainfall_prob_pct=rainfall_prob_pct,
        wind_kmh=wind_kmh,
        language=language,
    )

    return {
        "location": display_location,
        "temperature_c": temperature_c,
        "feels_like_c": feels_like_c,
        "condition": condition,
        "weather_code": current_wmo,
        "is_day": current_is_day,
        "humidity_pct": humidity_pct,
        "rainfall_probability_pct": rainfall_prob_pct,
        "wind_kmh": wind_kmh,
        "risk_tier": risk_tier,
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
    language: str = "en",
) -> dict[str, Any]:
    """Fetch live weather telemetry using OpenWeatherMap (if configured) or Open-Meteo."""
    if latitude is not None and longitude is not None:
        label = location.strip() or _reverse_geocode_coords(latitude, longitude)
        return _fetch_open_meteo_weather(
            latitude=latitude,
            longitude=longitude,
            display_location=label,
            language=language,
        )

    cleaned_location = location.strip()
    if not cleaned_location:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Enter a city or save your farm location in Profile to view live weather risk.",
        )

    if settings.weather_configured:
        return _fetch_openweathermap_weather(cleaned_location, settings, language=language)

    lat, lon, resolved_label = _geocode_open_meteo(cleaned_location)
    return _fetch_open_meteo_weather(
        latitude=lat,
        longitude=lon,
        display_location=resolved_label,
        language=language,
    )
