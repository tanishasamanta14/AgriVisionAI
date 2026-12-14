from typing import Any

import httpx
from fastapi import HTTPException, status

from app.core.config import Settings
from app.services.local_demo_service import (
    local_demo_delete,
    local_demo_insert,
    local_demo_select,
    local_demo_update,
    verify_local_demo_token,
)

DEFAULT_TIMEOUT_SECONDS = 8.0


def _ensure_supabase_configured(settings: Settings) -> str:
    if not settings.supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Supabase is not configured on the backend. "
                "Set SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env."
            ),
        )
    return settings.SUPABASE_URL.strip().rstrip("/")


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
    base_url = _ensure_supabase_configured(settings)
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


def sign_in_supabase_password(
    email: str, password: str, settings: Settings
) -> dict[str, Any]:
    """Sign in via Supabase Auth password grant."""
    base_url = _ensure_supabase_configured(settings)
    try:
        response = httpx.post(
            f"{base_url}/auth/v1/token",
            params={"grant_type": "password"},
            headers={
                "apikey": settings.SUPABASE_ANON_KEY.strip(),
                "Content-Type": "application/json",
            },
            json={"email": email, "password": password},
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach Supabase authentication service.",
        ) from exc

    if response.status_code in (400, 401):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Supabase demo account is not provisioned or credentials are invalid. Run backend/scripts/seed_demo_account.py --seed.",
        )
    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Supabase sign-in returned status {response.status_code}.",
        )
    return response.json()


def _handle_postgrest_response(response: httpx.Response, table: str) -> Any:
    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Database access denied by Row Level Security for '{table}'.",
        )
    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Database query error on '{table}' (status {response.status_code}).",
        )
    if not response.content:
        return []
    return response.json()


def postgrest_select(
    table: str,
    access_token: str,
    settings: Settings,
    params: dict[str, str] | None = None,
) -> list[dict[str, Any]]:
    """Execute an RLS-enforced SELECT against Supabase PostgREST (or isolated local demo DB)."""
    demo_claims = verify_local_demo_token(access_token, settings)
    if demo_claims is not None:
        return local_demo_select(table, str(demo_claims["sub"]), params=params)

    base_url = _ensure_supabase_configured(settings)
    try:
        response = httpx.get(
            f"{base_url}/rest/v1/{table}",
            params=params or {},
            headers=get_supabase_headers(settings, access_token=access_token),
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to query '{table}' in Supabase.",
        ) from exc

    data = _handle_postgrest_response(response, table)
    return data if isinstance(data, list) else []


def postgrest_insert(
    table: str,
    payload: dict[str, Any],
    access_token: str,
    settings: Settings,
) -> dict[str, Any]:
    """Execute an RLS-enforced INSERT against Supabase PostgREST (or isolated local demo DB)."""
    demo_claims = verify_local_demo_token(access_token, settings)
    if demo_claims is not None:
        return local_demo_insert(table, payload, str(demo_claims["sub"]))

    base_url = _ensure_supabase_configured(settings)
    headers = {
        **get_supabase_headers(settings, access_token=access_token),
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }
    try:
        response = httpx.post(
            f"{base_url}/rest/v1/{table}",
            json=payload,
            headers=headers,
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to insert into '{table}' in Supabase.",
        ) from exc

    rows = _handle_postgrest_response(response, table)
    if isinstance(rows, list) and rows:
        return rows[0]
    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"Supabase did not return created record for '{table}'.",
    )


def postgrest_update(
    table: str,
    filters: dict[str, str],
    payload: dict[str, Any],
    access_token: str,
    settings: Settings,
) -> list[dict[str, Any]]:
    """Execute an RLS-enforced PATCH against Supabase PostgREST (or isolated local demo DB)."""
    demo_claims = verify_local_demo_token(access_token, settings)
    if demo_claims is not None:
        return local_demo_update(table, filters, payload, str(demo_claims["sub"]))

    base_url = _ensure_supabase_configured(settings)
    headers = {
        **get_supabase_headers(settings, access_token=access_token),
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }
    try:
        response = httpx.patch(
            f"{base_url}/rest/v1/{table}",
            params=filters,
            json=payload,
            headers=headers,
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to update '{table}' in Supabase.",
        ) from exc

    data = _handle_postgrest_response(response, table)
    return data if isinstance(data, list) else []


def postgrest_delete(
    table: str,
    filters: dict[str, str],
    access_token: str,
    settings: Settings,
) -> list[dict[str, Any]]:
    """Execute an RLS-enforced DELETE against Supabase PostgREST (or isolated local demo DB)."""
    demo_claims = verify_local_demo_token(access_token, settings)
    if demo_claims is not None:
        return local_demo_delete(table, filters, str(demo_claims["sub"]))

    base_url = _ensure_supabase_configured(settings)
    headers = {
        **get_supabase_headers(settings, access_token=access_token),
        "Prefer": "return=representation",
    }
    try:
        response = httpx.delete(
            f"{base_url}/rest/v1/{table}",
            params=filters,
            headers=headers,
            timeout=DEFAULT_TIMEOUT_SECONDS,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to delete from '{table}' in Supabase.",
        ) from exc

    data = _handle_postgrest_response(response, table)
    return data if isinstance(data, list) else []


def get_user_profile(
    user_id: str,
    access_token: str,
    settings: Settings,
) -> dict[str, Any] | None:
    """Fetch a user's profile row from public.profiles enforcing Supabase RLS."""
    if not settings.supabase_configured:
        return None

    try:
        rows = postgrest_select(
            "profiles",
            access_token,
            settings,
            params={
                "id": f"eq.{user_id}",
                "select": "id,email,full_name,role,account_type,is_demo,location,avatar_url,created_at,updated_at",
            },
        )
        return rows[0] if rows else None
    except HTTPException:
        return None


def update_user_profile(
    user_id: str,
    payload: dict[str, Any],
    access_token: str,
    settings: Settings,
) -> dict[str, Any]:
    """Update a user's profile fields (full_name, location) under RLS."""
    rows = postgrest_update(
        "profiles",
        {"id": f"eq.{user_id}"},
        payload,
        access_token,
        settings,
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile record not found.",
        )
    return rows[0]
