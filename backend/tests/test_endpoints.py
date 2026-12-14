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


def test_weather_endpoint_requires_configured_api_key() -> None:
    app.dependency_overrides[get_auth_context] = _mock_auth_context
    app.dependency_overrides[get_settings] = lambda: Settings(
        WEATHER_API_KEY="",
        WEATHER_API_BASE_URL="https://api.openweathermap.org/data/2.5",
    )
    try:
        resp = client.get("/api/v1/weather/risk?location=Kolkata")
        assert resp.status_code == 503
        assert "Weather API credentials are not configured" in resp.json()["detail"]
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
