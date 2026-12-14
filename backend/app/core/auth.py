from collections.abc import Callable
from dataclasses import dataclass

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import Settings, get_settings
from app.schemas.auth import AuthenticatedUserResponse
from app.services.local_demo_service import local_demo_select, verify_local_demo_token
from app.services.supabase_service import get_user_profile, verify_access_token

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass
class AuthContext:
    """Verified user profile paired with the caller's access token."""

    user: AuthenticatedUserResponse
    access_token: str


def get_auth_context(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthContext:
    """Verify either a dev-only local demo token (when Supabase is unconfigured) or a Supabase JWT."""
    if credentials is None or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = credentials.credentials

    demo_claims = verify_local_demo_token(access_token, settings)
    if demo_claims is not None:
        demo_uid = str(demo_claims["sub"])
        rows = local_demo_select("profiles", demo_uid)
        profile = rows[0] if rows else {}
        user = AuthenticatedUserResponse(
            id=demo_uid,
            email=profile.get("email") or str(demo_claims.get("email") or ""),
            full_name=profile.get("full_name") or "Alex Green",
            role=profile.get("role") or "user",
            account_type="demo",
            is_demo=True,
            auth_mode="local_demo",
            location=profile.get("location") or "",
            avatar_url=profile.get("avatar_url"),
            created_at=profile.get("created_at"),
            updated_at=profile.get("updated_at"),
        )
        return AuthContext(user=user, access_token=access_token)

    auth_user = verify_access_token(access_token, settings)
    user_id = str(auth_user.get("id", ""))
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated Supabase user payload is missing an id.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    profile = get_user_profile(user_id, access_token, settings) or {}
    user_meta = auth_user.get("user_metadata") or {}
    app_meta = auth_user.get("app_metadata") or {}
    is_demo = bool(profile.get("is_demo")) or app_meta.get("account_type") == "demo"
    account_type = profile.get("account_type") or ("demo" if is_demo else "standard")

    user = AuthenticatedUserResponse(
        id=user_id,
        email=profile.get("email") or auth_user.get("email") or "",
        full_name=profile.get("full_name") or user_meta.get("full_name") or "",
        role=profile.get("role") or "user",
        account_type=account_type,
        is_demo=is_demo,
        auth_mode="supabase",
        location=profile.get("location") or "",
        avatar_url=profile.get("avatar_url") or user_meta.get("avatar_url"),
        created_at=profile.get("created_at") or auth_user.get("created_at"),
        updated_at=profile.get("updated_at") or auth_user.get("updated_at"),
    )
    return AuthContext(user=user, access_token=access_token)


def get_current_user(
    auth: AuthContext = Depends(get_auth_context),
) -> AuthenticatedUserResponse:
    """Return the verified user profile from AuthContext."""
    return auth.user


def require_role(*allowed_roles: str) -> Callable[[AuthenticatedUserResponse], AuthenticatedUserResponse]:
    """Dependency factory enforcing role-based access control (e.g. 'user', 'admin')."""

    def _check_role(
        current_user: AuthenticatedUserResponse = Depends(get_current_user),
    ) -> AuthenticatedUserResponse:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this resource.",
            )
        return current_user

    return _check_role
