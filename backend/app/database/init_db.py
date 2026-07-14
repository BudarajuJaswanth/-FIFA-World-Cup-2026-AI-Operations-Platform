"""
Database initialization and seed data.
Seeds all 16 FIFA World Cup 2026 venues with realistic data.
"""

import logging
from datetime import datetime, timezone, timedelta
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium
from app.models.event import Event
from app.models.notification import Notification
from app.models.incident import Incident

logger = logging.getLogger(__name__)


# All 16 FIFA 2026 venues with real coordinates and data
STADIUMS = [
    {
        "name": "MetLife Stadium",
        "city": "New York / New Jersey",
        "country": "United States",
        "latitude": 40.8128,
        "longitude": -74.0742,
        "capacity": 82500,
        "timezone": "America/New_York",
        "description": "Home of the NFL's Giants and Jets, MetLife Stadium will host the FIFA World Cup 2026 Final.",
        "zones": [
            {"name": "Lower Bowl North", "type": "seating", "capacity": 15000, "floor": 1},
            {"name": "Lower Bowl South", "type": "seating", "capacity": 15000, "floor": 1},
            {"name": "Upper Deck East", "type": "seating", "capacity": 20000, "floor": 2},
            {"name": "Upper Deck West", "type": "seating", "capacity": 20000, "floor": 2},
            {"name": "Club Level", "type": "vip", "capacity": 10000, "floor": 2},
            {"name": "Suite Level", "type": "vip", "capacity": 2500, "floor": 3},
        ],
        "gates": [
            {"name": "Gate A", "direction": "east", "accessible": True},
            {"name": "Gate B", "direction": "west", "accessible": True},
            {"name": "Gate C", "direction": "north", "accessible": True},
            {"name": "Gate D", "direction": "south", "accessible": True},
        ],
        "amenities": [
            {"name": "Main Food Court", "type": "food", "zone": "Lower Bowl North", "floor": 1},
            {"name": "First Aid Station A", "type": "first_aid", "zone": "Gate A", "floor": 1},
            {"name": "ATM Lobby", "type": "atm", "zone": "Main Concourse", "floor": 1},
            {"name": "Fan Merchandise Store", "type": "merchandise", "zone": "Gate C", "floor": 1},
            {"name": "Family Restrooms", "type": "restroom", "zone": "Club Level", "floor": 2},
        ],
        "parking": [
            {"name": "Lot A", "capacity": 2000, "type": "premium", "latitude": 40.814, "longitude": -74.076},
            {"name": "Lot B", "capacity": 5000, "type": "general", "latitude": 40.811, "longitude": -74.078},
            {"name": "Lot K", "capacity": 3000, "type": "general", "latitude": 40.815, "longitude": -74.072},
        ],
        "transit": [
            {"type": "rail", "name": "NJ Transit Meadowlands Line", "distance_km": 0.5, "line": "Meadowlands"},
            {"type": "bus", "name": "NJ Transit Bus 160", "distance_km": 1.0, "line": "160"},
            {"type": "shuttle", "name": "NYC Express Shuttle", "distance_km": 0.2},
        ],
    },
    {
        "name": "SoFi Stadium",
        "city": "Los Angeles",
        "country": "United States",
        "latitude": 33.9535,
        "longitude": -118.3392,
        "capacity": 70240,
        "timezone": "America/Los_Angeles",
        "description": "A state-of-the-art indoor-outdoor stadium, home to the NFL's Rams and Chargers.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 25000, "floor": 1},
            {"name": "Mid Level", "type": "seating", "capacity": 20000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 18000, "floor": 3},
            {"name": "VIP Suites", "type": "vip", "capacity": 7240, "floor": 2},
        ],
        "gates": [
            {"name": "Gate 1", "direction": "north", "accessible": True},
            {"name": "Gate 2", "direction": "east", "accessible": True},
            {"name": "Gate 3", "direction": "south", "accessible": True},
            {"name": "Gate 4", "direction": "west", "accessible": True},
        ],
        "amenities": [
            {"name": "LA Food Hall", "type": "food", "zone": "Lower Bowl", "floor": 1},
            {"name": "Medical Center", "type": "first_aid", "zone": "Gate 1", "floor": 1},
            {"name": "World Cup Store", "type": "merchandise", "zone": "Gate 2", "floor": 1},
        ],
        "parking": [
            {"name": "Yellow Lot", "capacity": 3000, "type": "general", "latitude": 33.955, "longitude": -118.341},
            {"name": "Pink Lot", "capacity": 2000, "type": "premium", "latitude": 33.951, "longitude": -118.337},
        ],
        "transit": [
            {"type": "metro", "name": "C Line (Green)", "distance_km": 1.5, "line": "C"},
            {"type": "shuttle", "name": "Stadium Shuttle", "distance_km": 0.3},
        ],
    },
    {
        "name": "AT&T Stadium",
        "city": "Dallas",
        "country": "United States",
        "latitude": 32.7473,
        "longitude": -97.0945,
        "capacity": 80000,
        "timezone": "America/Chicago",
        "description": "Known as 'Jerry World', this iconic venue features the world's largest column-free interior.",
        "zones": [
            {"name": "Field Level", "type": "seating", "capacity": 20000, "floor": 1},
            {"name": "Main Concourse", "type": "seating", "capacity": 25000, "floor": 2},
            {"name": "Upper Concourse", "type": "seating", "capacity": 25000, "floor": 3},
            {"name": "Party Decks", "type": "vip", "capacity": 10000, "floor": 3},
        ],
        "gates": [
            {"name": "Gate A", "direction": "east", "accessible": True},
            {"name": "Gate B", "direction": "west", "accessible": True},
            {"name": "Gate C", "direction": "north", "accessible": True},
        ],
        "amenities": [
            {"name": "BBQ Pit", "type": "food", "zone": "Main Concourse", "floor": 2},
            {"name": "First Aid", "type": "first_aid", "zone": "Gate A", "floor": 1},
        ],
        "parking": [
            {"name": "Lot 4", "capacity": 4000, "type": "general", "latitude": 32.749, "longitude": -97.096},
        ],
        "transit": [
            {"type": "rail", "name": "TRE CentrePort", "distance_km": 3.0, "line": "TRE"},
        ],
    },
    {
        "name": "Hard Rock Stadium",
        "city": "Miami",
        "country": "United States",
        "latitude": 25.958,
        "longitude": -80.2389,
        "capacity": 65326,
        "timezone": "America/New_York",
        "description": "Home of the Miami Dolphins, featuring an innovative canopy roof for shade and weather protection.",
        "zones": [
            {"name": "Lower Level", "type": "seating", "capacity": 25000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 10000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 30326, "floor": 3},
        ],
        "gates": [
            {"name": "Gate A", "direction": "north", "accessible": True},
            {"name": "Gate B", "direction": "south", "accessible": True},
        ],
        "amenities": [
            {"name": "Tropical Food Court", "type": "food", "zone": "Lower Level", "floor": 1},
            {"name": "Medical Station", "type": "first_aid", "zone": "Gate A", "floor": 1},
        ],
        "parking": [
            {"name": "Orange Lot", "capacity": 6000, "type": "general", "latitude": 25.960, "longitude": -80.240},
        ],
        "transit": [
            {"type": "shuttle", "name": "Miami Express", "distance_km": 0.5},
            {"type": "bus", "name": "Route 297", "distance_km": 0.8, "line": "297"},
        ],
    },
    {
        "name": "NRG Stadium",
        "city": "Houston",
        "country": "United States",
        "latitude": 29.6847,
        "longitude": -95.4107,
        "capacity": 72220,
        "timezone": "America/Chicago",
        "description": "The first NFL stadium with a retractable roof, located in the heart of Houston.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 30000, "floor": 1},
            {"name": "Mezzanine", "type": "seating", "capacity": 22000, "floor": 2},
            {"name": "Upper Deck", "type": "seating", "capacity": 20220, "floor": 3},
        ],
        "gates": [
            {"name": "Gate 1", "direction": "north", "accessible": True},
            {"name": "Gate 3", "direction": "south", "accessible": True},
        ],
        "amenities": [
            {"name": "Texan BBQ", "type": "food", "zone": "Lower Bowl", "floor": 1},
            {"name": "First Aid", "type": "first_aid", "zone": "Gate 1", "floor": 1},
        ],
        "parking": [
            {"name": "Blue Lot", "capacity": 8000, "type": "general", "latitude": 29.686, "longitude": -95.412},
        ],
        "transit": [
            {"type": "rail", "name": "METRORail Red Line", "distance_km": 0.3, "line": "Red"},
        ],
    },
    {
        "name": "Mercedes-Benz Stadium",
        "city": "Atlanta",
        "country": "United States",
        "latitude": 33.7554,
        "longitude": -84.4010,
        "capacity": 71000,
        "timezone": "America/New_York",
        "description": "Award-winning retractable-roof stadium known for its iconic pinwheel design.",
        "zones": [
            {"name": "Lower Level", "type": "seating", "capacity": 28000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 13000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 30000, "floor": 3},
        ],
        "gates": [
            {"name": "Gate 1", "direction": "west", "accessible": True},
            {"name": "Gate 2", "direction": "east", "accessible": True},
        ],
        "amenities": [
            {"name": "Southern Kitchen", "type": "food", "zone": "Lower Level", "floor": 1},
            {"name": "First Aid", "type": "first_aid", "zone": "Gate 1", "floor": 1},
        ],
        "parking": [
            {"name": "Ruby Lot", "capacity": 3000, "type": "general", "latitude": 33.757, "longitude": -84.403},
        ],
        "transit": [
            {"type": "metro", "name": "MARTA Vine City", "distance_km": 0.5, "line": "Green/Blue"},
        ],
    },
    {
        "name": "Gillette Stadium",
        "city": "Boston",
        "country": "United States",
        "latitude": 42.0909,
        "longitude": -71.2643,
        "capacity": 65878,
        "timezone": "America/New_York",
        "description": "Home of the New England Patriots, located in Foxborough, Massachusetts.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 25000, "floor": 1},
            {"name": "Club Seats", "type": "vip", "capacity": 10000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 30878, "floor": 3},
        ],
        "gates": [{"name": "Gate A", "direction": "north", "accessible": True}],
        "amenities": [{"name": "Lighthouse Grill", "type": "food", "zone": "Lower Bowl", "floor": 1}],
        "parking": [{"name": "P1", "capacity": 10000, "type": "general", "latitude": 42.092, "longitude": -71.266}],
        "transit": [{"type": "rail", "name": "MBTA Commuter Rail", "distance_km": 1.0, "line": "Franklin"}],
    },
    {
        "name": "Lincoln Financial Field",
        "city": "Philadelphia",
        "country": "United States",
        "latitude": 39.9008,
        "longitude": -75.1675,
        "capacity": 69796,
        "timezone": "America/New_York",
        "description": "Home of the Philadelphia Eagles in the South Philadelphia sports complex.",
        "zones": [
            {"name": "Lower Level", "type": "seating", "capacity": 30000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 10000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 29796, "floor": 3},
        ],
        "gates": [{"name": "Gate A", "direction": "east", "accessible": True}],
        "amenities": [{"name": "Philly Cheesesteak Stand", "type": "food", "zone": "Lower Level", "floor": 1}],
        "parking": [{"name": "Lot A", "capacity": 5000, "type": "general", "latitude": 39.902, "longitude": -75.169}],
        "transit": [{"type": "metro", "name": "BSL AT&T Station", "distance_km": 0.3, "line": "Broad Street"}],
    },
    {
        "name": "Arrowhead Stadium",
        "city": "Kansas City",
        "country": "United States",
        "latitude": 39.0489,
        "longitude": -94.4839,
        "capacity": 76416,
        "timezone": "America/Chicago",
        "description": "One of the loudest stadiums in the world, home of the Kansas City Chiefs.",
        "zones": [
            {"name": "Lower Level", "type": "seating", "capacity": 32000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 12000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 32416, "floor": 3},
        ],
        "gates": [{"name": "Gate A", "direction": "north", "accessible": True}],
        "amenities": [{"name": "KC BBQ", "type": "food", "zone": "Lower Level", "floor": 1}],
        "parking": [{"name": "Lot G", "capacity": 8000, "type": "general", "latitude": 39.050, "longitude": -94.485}],
        "transit": [{"type": "bus", "name": "KC Express", "distance_km": 2.0}],
    },
    {
        "name": "Levi's Stadium",
        "city": "San Francisco Bay Area",
        "country": "United States",
        "latitude": 37.4033,
        "longitude": -121.9694,
        "capacity": 68500,
        "timezone": "America/Los_Angeles",
        "description": "A LEED Gold certified sustainable stadium, home of the San Francisco 49ers in Santa Clara.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 28000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 12000, "floor": 2},
            {"name": "Upper Deck", "type": "seating", "capacity": 28500, "floor": 3},
        ],
        "gates": [{"name": "Gate A", "direction": "west", "accessible": True}],
        "amenities": [{"name": "Bay Area Bites", "type": "food", "zone": "Lower Bowl", "floor": 1}],
        "parking": [{"name": "Green Lot", "capacity": 4000, "type": "general", "latitude": 37.405, "longitude": -121.971}],
        "transit": [{"type": "rail", "name": "VTA Light Rail", "distance_km": 0.2, "line": "Green"}],
    },
    {
        "name": "Lumen Field",
        "city": "Seattle",
        "country": "United States",
        "latitude": 47.5952,
        "longitude": -122.3316,
        "capacity": 69000,
        "timezone": "America/Los_Angeles",
        "description": "Home of the Seattle Seahawks with stunning views of downtown Seattle.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 30000, "floor": 1},
            {"name": "Club Level", "type": "vip", "capacity": 10000, "floor": 2},
            {"name": "Upper Level", "type": "seating", "capacity": 29000, "floor": 3},
        ],
        "gates": [{"name": "Gate A", "direction": "north", "accessible": True}],
        "amenities": [{"name": "Pike Place Market Stand", "type": "food", "zone": "Lower Bowl", "floor": 1}],
        "parking": [{"name": "North Lot", "capacity": 3000, "type": "general", "latitude": 47.597, "longitude": -122.333}],
        "transit": [{"type": "rail", "name": "Link Light Rail", "distance_km": 0.3, "line": "1"}],
    },
    {
        "name": "Estadio Azteca",
        "city": "Mexico City",
        "country": "Mexico",
        "latitude": 19.3029,
        "longitude": -99.1505,
        "capacity": 87523,
        "timezone": "America/Mexico_City",
        "description": "The legendary Azteca, the only stadium to host two FIFA World Cup Finals (1970 & 1986).",
        "zones": [
            {"name": "Tribuna Baja", "type": "seating", "capacity": 35000, "floor": 1},
            {"name": "Tribuna Alta", "type": "seating", "capacity": 35000, "floor": 2},
            {"name": "Palcos VIP", "type": "vip", "capacity": 17523, "floor": 2},
        ],
        "gates": [{"name": "Puerta 1", "direction": "north", "accessible": True}],
        "amenities": [{"name": "Tacos & Más", "type": "food", "zone": "Tribuna Baja", "floor": 1}],
        "parking": [{"name": "Estacionamiento A", "capacity": 5000, "type": "general", "latitude": 19.304, "longitude": -99.152}],
        "transit": [{"type": "metro", "name": "Metro Azteca", "distance_km": 0.5, "line": "12"}],
    },
    {
        "name": "Estadio Akron",
        "city": "Guadalajara",
        "country": "Mexico",
        "latitude": 20.6821,
        "longitude": -103.4624,
        "capacity": 49850,
        "timezone": "America/Mexico_City",
        "description": "A stunning volcanic-shaped stadium, home to Chivas de Guadalajara.",
        "zones": [
            {"name": "Nivel Inferior", "type": "seating", "capacity": 25000, "floor": 1},
            {"name": "Nivel Superior", "type": "seating", "capacity": 24850, "floor": 2},
        ],
        "gates": [{"name": "Puerta Principal", "direction": "west", "accessible": True}],
        "amenities": [{"name": "Birria Bar", "type": "food", "zone": "Nivel Inferior", "floor": 1}],
        "parking": [{"name": "Estacionamiento 1", "capacity": 4000, "type": "general", "latitude": 20.684, "longitude": -103.464}],
        "transit": [{"type": "bus", "name": "Macrobús Línea 1", "distance_km": 1.5, "line": "L1"}],
    },
    {
        "name": "Estadio BBVA",
        "city": "Monterrey",
        "country": "Mexico",
        "latitude": 25.6650,
        "longitude": -100.2447,
        "capacity": 53500,
        "timezone": "America/Monterrey",
        "description": "A modern fortress-style stadium with dramatic mountain backdrop, home to CF Monterrey.",
        "zones": [
            {"name": "Nivel Cancha", "type": "seating", "capacity": 22000, "floor": 1},
            {"name": "Nivel Medio", "type": "seating", "capacity": 16000, "floor": 2},
            {"name": "Nivel Alto", "type": "seating", "capacity": 15500, "floor": 3},
        ],
        "gates": [{"name": "Acceso Norte", "direction": "north", "accessible": True}],
        "amenities": [{"name": "Carne Asada Grill", "type": "food", "zone": "Nivel Cancha", "floor": 1}],
        "parking": [{"name": "Lote A", "capacity": 3500, "type": "general", "latitude": 25.667, "longitude": -100.246}],
        "transit": [{"type": "metro", "name": "Metrorrey Línea 2", "distance_km": 2.0, "line": "L2"}],
    },
    {
        "name": "BC Place",
        "city": "Vancouver",
        "country": "Canada",
        "latitude": 49.2768,
        "longitude": -123.1118,
        "capacity": 54500,
        "timezone": "America/Vancouver",
        "description": "An iconic retractable-roof stadium in downtown Vancouver with stunning harbor views.",
        "zones": [
            {"name": "Lower Bowl", "type": "seating", "capacity": 22000, "floor": 1},
            {"name": "Upper Bowl", "type": "seating", "capacity": 25000, "floor": 2},
            {"name": "Club Seats", "type": "vip", "capacity": 7500, "floor": 2},
        ],
        "gates": [{"name": "Gate A", "direction": "east", "accessible": True}],
        "amenities": [{"name": "Pacific Rim Kitchen", "type": "food", "zone": "Lower Bowl", "floor": 1}],
        "parking": [{"name": "Lot 1", "capacity": 2000, "type": "general", "latitude": 49.278, "longitude": -123.113}],
        "transit": [{"type": "rail", "name": "SkyTrain Stadium-Chinatown", "distance_km": 0.2, "line": "Expo"}],
    },
    {
        "name": "BMO Field",
        "city": "Toronto",
        "country": "Canada",
        "latitude": 43.6332,
        "longitude": -79.4186,
        "capacity": 45736,
        "timezone": "America/Toronto",
        "description": "Canada's premier outdoor stadium on the Toronto waterfront, home to Toronto FC.",
        "zones": [
            {"name": "East Stand", "type": "seating", "capacity": 15000, "floor": 1},
            {"name": "West Stand", "type": "seating", "capacity": 15000, "floor": 1},
            {"name": "North End", "type": "seating", "capacity": 10000, "floor": 1},
            {"name": "South End", "type": "seating", "capacity": 5736, "floor": 1},
        ],
        "gates": [{"name": "Gate 1", "direction": "east", "accessible": True}],
        "amenities": [{"name": "Lakeshore Grill", "type": "food", "zone": "East Stand", "floor": 1}],
        "parking": [{"name": "Exhibition Place Lot", "capacity": 5000, "type": "general", "latitude": 43.635, "longitude": -79.420}],
        "transit": [{"type": "rail", "name": "Exhibition GO Station", "distance_km": 0.5, "line": "Lakeshore West"}],
    },
]


