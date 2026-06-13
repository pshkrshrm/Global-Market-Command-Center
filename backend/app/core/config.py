from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    project_name: str = "Global Market Command Center"
    environment: str = "local"
    api_v1_prefix: str = "/api"
    database_url: str = "postgresql+psycopg://gmcc:gmcc_password@localhost:5432/gmcc"
    redis_url: str = "redis://localhost:6379/0"
    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ORIGINS",
    )
    alpha_vantage_api_key: str | None = None
    finnhub_api_key: str | None = None
    market_data_provider: str = "yahoo"
    cache_ttl_seconds: int = 60

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

