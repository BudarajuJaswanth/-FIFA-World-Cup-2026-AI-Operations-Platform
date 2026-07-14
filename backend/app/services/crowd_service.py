"""
Crowd management service.
Simulates crowd density data and provides flow analysis.
"""

import random
import math
from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium
from app.schemas.analytics import CrowdDataPoint, CrowdAnalytics


def _simulate_density(capacity: int, base_pct: float = 0.65) -> tuple:
    """Simulate a crowd count with some randomness around a base percentage."""
    variation = random.uniform(-0.15, 0.15)
    pct = max(0.1, min(0.98, base_pct + variation))
    current = int(capacity * pct)
    return current, round(pct * 100, 1)


def _get_trend() -> str:
    """Random crowd trend."""
    return random.choice(["increasing", "decreasing", "stable", "stable", "increasing"])


def _get_alert_level(density: float) -> str:
    """Determine alert level from density percentage."""
    if density >= 90:
        return "critical"
    elif density >= 75:
        return "warning"
    return "normal"


async def get_crowd_data(db: AsyncSession, stadium_id: int) -> Optional[CrowdAnalytics]:
    """Get simulated crowd analytics for a stadium."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if not stadium:
        return None

    zones_data = stadium.zones or [
        {"name": "North Stand", "type": "seating", "capacity": stadium.capacity // 4},
        {"name": "South Stand", "type": "seating", "capacity": stadium.capacity // 4},
        {"name": "East Wing", "type": "seating", "capacity": stadium.capacity // 4},
        {"name": "West Wing", "type": "seating", "capacity": stadium.capacity // 4},
    ]

    zone_analytics = []
    total_current = 0
    total_capacity = 0

    for zone in zones_data:
        cap = zone.get("capacity", stadium.capacity // len(zones_data))
        current, density = _simulate_density(cap)
        total_current += current
        total_capacity += cap

        zone_analytics.append(CrowdDataPoint(
            zone=zone["name"],
            current=current,
            capacity=cap,
            density_percent=density,
            trend=_get_trend(),
            alert_level=_get_alert_level(density),
        ))

    overall_density = round((total_current / total_capacity) * 100, 1) if total_capacity > 0 else 0

    return CrowdAnalytics(
        stadium_id=stadium.id,
        stadium_name=stadium.name,
        total_current=total_current,
        total_capacity=total_capacity,
        overall_density=overall_density,
        zones=zone_analytics,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


async def get_crowd_heatmap(db: AsyncSession, stadium_id: int) -> Optional[dict]:
    """Generate heatmap data for crowd visualization."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if not stadium:
        return None

    # Generate grid-based heatmap data
    grid_size = 20
    heatmap = []
    for i in range(grid_size):
        for j in range(grid_size):
            # Create organic-looking density clusters
            cx, cy = grid_size / 2, grid_size / 2
            dist = math.sqrt((i - cx) ** 2 + (j - cy) ** 2)
            base = max(0, 1 - (dist / (grid_size / 2)))
            intensity = min(1.0, base * random.uniform(0.5, 1.5))
            heatmap.append({
                "x": i,
                "y": j,
                "intensity": round(intensity, 2),
            })

    return {
        "stadium_id": stadium.id,
        "stadium_name": stadium.name,
        "grid_size": grid_size,
        "data": heatmap,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
