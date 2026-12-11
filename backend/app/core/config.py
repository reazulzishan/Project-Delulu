from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_ENV: str = "development"
    APP_NAME: str = "MuhuriOS"
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str = "muhurios-dev-secret-key-change-in-production-64bytes-minimum"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://muhuri:muhuri_secret@localhost:5432/muhurios"
    DATABASE_SYNC_URL: str = "postgresql+psycopg://muhuri:muhuri_secret@localhost:5432/muhurios"

    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/1"
    CELERY_TASK_ALWAYS_EAGER: bool = True

    # Storage
    STORAGE_BACKEND: str = "local"  # "s3" for MinIO/AWS/R2, "local" for local dev/test
    S3_ENDPOINT_URL: str = "http://localhost:9000"
    S3_PUBLIC_ENDPOINT_URL: str = "http://localhost:9000"
    S3_ACCESS_KEY: str = "minioadmin"
    S3_SECRET_KEY: str = "minioadmin123"
    S3_BUCKET_NAME: str = "muhurios-documents"
    S3_REGION: str = "us-east-1"
    LOCAL_STORAGE_PATH: str = "./local_storage"
    PRESIGNED_URL_EXPIRE_SECONDS: int = 300
    MAX_UPLOAD_SIZE_MB: int = 25

    # AI / BLDI
    AI_PROVIDER: str = "local_heuristic"
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    OCR_ENGINE: str = "hybrid"

    # Billing
    PAYMENT_PROVIDER: str = "sslcommerz_sandbox"

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def max_upload_size_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
