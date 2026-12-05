from fastapi import APIRouter, Depends

from app.core.auth import get_current_user
from app.schemas.auth import AuthenticatedUserResponse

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
