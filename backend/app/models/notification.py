"""
Notification model — role-targeted alerts and updates.
"""

from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text
from datetime import datetime, timezone
from app.database.connection import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), nullable=False)  # alert, info, warning, emergency, update
    priority = Column(String(20), nullable=False, default="normal")  # low, normal, high, critical
    target_role = Column(String(50), nullable=True)  # null = all roles
    stadium_id = Column(Integer, nullable=True)
    is_read = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    expires_at = Column(DateTime(timezone=True), nullable=True)

    def __repr__(self):
        return f"<Notification(id={self.id}, type='{self.notification_type}', priority='{self.priority}')>"
