"""
Incident model — emergency and safety event tracking.
"""

from sqlalchemy import Column, Integer, String, DateTime, Float, Text
from datetime import datetime, timezone
from app.database.connection import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    stadium_id = Column(Integer, nullable=False, index=True)
    reported_by = Column(Integer, nullable=True)  # user_id
    incident_type = Column(String(50), nullable=False)  # medical, security, fire, crowd_crush, structural, weather, other
    severity = Column(String(20), nullable=False, default="medium")  # low, medium, high, critical
    status = Column(String(20), nullable=False, default="reported")  # reported, acknowledged, in_progress, resolved, escalated
    title = Column(String(300), nullable=False)
    description = Column(Text, nullable=True)
    location_zone = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    assigned_to = Column(String(200), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    def __repr__(self):
        return f"<Incident(id={self.id}, type='{self.incident_type}', severity='{self.severity}')>"
