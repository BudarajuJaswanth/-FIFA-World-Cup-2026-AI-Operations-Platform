import pytest
import httpx
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timezone, timedelta
from sqlalchemy import select

# Schemas
from app.schemas.user import UserRegister
from app.schemas.incident import IncidentCreate, IncidentUpdate
from app.schemas.notification import NotificationCreate
from app.schemas.chat import ChatRequest

# Models
from app.models.user import User
from app.models.stadium import Stadium
from app.models.event import Event
from app.models.incident import Incident
from app.models.notification import Notification
from app.models.conversation import Conversation, Message

# Services
from app.services import (
    auth_service,
    chat_service,
    crowd_service,
    incident_service,
    analytics_service,
    event_service,
    notification_service,
    stadium_service,
    transportation_service,
)

# AI Providers
from app.ai.providers.openai_provider import OpenAIProvider
from app.ai.providers.gemini_provider import GeminiProvider
from app.ai.providers.anthropic_provider import AnthropicProvider
from app.ai.providers.ollama_provider import OllamaProvider
from app.ai.factory import get_ai_provider

# Connection
from app.database import connection, init_db


@pytest.mark.asyncio
async def test_seed_database(db_session):
    """Test database seeding function."""
    # Seed initially
    await init_db.seed_database(db_session)
    
    # Try seeding again (should skip because already seeded)
    await init_db.seed_database(db_session)


@pytest.mark.asyncio
async def test_db_connection_helpers():
    """Test engine lifecycle helpers."""
    with patch("app.database.connection.engine") as mock_engine:
        mock_conn = MagicMock()
        mock_conn.run_sync = AsyncMock()
        
        # Mock engine.begin() context manager
        mock_begin = AsyncMock()
        mock_begin.__aenter__.return_value = mock_conn
        mock_engine.begin.return_value = mock_begin
        
        await connection.init_engine()
        assert mock_engine.begin.called

        mock_engine.dispose = AsyncMock()
        await connection.dispose_engine()
        assert mock_engine.dispose.called


@pytest.mark.asyncio
async def test_get_db_yields_session():
    """Test get_db dependency generator."""
    generator = connection.get_db()
    session = await anext(generator)
    assert session is not None
    await generator.aclose()


# ── AI Provider Tests ───────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_openai_provider():
    """Test OpenAI provider generation with mocked httpx post."""
    provider = OpenAIProvider()
    assert provider.get_provider_name() == "openai"

    mock_resp = MagicMock()
    mock_resp.json.return_value = {
        "choices": [{"message": {"content": "OpenAI mock response content"}}]
    }
    mock_resp.raise_for_status = MagicMock()

    with patch("httpx.AsyncClient.post", return_value=mock_resp) as mock_post:
        response = await provider.generate([{"role": "user", "content": "hello"}], "system prompt")
        assert response == "OpenAI mock response content"
        assert mock_post.called


@pytest.mark.asyncio
async def test_gemini_provider():
    """Test Gemini provider generation with mocked httpx post."""
    provider = GeminiProvider()
    assert provider.get_provider_name() == "gemini"

    mock_resp = MagicMock()
    mock_resp.json.return_value = {
        "candidates": [{"content": {"parts": [{"text": "Gemini mock response content"}]}}]
    }
    mock_resp.raise_for_status = MagicMock()

    with patch("httpx.AsyncClient.post", return_value=mock_resp) as mock_post:
        response = await provider.generate([{"role": "user", "content": "hello"}], "system prompt")
        assert response == "Gemini mock response content"
        assert mock_post.called


@pytest.mark.asyncio
async def test_anthropic_provider():
    """Test Anthropic provider generation with mocked httpx post."""
    provider = AnthropicProvider()
    assert provider.get_provider_name() == "anthropic"

    mock_resp = MagicMock()
    mock_resp.json.return_value = {
        "content": [{"text": "Anthropic mock response content"}]
    }
    mock_resp.raise_for_status = MagicMock()

    with patch("httpx.AsyncClient.post", return_value=mock_resp) as mock_post:
        response = await provider.generate([{"role": "user", "content": "hello"}], "system prompt")
        assert response == "Anthropic mock response content"
        assert mock_post.called


@pytest.mark.asyncio
async def test_ollama_provider():
    """Test Ollama provider generation with mocked httpx post."""
    provider = OllamaProvider()
    assert provider.get_provider_name() == "ollama"

    mock_resp = MagicMock()
    mock_resp.json.return_value = {
        "message": {"content": "Ollama mock response content"}
    }
    mock_resp.raise_for_status = MagicMock()

    with patch("httpx.AsyncClient.post", return_value=mock_resp) as mock_post:
        response = await provider.generate([{"role": "user", "content": "hello"}], "system prompt")
        assert response == "Ollama mock response content"
        assert mock_post.called


