from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context, get_current_user
from app.core.config import Settings, get_settings
from app.schemas.auth import (
    AuthenticatedUserResponse,
    DemoLoginRequest,
    DemoLoginResponse,
    ProfileUpdateRequest,
)
from app.services.demo_seed_data import DEMO_LOCAL_USER_ID
from app.services.local_demo_service import (
    ensure_local_demo_seeded,
    issue_local_demo_token,
    local_demo_select,
    validate_demo_credentials,
)
from app.services.supabase_service import (
    get_user_profile,
    sign_in_supabase_password,
    update_user_profile,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get(
    "/me",
    response_model=AuthenticatedUserResponse,
    summary="Get authenticated user profile",
)
def read_current_user(
    current_user: AuthenticatedUserResponse = Depends(get_current_user),
) -> AuthenticatedUserResponse:
    """Verify the Bearer token and return the authenticated user's profile and role."""
    return current_user


@router.patch(
    "/me",
    response_model=AuthenticatedUserResponse,
    summary="Update authenticated user profile",
)
def patch_current_user(
    body: ProfileUpdateRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUserResponse:
    """Update editable profile fields (full_name, location, avatar_url) under RLS."""
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No profile fields provided to update.",
        )

    if "avatar_url" in updates:
        raw_avatar = str(updates["avatar_url"]).strip()
        if raw_avatar == "":
            updates["avatar_url"] = None
        elif not (
            raw_avatar.startswith("https://")
            or raw_avatar.startswith("data:image/jpeg;base64,")
            or raw_avatar.startswith("data:image/png;base64,")
            or raw_avatar.startswith("data:image/webp;base64,")
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Avatar must be a valid HTTPS image URL or base64 JPEG/PNG/WebP image.",
            )
        else:
            updates["avatar_url"] = raw_avatar

    updated = update_user_profile(auth.user.id, updates, auth.access_token, settings)
    return AuthenticatedUserResponse(
        id=str(updated.get("id") or auth.user.id),
        email=updated.get("email") or auth.user.email,
        full_name=updated.get("full_name") or "",
        role=updated.get("role") or auth.user.role,
        account_type=updated.get("account_type") or auth.user.account_type,
        is_demo=bool(updated.get("is_demo", auth.user.is_demo)),
        auth_mode=auth.user.auth_mode,
        location=updated.get("location") or "",
        avatar_url=updated.get("avatar_url"),
        created_at=updated.get("created_at"),
        updated_at=updated.get("updated_at"),
    )


@router.post(
    "/demo-login",
    response_model=DemoLoginResponse,
    summary="Development-only demo user sign-in",
)
def demo_login(
    body: DemoLoginRequest,
    settings: Settings = Depends(get_settings),
) -> DemoLoginResponse:
    """Authenticate the development-only demo account without affecting real user auth."""
    if not settings.demo_mode_allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo login is disabled outside local development.",
        )

    if not validate_demo_credentials(body.email, body.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid demo account credentials.",
        )

    if settings.supabase_configured:
        token_payload = sign_in_supabase_password(body.email.strip().lower(), body.password, settings)
        access_token = str(token_payload.get("access_token") or "")
        supa_user = token_payload.get("user") or {}
        uid = str(supa_user.get("id") or "")
        profile = get_user_profile(uid, access_token, settings) or {}
        user = AuthenticatedUserResponse(
            id=uid,
            email=profile.get("email") or supa_user.get("email") or body.email,
            full_name=profile.get("full_name") or "Alex Green",
            role=profile.get("role") or "user",
            account_type=profile.get("account_type") or "demo",
            is_demo=bool(profile.get("is_demo", True)),
            auth_mode="supabase",
            location=profile.get("location") or "",
            avatar_url=profile.get("avatar_url"),
            created_at=profile.get("created_at"),
            updated_at=profile.get("updated_at"),
        )
        return DemoLoginResponse(
            access_token=access_token,
            auth_mode="supabase",
            supabase_connected=True,
            user=user,
        )

    # Isolated local-only demo fallback when Supabase credentials are unavailable in dev
    ensure_local_demo_seeded()
    token = issue_local_demo_token(settings)
    rows = local_demo_select("profiles", DEMO_LOCAL_USER_ID)
    profile = rows[0] if rows else {}
    user = AuthenticatedUserResponse(
        id=DEMO_LOCAL_USER_ID,
        email=profile.get("email") or body.email,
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
    return DemoLoginResponse(
        access_token=token,
        auth_mode="local_demo",
        supabase_connected=False,
        user=user,
    )
