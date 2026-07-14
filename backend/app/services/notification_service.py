"""
Notification service.
Manages notification CRUD and role-based targeting.
"""

from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.notification import Notification
from app.schemas.notification import NotificationCreate, NotificationResponse


async def get_notifications(
    db: AsyncSession,
    role: Optional[str] = None,
    stadium_id: Optional[int] = None,
    limit: int = 50,
) -> List[NotificationResponse]:
    """Retrieve notifications, optionally filtered by role and stadium."""
    query = select(Notification).where(Notification.is_active == True)
    if role:
        query = query.where(
            (Notification.target_role == role) | (Notification.target_role.is_(None))
        )
    if stadium_id:
        query = query.where(
            (Notification.stadium_id == stadium_id) | (Notification.stadium_id.is_(None))
        )
    query = query.order_by(Notification.created_at.desc()).limit(limit)

    result = await db.execute(query)
    notifications = result.scalars().all()
    return [NotificationResponse.model_validate(n) for n in notifications]


async def create_notification(db: AsyncSession, data: NotificationCreate) -> NotificationResponse:
    """Create a new notification."""
    notification = Notification(
        title=data.title,
        message=data.message,
        notification_type=data.notification_type,
        priority=data.priority,
        target_role=data.target_role,
        stadium_id=data.stadium_id,
    )
    db.add(notification)
    await db.flush()
    await db.refresh(notification)
    return NotificationResponse.model_validate(notification)


async def mark_as_read(db: AsyncSession, notification_id: int) -> Optional[NotificationResponse]:
    """Mark a notification as read."""
    result = await db.execute(select(Notification).where(Notification.id == notification_id))
    notification = result.scalar_one_or_none()
    if not notification:
        return None
    notification.is_read = True
    await db.flush()
    await db.refresh(notification)
    return NotificationResponse.model_validate(notification)
