"""
Transportation service.
Route planning, parking availability, and transit information.
"""

import random
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium


async def get_transport_routes(db: AsyncSession, stadium_id: int) -> Optional[dict]:
    """Get transportation options for a stadium."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if not stadium:
        return None

    transit = stadium.transit or []
    return {
        "stadium_id": stadium.id,
        "stadium_name": stadium.name,
        "city": stadium.city,
        "transit_options": transit,
        "rideshare": {
            "pickup_zones": ["North Plaza", "South Gate Drop-off", "East Rideshare Lane"],
            "estimated_surge": f"{random.uniform(1.0, 2.5):.1f}x",
            "estimated_wait": f"{random.randint(5, 25)} minutes",
        },
        "shuttle": {
            "routes": [
                {"name": "City Center Express", "frequency_min": 10, "travel_time_min": 25},
                {"name": "Airport Connector", "frequency_min": 30, "travel_time_min": 45},
                {"name": "Hotel District Loop", "frequency_min": 15, "travel_time_min": 20},
            ],
            "status": "running",
        },
    }


async def get_parking_status(db: AsyncSession, stadium_id: int) -> Optional[dict]:
    """Get parking availability for a stadium."""
    result = await db.execute(select(Stadium).where(Stadium.id == stadium_id))
    stadium = result.scalar_one_or_none()
    if not stadium:
        return None

    parking_lots = stadium.parking or [
        {"name": "Lot A", "capacity": 800, "type": "premium"},
        {"name": "Lot B", "capacity": 2000, "type": "general"},
        {"name": "Lot C", "capacity": 1500, "type": "general"},
        {"name": "Lot D", "capacity": 100, "type": "accessible"},
        {"name": "Lot E", "capacity": 50, "type": "bus"},
    ]

    lots_status = []
    for lot in parking_lots:
        cap = lot.get("capacity", 500)
        used = random.randint(int(cap * 0.3), int(cap * 0.95))
        available = cap - used
        lots_status.append({
            "name": lot["name"],
            "type": lot.get("type", "general"),
            "capacity": cap,
            "used": used,
            "available": available,
            "utilization_pct": round((used / cap) * 100, 1),
            "status": "full" if available < 10 else "filling" if (used / cap) > 0.8 else "available",
        })

    return {
        "stadium_id": stadium.id,
        "stadium_name": stadium.name,
        "lots": lots_status,
        "total_capacity": sum(lot["capacity"] for lot in lots_status),
        "total_available": sum(lot["available"] for lot in lots_status),
    }
