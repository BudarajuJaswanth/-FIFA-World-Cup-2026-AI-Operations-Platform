"""
Stadium model — represents a FIFA 2026 venue.
"""

from sqlalchemy import Column, Integer, String, Float, Text, JSON
from app.database.connection import Base


class Stadium(Base):
    __tablename__ = "stadiums"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    city = Column(String(100), nullable=False)
    country = Column(String(50), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False)
    timezone = Column(String(50), nullable=False, default="UTC")
    image_url = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)

    # Structured data stored as JSON for flexibility
    zones = Column(JSON, nullable=True)       # List of zone objects {name, type, capacity, floor}
    gates = Column(JSON, nullable=True)       # List of gate objects {name, direction, accessible}
    amenities = Column(JSON, nullable=True)   # List of amenity objects {name, type, zone, floor}
    parking = Column(JSON, nullable=True)     # Parking lot objects {name, capacity, type, lat, lng}
    transit = Column(JSON, nullable=True)     # Transit options {type, name, distance_km, line}

    def __repr__(self):
        return f"<Stadium(id={self.id}, name='{self.name}', city='{self.city}')>"
