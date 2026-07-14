"""
Tests for API endpoints (stadiums, events, notifications, incidents, analytics, health).
"""

import pytest
from app.models.stadium import Stadium
from app.models.event import Event
from app.models.notification import Notification
from app.models.incident import Incident
from datetime import datetime, timezone


async def _seed_stadium(db_session):
    """Helper to seed a test stadium."""
    stadium = Stadium(
        name="Test Stadium",
        city="Test City",
        country="Test Country",
        latitude=40.0,
        longitude=-74.0,
        capacity=50000,
        timezone="UTC",
        zones=[{"name": "North", "type": "seating", "capacity": 25000, "floor": 1}],
        gates=[{"name": "Gate A", "direction": "north", "accessible": True}],
        amenities=[{"name": "Food Court", "type": "food", "zone": "North", "floor": 1}],
    )
    db_session.add(stadium)
    await db_session.flush()
    await db_session.refresh(stadium)
    return stadium


@pytest.mark.asyncio
async def test_health_check(client):
    """Test health endpoint."""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data


@pytest.mark.asyncio
async def test_list_stadiums_empty(client):
    """Test listing stadiums returns empty list when none exist."""
    response = await client.get("/api/stadiums")
    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.asyncio
async def test_list_stadiums_with_data(client, db_session):
    """Test listing stadiums returns seeded data."""
    await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get("/api/stadiums")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Test Stadium"


@pytest.mark.asyncio
async def test_get_stadium_detail(client, db_session):
    """Test fetching stadium detail by ID."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get(f"/api/stadiums/{stadium.id}")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Stadium"
    assert len(data["zones"]) == 1


@pytest.mark.asyncio
async def test_get_stadium_not_found(client):
    """Test 404 for non-existent stadium."""
    response = await client.get("/api/stadiums/999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_stadium_zones(client, db_session):
    """Test fetching zone data for a stadium."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get(f"/api/stadiums/{stadium.id}/zones")
    assert response.status_code == 200
    data = response.json()
    assert "zones" in data
    assert "gates" in data


@pytest.mark.asyncio
async def test_list_events(client, db_session):
    """Test listing events."""
    stadium = await _seed_stadium(db_session)
    event = Event(
        stadium_id=stadium.id, stage="group", group_name="Group A",
        team_home="Brazil", team_away="Argentina",
        kickoff=datetime(2026, 6, 15, 18, 0, tzinfo=timezone.utc),
    )
    db_session.add(event)
    await db_session.commit()
    response = await client.get("/api/events")
    assert response.status_code == 200
    assert len(response.json()) == 1


@pytest.mark.asyncio
async def test_create_notification(client):
    """Test creating a notification."""
    response = await client.post("/api/notifications", json={
        "title": "Test Alert",
        "message": "This is a test notification",
        "notification_type": "info",
        "priority": "normal",
    })
    assert response.status_code == 201
    assert response.json()["title"] == "Test Alert"


@pytest.mark.asyncio
async def test_list_notifications(client):
    """Test listing notifications."""
    await client.post("/api/notifications", json={
        "title": "Alert 1", "message": "Message 1",
        "notification_type": "info", "priority": "normal",
    })
    response = await client.get("/api/notifications")
    assert response.status_code == 200
    assert len(response.json()) >= 1


@pytest.mark.asyncio
async def test_create_incident(client, db_session):
    """Test reporting an incident."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.post("/api/incidents", json={
        "stadium_id": stadium.id,
        "incident_type": "medical",
        "severity": "medium",
        "title": "Fan needs medical help",
        "description": "A fan in section 5 is dizzy.",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["incident_type"] == "medical"
    assert data["status"] == "reported"


@pytest.mark.asyncio
async def test_update_incident(client, db_session):
    """Test updating incident status."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    create_resp = await client.post("/api/incidents", json={
        "stadium_id": stadium.id, "incident_type": "security",
        "severity": "low", "title": "Minor issue",
    })
    incident_id = create_resp.json()["id"]
    response = await client.patch(f"/api/incidents/{incident_id}", json={
        "status": "resolved", "resolution_notes": "Handled by security team.",
    })
    assert response.status_code == 200
    assert response.json()["status"] == "resolved"


@pytest.mark.asyncio
async def test_analytics_overview(client):
    """Test analytics overview endpoint."""
    response = await client.get("/api/analytics/overview")
    assert response.status_code == 200
    data = response.json()
    assert "overview" in data
    assert "crowd_by_stadium" in data


@pytest.mark.asyncio
async def test_crowd_endpoint(client, db_session):
    """Test crowd analytics endpoint."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get(f"/api/crowd/{stadium.id}")
    assert response.status_code == 200
    data = response.json()
    assert "zones" in data
    assert data["stadium_name"] == "Test Stadium"


@pytest.mark.asyncio
async def test_transport_routes(client, db_session):
    """Test transportation routes endpoint."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get(f"/api/transportation/routes/{stadium.id}")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_parking_status(client, db_session):
    """Test parking status endpoint."""
    stadium = await _seed_stadium(db_session)
    await db_session.commit()
    response = await client.get(f"/api/transportation/parking/{stadium.id}")
    assert response.status_code == 200
    assert "lots" in response.json()
