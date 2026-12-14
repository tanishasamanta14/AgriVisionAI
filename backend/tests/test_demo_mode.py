from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app
from app.services import local_demo_service
from app.services.demo_seed_data import DEMO_EMAIL, DEMO_PASSWORD_DEFAULT

client = TestClient(app)


def _dev_settings_no_supabase() -> Settings:
    return Settings(
        APP_ENV="development",
        ENABLE_DEMO_MODE=True,
        SUPABASE_URL="",
        SUPABASE_ANON_KEY="",
    )


def test_demo_login_disabled_in_production() -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(
        APP_ENV="production",
        ENABLE_DEMO_MODE=True,
    )
    try:
        resp = client.post(
            "/api/v1/auth/demo-login",
            json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD_DEFAULT},
        )
        assert resp.status_code == 403
        assert "disabled outside local development" in resp.json()["detail"]
    finally:
        app.dependency_overrides.clear()


def test_demo_login_disabled_when_flag_false() -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(
        APP_ENV="development",
        ENABLE_DEMO_MODE=False,
    )
    try:
        resp = client.post(
            "/api/v1/auth/demo-login",
            json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD_DEFAULT},
        )
        assert resp.status_code == 403
    finally:
        app.dependency_overrides.clear()


def test_demo_login_and_seeded_dashboard_queries(tmp_path, monkeypatch) -> None:
    isolated_db = tmp_path / "test_demo.db"
    monkeypatch.setattr(local_demo_service, "DEMO_DB_PATH", isolated_db)
    local_demo_service.seed_local_demo_db(reset=True, db_path=isolated_db)

    app.dependency_overrides[get_settings] = _dev_settings_no_supabase
    try:
        bad_resp = client.post(
            "/api/v1/auth/demo-login",
            json={"email": DEMO_EMAIL, "password": "WrongPassword!"},
        )
        assert bad_resp.status_code == 401

        login_resp = client.post(
            "/api/v1/auth/demo-login",
            json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD_DEFAULT},
        )
        assert login_resp.status_code == 200
        login_data = login_resp.json()
        assert login_data["auth_mode"] == "local_demo"
        assert login_data["supabase_connected"] is False
        assert login_data["user"]["full_name"] == "Alex Green"
        assert login_data["user"]["account_type"] == "demo"
        assert login_data["user"]["is_demo"] is True

        headers = {"Authorization": f"Bearer {login_data['access_token']}"}

        summary = client.get("/api/v1/dashboard/summary", headers=headers)
        assert summary.status_code == 200
        assert summary.json() == {
            "total_scans": 24,
            "healthy_scans": 18,
            "diseases_detected": 6,
            "high_risk_alerts": 2,
            "total_plants": 5,
            "unread_notifications": 3,
        }

        analytics = client.get("/api/v1/dashboard/analytics?days=30", headers=headers)
        assert analytics.status_code == 200
        analytics_data = analytics.json()
        assert analytics_data["has_data"] is True
        assert analytics_data["total_scans"] == 24
        assert analytics_data["healthy_scans"] == 18
        assert analytics_data["diseases_detected"] == 6

        plants = client.get("/api/v1/plants", headers=headers)
        assert plants.status_code == 200
        crop_types = {p["crop_type"] for p in plants.json()}
        assert crop_types == {"Tomato", "Potato", "Chilli", "Brinjal", "Cucumber"}

        scans = client.get("/api/v1/scans", headers=headers)
        assert scans.status_code == 200
        assert len(scans.json()) == 24

        recs = client.get("/api/v1/recommendations", headers=headers)
        assert recs.status_code == 200
        assert len(recs.json()) == 4

        notifs = client.get("/api/v1/notifications", headers=headers)
        assert notifs.status_code == 200
        assert len(notifs.json()) == 3
    finally:
        app.dependency_overrides.clear()


def test_local_demo_token_rejected_when_supabase_is_configured() -> None:
    dev_settings = _dev_settings_no_supabase()
    local_token = local_demo_service.issue_local_demo_token(dev_settings)

    supa_settings = Settings(
        APP_ENV="development",
        ENABLE_DEMO_MODE=True,
        SUPABASE_URL="https://example.supabase.co",
        SUPABASE_ANON_KEY="example-anon-key",
    )
    assert local_demo_service.verify_local_demo_token(local_token, supa_settings) is None
