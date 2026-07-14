"""
Notification API routes.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.schemas.notification import NotificationCreate, NotificationResponse
from app.services.notification_service import get_notifications, create_notification, mark_as_read
from app.middleware.auth_middleware import get_current_user_optional

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    role: Optional[str] = Query(None),
    stadium_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Get active notifications, optionally filtered by role and stadium."""
    return await get_notifications(db, role, stadium_id)


@router.post("", response_model=NotificationResponse, status_code=201)
async def add_notification(
    data: NotificationCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new notification."""
    return await create_notification(db, data)


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
async def read_notification(
    notification_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Mark a notification as read."""
    result = await mark_as_read(db, notification_id)
    if not result:
        raise HTTPException(status_code=404, detail="Notification not found")
    return result
