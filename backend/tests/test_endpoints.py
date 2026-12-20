from fastapi.testclient import TestClient

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.main import app
from app.schemas.auth import AuthenticatedUserResponse

client = TestClient(app)


def _mock_auth_context() -> AuthContext:
    return AuthContext(
        user=AuthenticatedUserResponse(
            id="11111111-1111-1111-1111-111111111111",
            email="grower@example.com",
            full_name="Test Grower",
            role="user",
            location="",
        ),
        access_token="test-jwt-token",
    )


def test_protected_endpoints_require_bearer_token() -> None:
    protected_paths = [
        "/api/v1/dashboard/summary",
        "/api/v1/dashboard/analytics",
        "/api/v1/plants",
        "/api/v1/scans",
        "/api/v1/diseases/analytics",
        "/api/v1/recommendations",
        "/api/v1/notifications",
        "/api/v1/weather/risk",
    ]
    for path in protected_paths:
        resp = client.get(path)
        assert resp.status_code == 401, f"Expected 401 for {path}, got {resp.status_code}"


def test_dashboard_summary_empty_database_returns_zeros(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    monkeypatch.setattr(
        "app.api.dashboard.postgrest_select",
        lambda table, token, settings, params=None: [],
    )
    try:
        resp = client.get("/api/v1/dashboard/summary")
        assert resp.status_code == 200
        assert resp.json() == {
            "total_scans": 0,
            "healthy_scans": 0,
            "diseases_detected": 0,
            "high_risk_alerts": 0,
            "total_plants": 0,
            "unread_notifications": 0,
        }
    finally:
        app.dependency_overrides.clear()


def test_dashboard_summary_computes_real_counts(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context

    def _fake_select(table, token, settings, params=None):
        if table == "plant_scans":
            return [
                {"id": "s1", "is_healthy": True, "overall_severity": "healthy"},
                {"id": "s2", "is_healthy": False, "overall_severity": "high"},
                {"id": "s3", "is_healthy": False, "overall_severity": "moderate"},
            ]
        if table == "plants":
            return [{"id": "p1"}, {"id": "p2"}]
        if table == "notifications":
            return [{"id": "n1", "is_read": False}, {"id": "n2", "is_read": True}]
        return []

    monkeypatch.setattr("app.api.dashboard.postgrest_select", _fake_select)
    try:
        resp = client.get("/api/v1/dashboard/summary")
        assert resp.status_code == 200
        assert resp.json() == {
            "total_scans": 3,
            "healthy_scans": 1,
            "diseases_detected": 2,
            "high_risk_alerts": 1,
            "total_plants": 2,
            "unread_notifications": 1,
        }
    finally:
        app.dependency_overrides.clear()


def test_dashboard_analytics_empty_returns_no_data(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    monkeypatch.setattr(
        "app.api.dashboard.postgrest_select",
        lambda table, token, settings, params=None: [],
    )
    try:
        resp = client.get("/api/v1/dashboard/analytics?days=7")
        assert resp.status_code == 200
        payload = resp.json()
        assert payload["has_data"] is False
        assert payload["total_scans"] == 0
        assert payload["daily_trends"] == []
        assert payload["distribution"] == []
        assert payload["top_diseases"] == []
    finally:
        app.dependency_overrides.clear()


def test_weather_endpoint_requires_location_when_profile_empty() -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    app.dependency_overrides[get_settings] = lambda: Settings(
        WEATHER_API_KEY="",
        WEATHER_API_BASE_URL="",
    )
    try:
        resp = client.get("/api/v1/weather/risk")
        assert resp.status_code == 400
        assert "location" in resp.json()["detail"].lower()
    finally:
        app.dependency_overrides.clear()


def test_weather_endpoint_uses_open_meteo_without_api_key(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    app.dependency_overrides[get_settings] = lambda: Settings(
        WEATHER_API_KEY="",
        WEATHER_API_BASE_URL="",
    )

    class _FakeResp:
        def __init__(self, status_code: int, payload: dict):
            self.status_code = status_code
            self._payload = payload

        def json(self) -> dict:
            return self._payload

    def _fake_get(url: str, params=None, timeout=None):
        if "geocoding-api.open-meteo.com" in url:
            return _FakeResp(
                200,
                {
                    "results": [
                        {
                            "name": "Kolkata",
                            "country_code": "IN",
                            "country": "India",
                            "latitude": 22.5726,
                            "longitude": 88.3639,
                        }
                    ]
                },
            )
        return _FakeResp(
            200,
            {
                "current": {
                    "time": "2026-12-20T14:00",
                    "temperature_2m": 27.4,
                    "apparent_temperature": 29.1,
                    "relative_humidity_2m": 82,
                    "weather_code": 61,
                    "wind_speed_10m": 11.2,
                },
                "hourly": {
                    "time": [
                        "2026-12-20T14:00",
                        "2026-12-20T18:00",
                        "2026-12-20T22:00",
                    ],
                    "temperature_2m": [27.4, 24.5, 21.8],
                    "relative_humidity_2m": [82, 86, 88],
                    "precipitation_probability": [65, 70, 40],
                    "weather_code": [61, 80, 3],
                },
            },
        )

    monkeypatch.setattr("app.services.weather_service.httpx.get", _fake_get)
    try:
        resp = client.get("/api/v1/weather/risk?location=Kolkata, IN")
        assert resp.status_code == 200
        data = resp.json()
        assert data["location"] == "Kolkata, IN"
        assert data["source"] == "open-meteo"
        assert data["temperature_c"] == 27.4
        assert data["feels_like_c"] == 29.1
        assert data["humidity_pct"] == 82
        assert data["rainfall_probability_pct"] == 70
        assert data["risk_level"] == "High Fungal Risk"
        assert data["condition"] == "Slight Rain"
        assert len(data["crop_guidance"]) == 3
        assert len(data["hourly_forecast"]) >= 1
    finally:
        app.dependency_overrides.clear()


def test_weather_endpoint_accepts_direct_coordinates(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    app.dependency_overrides[get_settings] = lambda: Settings(
        WEATHER_API_KEY="",
        WEATHER_API_BASE_URL="",
    )

    class _FakeResp:
        status_code = 200

        def json(self) -> dict:
            return {
                "current": {
                    "time": "2026-12-20T10:00",
                    "temperature_2m": 22.0,
                    "apparent_temperature": 22.4,
                    "relative_humidity_2m": 52,
                    "weather_code": 0,
                    "wind_speed_10m": 8.5,
                },
                "hourly": {
                    "time": ["2026-12-20T10:00"],
                    "temperature_2m": [22.0],
                    "relative_humidity_2m": [52],
                    "precipitation_probability": [10],
                    "weather_code": [0],
                },
            }

    monkeypatch.setattr("app.services.weather_service.httpx.get", lambda *a, **kw: _FakeResp())
    try:
        resp = client.get("/api/v1/weather/risk?lat=22.57&lon=88.36")
        assert resp.status_code == 200
        data = resp.json()
        assert data["source"] == "open-meteo"
        assert data["risk_level"] == "Low Moisture Risk"
        assert "22.57" in data["location"]
    finally:
        app.dependency_overrides.clear()


def test_supabase_missing_credentials_returns_503() -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(
        SUPABASE_URL="",
        SUPABASE_ANON_KEY="",
    )
    try:
        resp = client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer some-token"},
        )
        assert resp.status_code == 503
        assert "Supabase is not configured" in resp.json()["detail"]
    finally:
        app.dependency_overrides.clear()


def test_notifications_mark_all_read_and_delete(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context

    sample_row = {
        "id": "notif-1",
        "scan_id": "scan-1",
        "title": "High Risk Alert: Early Blight on Tomato",
        "message": "Inspect leaves promptly.",
        "severity": "high",
        "is_read": True,
        "created_at": "2026-12-20T10:00:00+00:00",
    }

    monkeypatch.setattr(
        "app.api.notifications.postgrest_update",
        lambda table, filters, payload, token, settings: [sample_row],
    )
    monkeypatch.setattr(
        "app.api.notifications.postgrest_delete",
        lambda table, filters, token, settings: (
            [sample_row] if filters.get("id") != "eq.missing" else []
        ),
    )

    try:
        resp_all = client.patch("/api/v1/notifications/read-all")
        assert resp_all.status_code == 200
        assert len(resp_all.json()) == 1
        assert resp_all.json()[0]["is_read"] is True

        resp_del_one = client.delete("/api/v1/notifications/notif-1")
        assert resp_del_one.status_code == 204

        resp_del_missing = client.delete("/api/v1/notifications/missing")
        assert resp_del_missing.status_code == 404

        resp_clear = client.delete("/api/v1/notifications")
        assert resp_clear.status_code == 204
    finally:
        app.dependency_overrides.clear()


def test_plants_patch_update_and_validation(monkeypatch) -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context

    updated_plant = {
        "id": "plant-1",
        "user_id": "11111111-1111-1111-1111-111111111111",
        "name": "Roma Tomato — South Bed",
        "crop_type": "Tomato",
        "botanical_name": "Solanum lycopersicum",
        "plot_location": "Plot B1",
        "health_status": "healthy",
        "last_scanned_at": None,
        "notes": "[Dec 20] Watered thoroughly",
        "created_at": "2026-12-20T10:00:00+00:00",
        "updated_at": "2026-12-20T11:00:00+00:00",
    }

    monkeypatch.setattr(
        "app.api.plants.postgrest_update",
        lambda table, filters, payload, token, settings: (
            [updated_plant] if filters.get("id") == "eq.plant-1" else []
        ),
    )

    try:
        resp_empty = client.patch("/api/v1/plants/plant-1", json={})
        assert resp_empty.status_code == 400

        resp_missing = client.patch(
            "/api/v1/plants/missing",
            json={"plot_location": "Plot B1"},
        )
        assert resp_missing.status_code == 404

        resp_ok = client.patch(
            "/api/v1/plants/plant-1",
            json={"name": "Roma Tomato — South Bed", "notes": "[Dec 20] Watered thoroughly"},
        )
        assert resp_ok.status_code == 200
        assert resp_ok.json()["name"] == "Roma Tomato — South Bed"
        assert "Watered" in resp_ok.json()["notes"]
    finally:
        app.dependency_overrides.clear()
