from datetime import datetime, timezone
from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.health import HealthResponse
from app.services.supabase_service import check_supabase_health

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Backend health check")
def health_check() -> HealthResponse:
    """Return the current operational status of the AgriVision AI backend."""
    settings = get_settings()
    return HealthResponse(
        status="healthy",
        service=settings.APP_NAME,
        version=settings.APP_VERSION,
        environment=settings.APP_ENV,
        timestamp=datetime.now(timezone.utc).isoformat(),
        supabase=check_supabase_health(settings),
        demo_mode_enabled=settings.demo_mode_allowed,
        ai_configured=settings.gemini_configured,
        ai_model=settings.GEMINI_MODEL if settings.gemini_configured else "",
    )
