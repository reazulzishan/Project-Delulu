import os
import sys
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

# Ensure backend and repo root are importable
BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_DIR = BACKEND_DIR.parent
for p in (str(BACKEND_DIR), str(REPO_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://muhuri:muhuri_secret@localhost:5433/muhurios_test")
os.environ.setdefault("DATABASE_SYNC_URL", "postgresql+psycopg://muhuri:muhuri_secret@localhost:5433/muhurios_test")
os.environ.setdefault("STORAGE_BACKEND", "local")
os.environ.setdefault("LOCAL_STORAGE_PATH", "/tmp/muhurios_test_storage")
os.environ.setdefault("CELERY_TASK_ALWAYS_EAGER", "true")

from app.core.config import get_settings
from app.core.database import Base, get_engine, get_session_factory, reset_engine
from app.core.seed import seed_database
import app.models  # noqa: F401
from app.main import app


@pytest_asyncio.fixture(scope="function")
async def client():
    get_settings.cache_clear()
    reset_engine()
    engine = get_engine()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    factory = get_session_factory()
    async with factory() as db:
        await seed_database(db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

    await engine.dispose()
    reset_engine()
