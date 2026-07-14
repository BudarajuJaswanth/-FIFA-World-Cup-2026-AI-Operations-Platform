"""
Stadium API routes.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.schemas.stadium import StadiumResponse, StadiumListResponse
from app.services.stadium_service import get_all_stadiums, get_stadium_by_id, get_stadium_zones

router = APIRouter(prefix="/api/stadiums", tags=["Stadiums"])


@router.get("", response_model=List[StadiumListResponse])
async def list_stadiums(db: AsyncSession = Depends(get_db)):
    """List all FIFA 2026 stadiums."""
    return await get_all_stadiums(db)


@router.get("/{stadium_id}", response_model=StadiumResponse)
async def get_stadium(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get full details for a specific stadium."""
    stadium = await get_stadium_by_id(db, stadium_id)
    if not stadium:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return stadium


@router.get("/{stadium_id}/zones")
async def get_zones(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get zone, gate, and amenity data for a stadium."""
    zones = await get_stadium_zones(db, stadium_id)
    if not zones:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return zones
