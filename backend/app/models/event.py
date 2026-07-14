"""
Event model — represents a match or event at a venue.
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from datetime import datetime, timezone
from app.database.connection import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    stadium_id = Column(Integer, ForeignKey("stadiums.id"), nullable=False, index=True)
    match_number = Column(Integer, nullable=True)
    stage = Column(String(50), nullable=False)  # group, round_of_32, quarter, semi, final
    group_name = Column(String(10), nullable=True)  # Group A, B, etc.
    team_home = Column(String(100), nullable=False)
    team_away = Column(String(100), nullable=False)
    kickoff = Column(DateTime(timezone=True), nullable=False)
    status = Column(String(20), nullable=False, default="scheduled")  # scheduled, live, completed, postponed
    score_home = Column(Integer, nullable=True)
    score_away = Column(Integer, nullable=True)
    attendance = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<Event(id={self.id}, {self.team_home} vs {self.team_away})>"
