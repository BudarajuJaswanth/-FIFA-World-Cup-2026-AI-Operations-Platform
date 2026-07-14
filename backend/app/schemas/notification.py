"""
Pydantic schemas for Notification DTOs.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class NotificationCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=2000)
    notification_type: str = Field("info", pattern=r"^(alert|info|warning|emergency|update)$")
    priority: str = Field("normal", pattern=r"^(low|normal|high|critical)$")
    target_role: Optional[str] = Field(None, pattern=r"^(fan|organizer|volunteer|security|staff|admin)$")
    stadium_id: Optional[int] = None


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    priority: str
    target_role: Optional[str] = None
    stadium_id: Optional[int] = None
    is_read: bool
    is_active: bool
    created_at: datetime
    expires_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
