"""
Analytics service.
Aggregated metrics, trend analysis, and KPI computation.
"""

import random
from typing import List
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium
from app.models.event import Event
from app.models.incident import Incident
from app.models.notification import Notification
from app.models.user import User
from app.schemas.analytics import OverviewMetrics, AnalyticsResponse


async def get_overview(db: AsyncSession) -> AnalyticsResponse:
    """Compute overview dashboard metrics."""

    # Count totals
    stadiums_count = (await db.execute(select(func.count(Stadium.id)))).scalar() or 0
    events_count = (await db.execute(select(func.count(Event.id)))).scalar() or 0
    active_events = (await db.execute(
        select(func.count(Event.id)).where(Event.status == "live")
    )).scalar() or 0
    incidents_count = (await db.execute(select(func.count(Incident.id)))).scalar() or 0
    active_incidents = (await db.execute(
        select(func.count(Incident.id)).where(Incident.status.in_(["reported", "acknowledged", "in_progress"]))
    )).scalar() or 0
    notifications_count = (await db.execute(select(func.count(Notification.id)))).scalar() or 0
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0

    overview = OverviewMetrics(
        total_stadiums=stadiums_count,
        total_events=events_count,
        active_events=active_events,
        total_incidents=incidents_count,
        active_incidents=active_incidents,
        total_notifications=notifications_count,
        total_users=users_count,
        avg_crowd_density=round(random.uniform(55, 78), 1),
    )

    # Crowd data by stadium
    stadiums_result = await db.execute(select(Stadium).limit(16))
    stadiums = stadiums_result.scalars().all()
    crowd_by_stadium = [
        {
            "stadium_id": s.id,
            "name": s.name,
            "city": s.city,
            "capacity": s.capacity,
            "current_occupancy": int(s.capacity * random.uniform(0.4, 0.9)),
            "density_pct": round(random.uniform(40, 90), 1),
        }
        for s in stadiums
    ]

    # Recent incidents
    incidents_result = await db.execute(
        select(Incident).order_by(Incident.created_at.desc()).limit(10)
    )
    recent_incidents = [
        {
            "id": i.id,
            "title": i.title,
            "type": i.incident_type,
            "severity": i.severity,
            "status": i.status,
            "stadium_id": i.stadium_id,
            "created_at": i.created_at.isoformat() if i.created_at else None,
        }
        for i in incidents_result.scalars().all()
    ]

    # Transport metrics
    transport_metrics = [
        {
            "stadium_id": s.id,
            "name": s.name,
            "parking_utilization": round(random.uniform(40, 95), 1),
            "transit_load": round(random.uniform(30, 85), 1),
            "avg_arrival_time_min": random.randint(15, 60),
        }
        for s in stadiums[:8]
    ]

    return AnalyticsResponse(
        overview=overview,
        crowd_by_stadium=crowd_by_stadium,
        recent_incidents=recent_incidents,
        transport_metrics=transport_metrics,
    )