@pytest.mark.asyncio
async def test_ai_provider_factory():
    """Test AI provider factory loading under different configurations."""
    # Reset singleton
    import app.ai.factory as factory
    factory._provider_instance = None

    # Test Fallback when settings show Anthropic but API key is missing
    with patch("app.ai.factory.get_settings") as mock_settings:
        m = MagicMock()
        m.AI_PROVIDER = "anthropic"
        m.ANTHROPIC_API_KEY = None
        mock_settings.return_value = m

        prov = get_ai_provider()
        assert prov.get_provider_name() == "mock"

    # Test loading real provider
    factory._provider_instance = None
    with patch("app.ai.factory.get_settings") as mock_settings:
        m = MagicMock()
        m.AI_PROVIDER = "openai"
        m.OPENAI_API_KEY = "testkey"
        m.MODEL_NAME = "gpt-4"
        mock_settings.return_value = m

        prov = get_ai_provider()
        assert prov.get_provider_name() == "openai"


# ── Business Services Tests ────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_auth_service_errors(db_session):
    """Test authentication service edge cases."""
    # Registering a user with duplicate email
    u1 = UserRegister(
        username="user1",
        email="user1@example.com",
        password="securepassword123",
        full_name="User One",
        role="fan",
        language="en",
    )
    await auth_service.register_user(db_session, u1)
    await db_session.commit()

    u2 = UserRegister(
        username="user2",
        email="user1@example.com", # Duplicate Email
        password="securepassword123",
        full_name="User Two",
        role="fan",
        language="en",
    )
    with pytest.raises(Exception):
        await auth_service.register_user(db_session, u2)

    # Login non-existent user
    with pytest.raises(ValueError):
        await auth_service.authenticate_user(db_session, "nonexistent", "pass")


@pytest.mark.asyncio
async def test_stadium_service(db_session):
    """Test stadium operations queries."""
    stadium = Stadium(
        name="SoFi Stadium",
        city="Los Angeles",
        country="United States",
        latitude=34.0,
        longitude=-118.0,
        capacity=70000,
        zones=[{"name": "Zone A", "capacity": 35000}],
    )
    db_session.add(stadium)
    await db_session.flush()

    res = await stadium_service.get_all_stadiums(db_session)
    assert len(res) >= 1

    detail = await stadium_service.get_stadium_by_id(db_session, stadium.id)
    assert detail is not None
    assert detail.name == "SoFi Stadium"

    zones = await stadium_service.get_stadium_zones(db_session, stadium.id)
    assert zones is not None
    assert "zones" in zones


@pytest.mark.asyncio
async def test_event_service(db_session):
    """Test match event service functions."""
    stadium = Stadium(
        name="AT&T Stadium", city="Dallas", country="United States",
        latitude=32.0, longitude=-96.0, capacity=80000
    )
    db_session.add(stadium)
    await db_session.flush()

    event1 = Event(
        stadium_id=stadium.id, stage="group", team_home="Mexico", team_away="Canada",
        kickoff=datetime.now(timezone.utc), status="live"
    )
    event2 = Event(
        stadium_id=stadium.id, stage="group", team_home="USA", team_away="Brazil",
        kickoff=datetime.now(timezone.utc) + timedelta(days=1), status="scheduled"
    )
    db_session.add_all([event1, event2])
    await db_session.flush()

    events = await event_service.get_all_events(db_session, stadium_id=stadium.id)
    assert len(events) == 2

    live_events = await event_service.get_live_events(db_session)
    assert len(live_events) >= 1


@pytest.mark.asyncio
async def test_notification_service(db_session):
    """Test notification listing and creation."""
    n_create = NotificationCreate(
        title="Alert Test",
        message="Important announcement details",
        notification_type="alert",
        priority="high",
        target_role="volunteer",
    )
    n = await notification_service.create_notification(db_session, n_create)
    assert n.title == "Alert Test"

    all_notes = await notification_service.get_notifications(db_session)
    assert len(all_notes) >= 1

    role_notes = await notification_service.get_notifications(db_session, role="volunteer")
    assert len(role_notes) >= 1

    empty_role_notes = await notification_service.get_notifications(db_session, role="security")
    assert len(empty_role_notes) == 0


