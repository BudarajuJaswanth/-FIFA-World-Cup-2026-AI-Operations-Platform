"""
Transportation API routes.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.services.transportation_service import get_transport_routes, get_parking_status

router = APIRouter(prefix="/api/transportation", tags=["Transportation"])


@router.get("/routes/{stadium_id}")
async def transport_routes(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get transportation options for a stadium."""
    data = await get_transport_routes(db, stadium_id)
    if not data:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return data


@router.get("/parking/{stadium_id}")
async def parking_status(stadium_id: int, db: AsyncSession = Depends(get_db)):
    """Get parking availability for a stadium."""
    data = await get_parking_status(db, stadium_id)
    if not data:
        raise HTTPException(status_code=404, detail="Stadium not found")
    return data
