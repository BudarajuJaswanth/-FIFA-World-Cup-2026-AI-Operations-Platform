"""
Incident API routes.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.schemas.incident import IncidentCreate, IncidentUpdate, IncidentResponse
from app.services.incident_service import create_incident, get_incidents, update_incident
from app.middleware.auth_middleware import get_current_user_optional

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


@router.post("", response_model=IncidentResponse, status_code=201)
async def report_incident(
    data: IncidentCreate,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    """Report a new incident."""
    user_id = user.id if user else None
    return await create_incident(db, data, user_id)


@router.get("", response_model=List[IncidentResponse])
async def list_incidents(
    stadium_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List incidents with optional filters."""
    return await get_incidents(db, stadium_id, status)


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def modify_incident(
    incident_id: int,
    data: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update an incident's status, assignment, or resolution."""
    result = await update_incident(db, incident_id, data)
    if not result:
        raise HTTPException(status_code=404, detail="Incident not found")
    return result