@pytest.mark.asyncio
async def test_incident_service(db_session):
    """Test creating and resolving incidents."""
    stadium = Stadium(
        name="MetLife Stadium", city="New York", country="United States",
        latitude=40.0, longitude=-74.0, capacity=82000
    )
    db_session.add(stadium)
    await db_session.flush()

    inc_create = IncidentCreate(
        stadium_id=stadium.id,
        incident_type="medical",
        severity="medium",
        title="Heat Exhaustion near Gate B",
        description="Fan collapsed at Gate B entrance",
        location_zone="Gate B",
    )
    inc = await incident_service.create_incident(db_session, inc_create, reported_by=1)
    assert inc.status == "reported"

    # Get incidents
    incidents = await incident_service.get_incidents(db_session, stadium_id=stadium.id)
    assert len(incidents) == 1

    # Update incident to resolved
    update_data = IncidentUpdate(
        status="resolved",
        severity="low",
        assigned_to="Medic Group 2",
        resolution_notes="Patient hydrated and escorted to rest room."
    )
    updated = await incident_service.update_incident(db_session, inc.id, update_data)
    assert updated.status == "resolved"
    assert updated.resolved_at is not None
    assert updated.assigned_to == "Medic Group 2"

    # Update non-existent incident
    not_found = await incident_service.update_incident(db_session, 9999, update_data)
    assert not_found is None


@pytest.mark.asyncio
async def test_analytics_service(db_session):
    """Test computing overall analytics metrics."""
    stadium = Stadium(
        name="Estadio Azteca", city="Mexico City", country="Mexico",
        latitude=19.0, longitude=-99.0, capacity=87000
    )
    db_session.add(stadium)
    await db_session.flush()

    # Get dashboard analytics overview
    analytics = await analytics_service.get_overview(db_session)
    assert analytics.overview.total_stadiums >= 1
    assert len(analytics.crowd_by_stadium) >= 1
    assert len(analytics.transport_metrics) >= 1


@pytest.mark.asyncio
async def test_crowd_service(db_session):
    """Test crowd density simulation and heatmap matrix generation."""
    stadium = Stadium(
        name="BC Place", city="Vancouver", country="Canada",
        latitude=49.0, longitude=-123.0, capacity=54000
    )
    db_session.add(stadium)
    await db_session.flush()

    crowd_stats = await crowd_service.get_crowd_data(db_session, stadium.id)
    assert crowd_stats is not None
    assert crowd_stats.stadium_name == "BC Place"
    assert len(crowd_stats.zones) == 4

    heatmap = await crowd_service.get_crowd_heatmap(db_session, stadium.id)
    assert heatmap is not None
    assert len(heatmap["data"]) == 400  # 20x20 grid

    empty_stats = await crowd_service.get_crowd_data(db_session, 9999)
    assert empty_stats is None

    empty_heatmap = await crowd_service.get_crowd_heatmap(db_session, 9999)
    assert empty_heatmap is None


@pytest.mark.asyncio
async def test_transportation_service(db_session):
    """Test transit wait-times, surge estimations, routes."""
    stadium = Stadium(
        name="Lumen Field", city="Seattle", country="United States",
        latitude=47.0, longitude=-122.0, capacity=68000,
        transit=[{"type": "rail", "name": "Sounder Train"}]
    )
    db_session.add(stadium)
    await db_session.flush()

    routes = await transportation_service.get_transport_routes(db_session, stadium.id)
    assert len(routes) >= 1

    parking = await transportation_service.get_parking_status(db_session, stadium.id)
    assert len(parking) >= 1

    empty_routes = await transportation_service.get_transport_routes(db_session, 9999)
    assert empty_routes is None

    empty_parking = await transportation_service.get_parking_status(db_session, 9999)
    assert empty_parking is None


