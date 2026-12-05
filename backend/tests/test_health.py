from fastapi.testclient import TestClient

from app.api import health as health_api
from app.main import app

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["health_endpoint"] == "/api/v1/health"


def test_health_endpoint(monkeypatch) -> None:
    monkeypatch.setattr(health_api, "check_supabase_health", lambda _settings: "connected")
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["service"] == "AgriVision AI API"
    assert payload["supabase"] == "connected"
    assert "timestamp" in payload
