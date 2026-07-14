"""
Pydantic schemas for Event data transfer objects.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class EventBase(BaseModel):
    stadium_id: int
    match_number: Optional[int] = None
    stage: str = Field(..., min_length=1)
    group_name: Optional[str] = None
    team_home: str = Field(..., min_length=1, max_length=100)
    team_away: str = Field(..., min_length=1, max_length=100)
    kickoff: datetime
    description: Optional[str] = None


class EventCreate(EventBase):
    pass


class EventResponse(EventBase):
    id: int
    status: str
    score_home: Optional[int] = None
    score_away: Optional[int] = None
    attendance: Optional[int] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EventListResponse(BaseModel):
    id: int
    stadium_id: int
    stage: str
    group_name: Optional[str] = None
    team_home: str
    team_away: str
    kickoff: datetime
    status: str
    score_home: Optional[int] = None
    score_away: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)