@pytest.mark.asyncio
async def test_chat_service_dynamic_flows(db_session):
    """Test dynamic agent configurations, memory loggers, delete conversation."""
    stadium = Stadium(
        name="Hard Rock Stadium", city="Miami", country="United States",
        latitude=25.0, longitude=-80.0, capacity=65000,
        gates=[{"name": "Gate North", "direction": "north", "accessible": True}],
        zones=[{"name": "East Stand", "capacity": 20000}],
        amenities=[{"name": "First Aid Post A", "type": "first_aid", "zone": "East Stand"}],
        parking=[{"name": "Lot Red", "capacity": 1000}],
        transit=[{"type": "bus", "name": "Miami Transit Bus"}]
    )
    db_session.add(stadium)
    await db_session.flush()

    # Test all assistant prompt keywords
    assistant_types = [
        "navigation", "crowd", "transport", "accessibility", 
        "sustainability", "emergency", "volunteer", "multilingual"
    ]
    
    for atype in assistant_types:
        req = ChatRequest(
            message=f"I need help with {atype} or finding restroom at hard rock stadium",
            assistant_type=atype,
            stadium_id=stadium.id,
        )
        # Create user
        user_id = 1
        resp = await chat_service.process_chat(db_session, req, user_id=user_id)
        assert resp.conversation_id is not None
        assert resp.message is not None

        # Fetch history
        history = await chat_service.get_conversation_history(db_session, user_id, resp.conversation_id)
        assert len(history) == 1
        assert history[0].id == resp.conversation_id

        # Delete conversation
        success = await chat_service.delete_conversation(db_session, user_id, resp.conversation_id)
        assert success is True

    # Delete non-existent
    failed_del = await chat_service.delete_conversation(db_session, 1, 9999)
    assert failed_del is False


@pytest.mark.asyncio
async def test_auth_service_more(db_session):
    """Test auth service decoding invalid token, fetching user by ID, and deactivated accounts."""
    # Test invalid token decode
    assert auth_service.decode_token("invalidtokenstring") is None

    # Test get user by ID (existing vs non-existent)
    u_reg = UserRegister(
        username="extrauser",
        email="extra@example.com",
        password="securepassword123",
        role="fan",
    )
    reg_res = await auth_service.register_user(db_session, u_reg)
    await db_session.commit()

    user_fetched = await auth_service.get_user_by_id(db_session, reg_res.user.id)
    assert user_fetched is not None
    assert user_fetched.username == "extrauser"

    non_user = await auth_service.get_user_by_id(db_session, 99999)
    assert non_user is None

    # Test deactivated account authentication
    # Fetch the user instance and deactivate it
    result = await db_session.execute(select(User).where(User.id == reg_res.user.id))
    user_instance = result.scalar_one()
    user_instance.is_active = False
    await db_session.flush()

    with pytest.raises(ValueError, match="Account is deactivated"):
        await auth_service.authenticate_user(db_session, "extrauser", "securepassword123")


@pytest.mark.asyncio
async def test_event_service_more(db_session):
    """Test event service search by ID (valid and invalid)."""
    stadium = Stadium(
        name="Event Stadium", city="Vancouver", country="Canada",
        latitude=49.0, longitude=-123.0, capacity=50000
    )
    db_session.add(stadium)
    await db_session.flush()

    event = Event(
        stadium_id=stadium.id, stage="group", team_home="Canada", team_away="France",
        kickoff=datetime.now(timezone.utc), status="live"
    )
    db_session.add(event)
    await db_session.flush()

    # Valid event ID
    evt = await event_service.get_event_by_id(db_session, event.id)
    assert evt is not None
    assert evt.team_home == "Canada"

    # Invalid event ID
    assert (await event_service.get_event_by_id(db_session, 99999)) is None


@pytest.mark.asyncio
async def test_stadium_service_more(db_session):
    """Test stadium service invalid ID helpers."""
    assert (await stadium_service.get_stadium_by_id(db_session, 99999)) is None
    assert (await stadium_service.get_stadium_zones(db_session, 99999)) is None


@pytest.mark.asyncio
async def test_notification_service_more(db_session):
    """Test stadium_id filtering in get_notifications and mark_as_read."""
    stadium = Stadium(
        name="Notify Stadium", city="Miami", country="United States",
        latitude=25.0, longitude=-80.0, capacity=60000
    )
    db_session.add(stadium)
    await db_session.flush()

    n_create = NotificationCreate(
        title="Stadium Alert",
        message="Specific stadium notification",
        notification_type="alert",
        priority="high",
        stadium_id=stadium.id
    )
    n = await notification_service.create_notification(db_session, n_create)

    # Filter by stadium id
    filtered = await notification_service.get_notifications(db_session, stadium_id=stadium.id)
    assert len(filtered) >= 1

    # Mark as read
    marked = await notification_service.mark_as_read(db_session, n.id)
    assert marked is not None
    assert marked.is_read is True

    # Mark non-existent notification as read
    assert (await notification_service.mark_as_read(db_session, 99999)) is None


