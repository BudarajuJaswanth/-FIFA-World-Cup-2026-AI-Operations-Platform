"""
FIFA World Cup 2026 AI Operations Platform — Main Application.
FastAPI entry point with all route mounting, middleware, and lifecycle management.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config.settings import get_settings
from app.database.connection import init_engine, dispose_engine, async_session_factory
from app.database.init_db import seed_database
from app.middleware.rate_limiter import RateLimitMiddleware
from app.middleware.logging_middleware import LoggingMiddleware

# Import all routers
from app.api.auth import router as auth_router
from app.api.chat import router as chat_router
from app.api.stadiums import router as stadiums_router
from app.api.events import router as events_router
from app.api.crowd import router as crowd_router
from app.api.transportation import router as transportation_router
from app.api.notifications import router as notifications_router
from app.api.incidents import router as incidents_router
from app.api.analytics import router as analytics_router

settings = get_settings()

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("fifa2026")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle: startup and shutdown."""
    # Startup
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    await init_engine()

    # Seed database
    async with async_session_factory() as session:
        await seed_database(session)

    logger.info("Application started successfully")
    yield

    # Shutdown
    logger.info("Shutting down...")
    await dispose_engine()


# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered stadium operations platform for the FIFA World Cup 2026. "
                "Provides intelligent navigation, crowd management, transportation planning, "
                "accessibility assistance, sustainability tracking, emergency support, "
                "multilingual communication, and volunteer coordination.",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────
origins = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Custom Middleware ────────────────────────────────────────────────────
app.add_middleware(RateLimitMiddleware)
app.add_middleware(LoggingMiddleware)

# ── Routes ───────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(stadiums_router)
app.include_router(events_router)
app.include_router(crowd_router)
app.include_router(transportation_router)
app.include_router(notifications_router)
app.include_router(incidents_router)
app.include_router(analytics_router)


# ── Health Check ─────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "version": settings.APP_VERSION,
        "ai_provider": settings.AI_PROVIDER,
    }


# ── Global Exception Handler ────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all exception handler to prevent stack trace leakage."""
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal error occurred. Please try again later."},
    )
