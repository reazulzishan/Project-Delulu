from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import get_settings
from app.core.database import get_engine
from app.core.logging import configure_logging
from app.modules.ai.router import router as ai_router
from app.modules.auth.router import router as auth_router
from app.modules.billing.router import router as billing_router
from app.modules.calendar.router import router as calendar_router
from app.modules.cases.router import router as cases_router
from app.modules.clients.router import router as clients_router
from app.modules.dashboard.router import router as dashboard_router
from app.modules.documents.router import router as documents_router
from app.modules.notifications.router import router as notifications_router
from app.modules.organizations.router import router as org_router
from app.modules.tasks.router import router as tasks_router

configure_logging()
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="MuhuriOS API",
    description=(
        "The Intelligent Operating System for Legal Work (Bangladesh) — "
        "Multi-Tenant Practice Management, LDMS (11 Tables), Court Date Tracker, and BLDI AI."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Operations"])
async def health_check():
    return {"status": "ok", "service": "muhurios-api", "version": "1.0.0"}


@app.get("/health/ready", tags=["Operations"])
async def readiness_check():
    engine = get_engine()
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    return {"status": "ready", "database": "connected", "storage_backend": settings.STORAGE_BACKEND}


prefix = settings.API_V1_PREFIX
app.include_router(auth_router, prefix=prefix)
app.include_router(org_router, prefix=prefix)
app.include_router(clients_router, prefix=prefix)
app.include_router(cases_router, prefix=prefix)
app.include_router(documents_router, prefix=prefix)
app.include_router(tasks_router, prefix=prefix)
app.include_router(calendar_router, prefix=prefix)
app.include_router(dashboard_router, prefix=prefix)
app.include_router(notifications_router, prefix=prefix)
app.include_router(ai_router, prefix=prefix)
app.include_router(billing_router, prefix=prefix)
