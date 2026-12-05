from typing import Any

import httpx
from fastapi import HTTPException, status

from app.core.config import Settings

DEFAULT_TIMEOUT_SECONDS = 5.0


def get_supabase_headers(
    settings: Settings,
    access_token: str | None = None,
    use_service_role: bool = False,
) -> dict[str, str]:
    """Build standard headers for Supabase Auth, PostgREST, and Storage requests."""
    if use_service_role:
        api_key = settings.SUPABASE_SERVICE_ROLE_KEY.strip()
        if not api_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Supabase service role key is not configured on the backend.",
            )
        bearer = api_key
    else:
        api_key = settings.SUPABASE_ANON_KEY.strip()
        if not api_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Supabase API key is not configured on the backend.",
            )
        bearer = access_token or api_key

    headers = {
        "apikey": api_key,
        "Accept": "application/json",
    }
    if bearer:
        headers["Authorization"] = f"Bearer {bearer}"
    return headers


def check_supabase_health(settings: Settings) -> str:
    """Check whether the configured Supabase project Auth API is reachable."""
    if not settings.supabase_configured:
        return "not_configured"

    base_url = settings.SUPABASE_URL.strip().rstrip("/")
    try:
        response = httpx.get(
            f"{base_url}/auth/v1/health",
            headers={"apikey": settings.SUPABASE_ANON_KEY.strip()},
            timeout=3.0,
        )
        return "connected" if response.status_code == 200 else "unreachable"
    except httpx.HTTPError:
        return "unreachable"


def verify_access_token(access_token: str, settings: Settings) -> dict[str, Any]:
    """Verify a Supabase JWT access token via Supabase Auth and return the user payload."""
    if not settings.supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase authentication is not configured on the backend.",
        )

    base_url = settings.SUPABASE_URL.strip().rstrip("/")
    try:
        response = httpx.get(
            f"{base_url}/auth/v1/user",
            headers=get_supabase_headers(settings, access_token=access_token),
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach Supabase authentication service.",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Supabase access token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Supabase authentication returned unexpected status {response.status_code}.",
        )

    return response.json()


def get_user_profile(
    user_id: str,
    access_token: str,
    settings: Settings,
) -> dict[str, Any] | None:
    """Fetch a user's profile row from public.profiles enforcing Supabase RLS."""
    if not settings.supabase_configured:
        return None

    base_url = settings.SUPABASE_URL.strip().rstrip("/")
    try:
        response = httpx.get(
            f"{base_url}/rest/v1/profiles",
            params={
                "id": f"eq.{user_id}",
                "select": "id,email,full_name,role,location,avatar_url,created_at,updated_at",
            },
            headers=get_supabase_headers(settings, access_token=access_token),
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError:
        return None

    if response.status_code != 200:
        return None

    rows = response.json()
    if isinstance(rows, list) and rows:
        return rows[0]
    return None
