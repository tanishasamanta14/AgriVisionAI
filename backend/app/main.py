from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.ai import router as ai_router
from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.diseases import router as diseases_router
from app.api.health import router as health_router
from app.api.notifications import router as notifications_router
from app.api.plants import router as plants_router
from app.api.recommendations import router as recommendations_router
from app.api.scans import router as scans_router
from app.api.weather import router as weather_router
from app.core.config import get_settings


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = get_settings()

    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Backend API for AgriVision AI – Smart Plant Health Monitoring & Disease Detection System",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(health_router, prefix=settings.API_V1_PREFIX)
    application.include_router(auth_router, prefix=settings.API_V1_PREFIX)
    application.include_router(ai_router, prefix=settings.API_V1_PREFIX)
    application.include_router(dashboard_router, prefix=settings.API_V1_PREFIX)
    application.include_router(plants_router, prefix=settings.API_V1_PREFIX)
    application.include_router(scans_router, prefix=settings.API_V1_PREFIX)
    application.include_router(diseases_router, prefix=settings.API_V1_PREFIX)
    application.include_router(recommendations_router, prefix=settings.API_V1_PREFIX)
    application.include_router(notifications_router, prefix=settings.API_V1_PREFIX)
    application.include_router(weather_router, prefix=settings.API_V1_PREFIX)

    @application.get("/", tags=["Root"])
    def read_root() -> dict[str, str]:
        """Return basic API metadata and health endpoint path."""
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "health_endpoint": f"{settings.API_V1_PREFIX}/health",
        }

    return application


app = create_app()
