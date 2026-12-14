from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context, get_current_user
from app.core.config import Settings, get_settings
from app.schemas.auth import AuthenticatedUserResponse, ProfileUpdateRequest
from app.services.supabase_service import update_user_profile

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get(
    "/me",
    response_model=AuthenticatedUserResponse,
    summary="Get authenticated user profile",
)
def read_current_user(
    current_user: AuthenticatedUserResponse = Depends(get_current_user),
) -> AuthenticatedUserResponse:
    """Verify the Supabase JWT Bearer token and return the authenticated user's profile and role."""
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
    """Update editable profile fields (full_name, location) under Supabase RLS."""
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No profile fields provided to update.",
        )

    updated = update_user_profile(auth.user.id, updates, auth.access_token, settings)
    return AuthenticatedUserResponse(
        id=str(updated.get("id") or auth.user.id),
        email=updated.get("email") or auth.user.email,
        full_name=updated.get("full_name") or "",
        role=updated.get("role") or auth.user.role,
        location=updated.get("location") or "",
        avatar_url=updated.get("avatar_url"),
        created_at=updated.get("created_at"),
        updated_at=updated.get("updated_at"),
    )