@pytest.mark.asyncio
async def test_mock_provider_dynamic_responses_direct():
    """Directly test MockAIProvider dynamic response generation paths for coverage."""
    from app.ai.mock_provider import MockAIProvider
    
    prov = MockAIProvider()
    assert prov.get_provider_name() == "mock"

    # 1. Navigation Assistant
    sys_prompt = "You are an AI Stadium Navigation Assistant\nStadium: MetLife Stadium\nStadium Data: {\"gates\":[{\"name\":\"Gate A\",\"direction\":\"east\",\"accessible\":true}],\"zones\":[{\"name\":\"Zone 1\",\"floor\":2}],\"amenities\":[{\"name\":\"Restroom A\",\"type\":\"restroom\",\"zone\":\"Zone 1\",\"floor\":2}]}"
    
    # Test matching query for directions
    res = await prov.generate(
        messages=[{"role": "user", "content": "where is the restroom"}],
        system_prompt=sys_prompt
    )
    assert "Restroom A" in res

    # Test unmatched navigation query
    res_nav_general = await prov.generate(
        messages=[{"role": "user", "content": "hello there"}],
        system_prompt=sys_prompt
    )
    assert "Welcome to **MetLife Stadium**!" in res_nav_general

    # Test navigation without stadium data
    res_no_data = await prov.generate(
        messages=[{"role": "user", "content": "how to get in"}],
        system_prompt="You are an AI Stadium Navigation Assistant\nStadium: MetLife Stadium"
    )
    assert "recommend entering through the main concourse gates" in res_no_data

    # 2. Crowd Assistant
    sys_prompt_crowd = "You are an AI Crowd Management Analyst\nStadium: MetLife Stadium\nStadium Data: {\"zones\":[{\"name\":\"Zone A\"},{\"name\":\"Zone B\"}]}"
    res_crowd = await prov.generate(
        messages=[{"role": "user", "content": "tell me about crowd"}],
        system_prompt=sys_prompt_crowd
    )
    assert "Current Crowd Analysis" in res_crowd

    # Test crowd without zones
    res_crowd_no_zones = await prov.generate(
        messages=[{"role": "user", "content": "crowd levels"}],
        system_prompt="You are an AI Crowd Management Analyst\nStadium: MetLife Stadium"
    )
    assert "Crowd Density Alert" in res_crowd_no_zones

    # 3. Transport Assistant
    sys_prompt_transport = "You are an AI Transportation Assistant\nStadium: SoFi Stadium\nStadium Data: {\"transit\":[{\"name\":\"Line Green\",\"transit_type\":\"metro\"}],\"parking\":[{\"name\":\"Lot A\",\"capacity\":500}]}"
    res_transport = await prov.generate(
        messages=[{"role": "user", "content": "bus or parking info"}],
        system_prompt=sys_prompt_transport
    )
    assert "Transportation options" in res_transport
    assert "Line Green" in res_transport

    # 4. Accessibility Assistant
    sys_prompt_access = "You are an AI Accessibility Assistant\nStadium: AT&T Stadium\nStadium Data: {\"gates\":[{\"name\":\"Gate 1\",\"accessible\":true}]}"
    res_access = await prov.generate(
        messages=[{"role": "user", "content": "wheelchair accessibility"}],
        system_prompt=sys_prompt_access
    )
    assert "Accessibility Guide" in res_access
    assert "Gate 1" in res_access

    # 5. Sustainability Assistant
    res_sust = await prov.generate(
        messages=[{"role": "user", "content": "green efforts and carbon"}],
        system_prompt="You are an AI Sustainability Assistant\nStadium: SoFi Stadium"
    )
    assert "Sustainability Operations" in res_sust

    # 6. Emergency Assistant
    sys_prompt_emerg = "You are an AI Emergency Assistance Coordinator\nStadium: Azteca\nStadium Data: {\"amenities\":[{\"name\":\"Medic 1\",\"type\":\"first_aid\",\"zone\":\"North\"}]}"
    res_emerg = await prov.generate(
        messages=[{"role": "user", "content": "emergency help"}],
        system_prompt=sys_prompt_emerg
    )
    assert "Emergency Action Plan" in res_emerg
    assert "Medic 1" in res_emerg

    # 7. Volunteer Assistant
    res_vol = await prov.generate(
        messages=[{"role": "user", "content": "my volunteer shift"}],
        system_prompt="You are an AI Volunteer Coordination Assistant\nVolunteer Coordinator"
    )
    assert "Volunteer Briefing" in res_vol

    # 8. Multilingual Assistant
    res_multi = await prov.generate(
        messages=[{"role": "user", "content": "traducir por favor"}],
        system_prompt="You are a Multilingual Communication Assistant\nMultilingual communication assistant"
    )
    assert "Multilingual Translation Service" in res_multi

