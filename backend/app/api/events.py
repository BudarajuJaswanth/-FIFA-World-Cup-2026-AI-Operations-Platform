"""
Event API routes.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.schemas.event import EventResponse, EventListResponse
from app.services.event_service import get_all_events, get_event_by_id, get_live_events

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("", response_model=List[EventListResponse])
async def list_events(
    stadium_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List all events, optionally filtered by stadium."""
    return await get_all_events(db, stadium_id)


@router.get("/live", response_model=List[EventListResponse])
async def live_events(db: AsyncSession = Depends(get_db)):
    """Get currently live events."""
    return await get_live_events(db)


@router.get("/{event_id}", response_model=EventResponse)
async def get_event(event_id: int, db: AsyncSession = Depends(get_db)):
    """Get details for a specific event."""
    event = await get_event_by_id(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event
