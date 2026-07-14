"""
Pydantic schemas for Analytics DTOs.
"""

from pydantic import BaseModel
from typing import List, Optional, Any


class CrowdDataPoint(BaseModel):
    zone: str
    current: int
    capacity: int
    density_percent: float
    trend: str  # increasing, decreasing, stable
    alert_level: str  # normal, warning, critical


class CrowdAnalytics(BaseModel):
    stadium_id: int
    stadium_name: str
    total_current: int
    total_capacity: int
    overall_density: float
    zones: List[CrowdDataPoint]
    timestamp: str


class TransportAnalytics(BaseModel):
    stadium_id: int
    parking_utilization: float
    transit_load: float
    estimated_departure_time: str
    recommendations: List[str]


class OverviewMetrics(BaseModel):
    total_stadiums: int
    total_events: int
    active_events: int
    total_incidents: int
    active_incidents: int
    total_notifications: int
    total_users: int
    avg_crowd_density: float


class AnalyticsResponse(BaseModel):
    overview: OverviewMetrics
    crowd_by_stadium: List[Any]
    recent_incidents: List[Any]
    transport_metrics: List[Any]
