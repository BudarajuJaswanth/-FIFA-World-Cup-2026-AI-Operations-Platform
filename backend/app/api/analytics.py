"""
Analytics API routes.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.services.analytics_service import get_overview
from app.schemas.analytics import AnalyticsResponse

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/overview", response_model=AnalyticsResponse)
async def analytics_overview(db: AsyncSession = Depends(get_db)):
    """Get the full analytics overview dashboard data."""
    return await get_overview(db)