# Sample match schedule
def _generate_events():
    """Generate sample World Cup matches."""
    base_date = datetime(2026, 6, 11, tzinfo=timezone.utc)
    teams = [
        ("United States", "Mexico"), ("Brazil", "Argentina"), ("Germany", "France"),
        ("England", "Spain"), ("Canada", "Japan"), ("Portugal", "Netherlands"),
        ("Belgium", "Italy"), ("South Korea", "Australia"), ("Morocco", "Senegal"),
        ("Croatia", "Uruguay"), ("Colombia", "Ecuador"), ("Switzerland", "Denmark"),
        ("Poland", "Sweden"), ("Saudi Arabia", "Qatar"), ("Costa Rica", "Panama"),
        ("Nigeria", "Cameroon"),
    ]

    events = []
    for i, (home, away) in enumerate(teams):
        events.append({
            "stadium_id": (i % 16) + 1,
            "match_number": i + 1,
            "stage": "group",
            "group_name": f"Group {chr(65 + (i % 8))}",
            "team_home": home,
            "team_away": away,
            "kickoff": base_date + timedelta(days=i, hours=(i % 3) * 3),
            "status": "scheduled",
            "description": f"Group stage match {i + 1}",
        })

    return events


SAMPLE_NOTIFICATIONS = [
    {
        "title": "Welcome to FIFA World Cup 2026!",
        "message": "The tournament kicks off June 11, 2026. Download the official app for real-time updates, navigation, and AI-powered assistance.",
        "notification_type": "info",
        "priority": "normal",
    },
    {
        "title": "Gate Opening Times Updated",
        "message": "All stadium gates will open 3 hours before kickoff for World Cup matches. VIP entrances open 4 hours before.",
        "notification_type": "update",
        "priority": "normal",
    },
    {
        "title": "Enhanced Security Screening",
        "message": "Please arrive early. Enhanced security measures are in effect. Bags larger than 12\"x12\"x6\" are not permitted.",
        "notification_type": "warning",
        "priority": "high",
        "target_role": "fan",
    },
    {
        "title": "Volunteer Briefing Reminder",
        "message": "All volunteers must attend the pre-match briefing 2 hours before their shift begins. Check your assignment in the Volunteer Hub.",
        "notification_type": "info",
        "priority": "normal",
        "target_role": "volunteer",
    },
    {
        "title": "Heat Advisory — Stay Hydrated",
        "message": "Temperatures expected above 35°C (95°F) today. Free water stations are available at every gate. Seek shade during breaks.",
        "notification_type": "alert",
        "priority": "high",
    },
]

