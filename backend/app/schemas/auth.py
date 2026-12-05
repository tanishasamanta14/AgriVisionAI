from pydantic import BaseModel


class AuthenticatedUserResponse(BaseModel):
    """Authenticated user profile returned by GET /api/v1/auth/me."""

    id: str
    email: str
    full_name: str = ""
    role: str = "user"
    location: str = ""
    avatar_url: str | None = None
    created_at: str | None = None
    updated_at: str | None = None
