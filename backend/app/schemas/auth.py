from pydantic import BaseModel, Field


class AuthenticatedUserResponse(BaseModel):
    """Authenticated user profile returned by GET /api/v1/auth/me."""

    id: str
    email: str
    full_name: str = ""
    role: str = "user"
    account_type: str = "standard"
    is_demo: bool = False
    auth_mode: str = "supabase"
    location: str = ""
    avatar_url: str | None = None
    created_at: str | None = None
    updated_at: str | None = None


class ProfileUpdateRequest(BaseModel):
    """Editable profile fields for PATCH /api/v1/auth/me."""

    full_name: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=160)
    avatar_url: str | None = Field(default=None, max_length=200000)


class DemoLoginRequest(BaseModel):
    """Credentials payload for POST /api/v1/auth/demo-login (development only)."""

    email: str
    password: str


class DemoLoginResponse(BaseModel):
    """Response payload for POST /api/v1/auth/demo-login."""

    access_token: str
    token_type: str = "bearer"
    auth_mode: str
    supabase_connected: bool
    user: AuthenticatedUserResponse