SAMPLE_INCIDENTS = [
    {
        "stadium_id": 1,
        "incident_type": "medical",
        "severity": "medium",
        "title": "Fan experiencing heat exhaustion",
        "description": "A fan in Section 215 is showing signs of heat exhaustion. Medical team dispatched.",
        "location_zone": "Upper Deck East",
        "status": "in_progress",
    },
    {
        "stadium_id": 1,
        "incident_type": "security",
        "severity": "low",
        "title": "Unauthorized vendor near Gate C",
        "description": "An unlicensed merchandise vendor has been spotted near Gate C. Security notified.",
        "location_zone": "Gate C",
        "status": "acknowledged",
    },
    {
        "stadium_id": 2,
        "incident_type": "crowd_crush",
        "severity": "high",
        "title": "Crowd density critical at East entrance",
        "description": "Crowd density at the East entrance has reached critical levels. Additional stewards deployed. Fans being redirected to Gate 4.",
        "location_zone": "Gate 2",
        "status": "in_progress",
    },
]


async def seed_database(db: AsyncSession):
    """Seed the database with initial data if empty."""
    # Check if already seeded
    result = await db.execute(select(Stadium).limit(1))
    if result.scalar_one_or_none():
        logger.info("Database already seeded. Skipping.")
        return

    logger.info("Seeding database with FIFA 2026 venue data...")

    # Seed stadiums
    for data in STADIUMS:
        stadium = Stadium(**data)
        db.add(stadium)
    await db.flush()

    # Seed events
    for data in _generate_events():
        event = Event(**data)
        db.add(event)
    await db.flush()

    # Seed notifications
    for data in SAMPLE_NOTIFICATIONS:
        notification = Notification(**data)
        db.add(notification)
    await db.flush()

    # Seed incidents
    for data in SAMPLE_INCIDENTS:
        incident = Incident(**data)
        db.add(incident)
    await db.flush()

    await db.commit()
    logger.info(f"Database seeded: {len(STADIUMS)} stadiums, {len(_generate_events())} events, {len(SAMPLE_NOTIFICATIONS)} notifications, {len(SAMPLE_INCIDENTS)} incidents")
