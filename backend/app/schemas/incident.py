"""
Pydantic schemas for Incident DTOs.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class IncidentCreate(BaseModel):
    stadium_id: int
    incident_type: str = Field(..., pattern=r"^(medical|security|fire|crowd_crush|structural|weather|other)$")
    severity: str = Field("medium", pattern=r"^(low|medium|high|critical)$")
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = Field(None, max_length=2000)
    location_zone: Optional[str] = Field(None, max_length=100)
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)


class IncidentUpdate(BaseModel):
    status: Optional[str] = Field(None, pattern=r"^(reported|acknowledged|in_progress|resolved|escalated)$")
    severity: Optional[str] = Field(None, pattern=r"^(low|medium|high|critical)$")
    assigned_to: Optional[str] = Field(None, max_length=200)
    resolution_notes: Optional[str] = Field(None, max_length=2000)


class IncidentResponse(BaseModel):
    id: int
    stadium_id: int
    reported_by: Optional[int] = None
    incident_type: str
    severity: str
    status: str
    title: str
    description: Optional[str] = None
    location_zone: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    assigned_to: Optional[str] = None
    resolution_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
