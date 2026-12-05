from fastapi import HTTPException, status
from fastapi.testclient import TestClient

from app.core import auth as auth_core
from app.main import app

client = TestClient(app)


def test_auth_me_requires_bearer_token() -> None:
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
    assert "Missing Bearer authentication token" in response.json()["detail"]


def test_auth_me_rejects_invalid_token(monkeypatch) -> None:
    def _reject_token(_token, _settings):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Supabase access token.",
        )

    monkeypatch.setattr(auth_core, "verify_access_token", _reject_token)
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )
    assert response.status_code == 401


def test_auth_me_returns_verified_profile(monkeypatch) -> None:
    monkeypatch.setattr(
        auth_core,
        "verify_access_token",
        lambda _token, _settings: {
            "id": "11111111-1111-1111-1111-111111111111",
            "email": "grower@example.com",
            "user_metadata": {"full_name": "Aarav Patel"},
        },
    )
    monkeypatch.setattr(
        auth_core,
        "get_user_profile",
        lambda _uid, _token, _settings: {
            "id": "11111111-1111-1111-1111-111111111111",
            "email": "grower@example.com",
            "full_name": "Aarav Patel",
            "role": "user",
            "location": "Green Valley Plot",
            "avatar_url": None,
            "created_at": "2026-12-05T19:50:00+00:00",
            "updated_at": "2026-12-05T19:50:00+00:00",
        },
    )

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer valid-supabase-jwt"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["id"] == "11111111-1111-1111-1111-111111111111"
    assert payload["email"] == "grower@example.com"
    assert payload["full_name"] == "Aarav Patel"
    assert payload["role"] == "user"
    assert payload["location"] == "Green Valley Plot"
