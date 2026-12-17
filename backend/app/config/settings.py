from functools import lru_cache

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "STAR ENGLISH API"
    app_env: str = "development"
    api_prefix: str = "/api"
    backend_cors_origins: str = "http://localhost:5173"

    mongodb_url: str = Field(
        default="mongodb+srv://dtc225200713_db_user:LeHoangLan@cluster0.mpxo95m.mongodb.net/star_english?retryWrites=true&w=majority",
        validation_alias=AliasChoices("MONGODB_URL", "MONGODB_URI"),
    )
    mongodb_db_name: str = "star_english"

    jwt_secret_key: str = "6QTHufkdZw8BfKq1bvDALloE25gwuWukZJJcIedWKB7"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    openai_api_key: str = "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"
    openai_model: str = "gpt-4o-mini"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
