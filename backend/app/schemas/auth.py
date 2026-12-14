from pydantic import BaseModel, Field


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


class ProfileUpdateRequest(BaseModel):
    """Editable profile fields for PATCH /api/v1/auth/me."""

    full_name: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=160)
