"""FastAPI application entry-point.

The `app` object is importable by Gunicorn in production:
    gunicorn main:app -k uvicorn.workers.UvicornWorker
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import create_tables
from app.routes import router


@asynccontextmanager
async def lifespan(application: FastAPI):
    """Run schema migrations / table creation on startup."""
    create_tables()
    yield


app = FastAPI(
    title="Multi-Tier Web App API",
    description="A simple CRUD API backed by MySQL",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ──────────────────────────────────────────────────────────────
app.include_router(router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
