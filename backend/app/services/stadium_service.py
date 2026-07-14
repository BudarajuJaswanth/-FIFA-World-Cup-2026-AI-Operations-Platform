"""
Stadium service.
Provides stadium data, zone maps, and capacity information.
"""

from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium
from app.schemas.stadium import StadiumResponse, StadiumListResponse


async def get_all_stadiums(db: AsyncSession) -> List[StadiumListResponse]:
    """Retrieve all stadiums (summary view)."""
    result = await db.execute(select(Stadium).order_by(Stadium.name))
    stadiums = result.scalars().all()
    return [StadiumListResponse.model_validate(s) for s in stadiums]


async def get_stadium_by_id(db: AsyncSession, stadium_id: int) -> Optional[StadiumResponse]:
    """Retrieve a single stadium with full details."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if stadium:
        return StadiumResponse.model_validate(stadium)
    return None


async def get_stadium_zones(db: AsyncSession, stadium_id: int) -> Optional[dict]:
    """Get zone data for a specific stadium."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if not stadium:
        return None
    return {
        "stadium_id": stadium.id,
        "stadium_name": stadium.name,
        "zones": stadium.zones or [],
        "gates": stadium.gates or [],
        "amenities": stadium.amenities or [],
        "parking": stadium.parking or [],
        "transit": stadium.transit or [],
    }
