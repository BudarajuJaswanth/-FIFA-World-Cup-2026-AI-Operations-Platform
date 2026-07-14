"""
Pydantic schemas for Stadium data transfer objects.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Any


class ZoneSchema(BaseModel):
    name: str
    zone_type: str  # seating, vip, concourse, service, media
    capacity: int
    floor: int = 0


class GateSchema(BaseModel):
    name: str
    direction: str  # north, south, east, west
    accessible: bool = True


class AmenitySchema(BaseModel):
    name: str
    amenity_type: str  # restroom, food, first_aid, atm, merchandise, info
    zone: str
    floor: int = 0


class ParkingSchema(BaseModel):
    name: str
    capacity: int
    parking_type: str  # general, vip, accessible, bus
    latitude: float
    longitude: float


class TransitSchema(BaseModel):
    transit_type: str  # metro, bus, rail, shuttle
    name: str
    distance_km: float
    line: Optional[str] = None


class StadiumBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    city: str = Field(..., min_length=1, max_length=100)
    country: str = Field(..., min_length=1, max_length=50)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    capacity: int = Field(..., gt=0)
    timezone: str = "UTC"
    image_url: Optional[str] = None
    description: Optional[str] = None


class StadiumResponse(StadiumBase):
    id: int
    zones: Optional[List[Any]] = None
    gates: Optional[List[Any]] = None
    amenities: Optional[List[Any]] = None
    parking: Optional[List[Any]] = None
    transit: Optional[List[Any]] = None

    model_config = ConfigDict(from_attributes=True)


class StadiumListResponse(BaseModel):
    id: int
    name: str
    city: str
    country: str
    latitude: float
    longitude: float
    capacity: int
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
