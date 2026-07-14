"""
Event service.
Manages match schedules and event data.
"""

from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.event import Event
from app.schemas.event import EventResponse, EventListResponse


async def get_all_events(db: AsyncSession, stadium_id: Optional[int] = None) -> List[EventListResponse]:
    """Retrieve all events, optionally filtered by stadium."""
    query = select(Event).order_by(Event.kickoff)
    if stadium_id:
        query = query.where(Event.stadium_id == stadium_id)
    result = await db.execute(query)
    events = result.scalars().all()
    return [EventListResponse.model_validate(e) for e in events]


async def get_event_by_id(db: AsyncSession, event_id: int) -> Optional[EventResponse]:
    """Retrieve a single event by ID."""
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if event:
        return EventResponse.model_validate(event)
    return None


async def get_live_events(db: AsyncSession) -> List[EventListResponse]:
    """Retrieve all currently live events."""
    result = await db.execute(
        select(Event).where(Event.status == "live").order_by(Event.kickoff)
    )
    events = result.scalars().all()
    return [EventListResponse.model_validate(e) for e in events]
