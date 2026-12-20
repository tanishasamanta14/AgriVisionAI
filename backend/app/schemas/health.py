from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Response payload for backend health check."""

    status: str
    service: str
    version: str
    environment: str
    timestamp: str
    supabase: str = "not_configured"
    demo_mode_enabled: bool = False
    ai_configured: bool = False
    ai_model: str = ""
