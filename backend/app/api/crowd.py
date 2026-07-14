"""
Crowd management API routes.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.services.crowd_service import get_crowd_data, get_crowd_heatmap

router = APIRouter(prefix="/api/crowd", tags=["Crowd Management"])


@router.get("/{stadium_id}")
async def crowd_status(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get current crowd analytics for a stadium."""
    data = await get_crowd_data(db, stadium_id)
    if not data:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return data


@router.get("/{stadium_id}/heatmap")
async def crowd_heatmap(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get crowd density heatmap data for a stadium."""
    data = await get_crowd_heatmap(db, stadium_id)
    if not data:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return data
