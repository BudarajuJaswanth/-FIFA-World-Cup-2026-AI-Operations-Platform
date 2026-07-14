"""
Incident service.
Emergency logging, escalation, and status tracking.
"""

from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.incident import Incident
from app.schemas.incident import IncidentCreate, IncidentUpdate, IncidentResponse


async def create_incident(
    db: AsyncSession,
    data: IncidentCreate,
    reported_by: Optional[int] = None,
) -> IncidentResponse:
    """Log a new incident."""
    incident = Incident(
        stadium_id=data.stadium_id,
        reported_by=reported_by,
        incident_type=data.incident_type,
        severity=data.severity,
        title=data.title,
        description=data.description,
        location_zone=data.location_zone,
        latitude=data.latitude,
        longitude=data.longitude,
    )
    db.add(incident)
    await db.flush()
    await db.refresh(incident)
    return IncidentResponse.model_validate(incident)


async def get_incidents(
    db: AsyncSession,
    stadium_id: Optional[int] = None,
    status: Optional[str] = None,
) -> List[IncidentResponse]:
    """Retrieve incidents with optional filters."""
    query = select(Incident).order_by(Incident.created_at.desc())
    if stadium_id:
        query = query.where(Incident.stadium_id == stadium_id)
    if status:
        query = query.where(Incident.status == status)

    result = await db.execute(query)
    incidents = result.scalars().all()
    return [IncidentResponse.model_validate(i) for i in incidents]


async def update_incident(
    db: AsyncSession,
    incident_id: int,
    data: IncidentUpdate,
) -> Optional[IncidentResponse]:
    """Update incident status, assignment, or resolution."""
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    if not incident:
        return None

    if data.status:
        incident.status = data.status
        if data.status == "resolved":
            incident.resolved_at = datetime.now(timezone.utc)
    if data.severity:
        incident.severity = data.severity
    if data.assigned_to:
        incident.assigned_to = data.assigned_to
    if data.resolution_notes:
        incident.resolution_notes = data.resolution_notes

    await db.flush()
    await db.refresh(incident)
    return IncidentResponse.model_validate(incident)
