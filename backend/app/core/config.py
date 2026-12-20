from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Application settings loaded from environment variables and backend/.env."""

    APP_NAME: str = "AgriVision AI API"
    APP_VERSION: str = "0.1.0"
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    BACKEND_HOST: str = "127.0.0.1"
    BACKEND_PORT: int = 8001
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Demo mode (strictly disabled in production by default)
    ENABLE_DEMO_MODE: bool = False
    DEMO_JWT_SECRET: str = "agrivision-dev-only-demo-secret-change-in-local-env"

    # Future phase integrations (left blank until configured)
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    WEATHER_API_KEY: str = ""
    WEATHER_API_BASE_URL: str = "https://api.openweathermap.org/data/2.5"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        """Return parsed list of allowed CORS origins."""
        return [
            origin.strip()
            for origin in self.ALLOWED_ORIGINS.split(",")
            if origin.strip()
        ]

    @property
    def supabase_configured(self) -> bool:
        """Return True when Supabase URL and public/anon API key are configured."""
        return bool(self.SUPABASE_URL.strip() and self.SUPABASE_ANON_KEY.strip())

    @property
    def weather_configured(self) -> bool:
        """Return True when Weather API credentials are configured."""
        return bool(self.WEATHER_API_KEY.strip() and self.WEATHER_API_BASE_URL.strip())

    @property
    def gemini_configured(self) -> bool:
        """Return True when a Gemini API key is configured on the backend."""
        return bool(self.GEMINI_API_KEY.strip())

    @property
    def demo_mode_allowed(self) -> bool:
        """Demo login/seeding is permitted ONLY in local development when explicitly enabled."""
        return self.APP_ENV.strip().lower() == "development" and self.ENABLE_DEMO_MODE


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
