"""
Tests for authentication endpoints.
"""

import pytest


@pytest.mark.asyncio
async def test_register_user(client):
    """Test user registration creates account and returns token."""
    response = await client.post("/api/auth/register", json={
        "username": "testfan",
        "email": "fan@test.com",
        "password": "securepassword123",
        "full_name": "Test Fan",
        "role": "fan",
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["username"] == "testfan"
    assert data["user"]["role"] == "fan"


@pytest.mark.asyncio
async def test_register_duplicate_username(client):
    """Test duplicate username returns 400."""
    payload = {
        "username": "duplicate",
        "email": "dup1@test.com",
        "password": "securepassword123",
        "role": "fan",
    }
    await client.post("/api/auth/register", json=payload)
    payload["email"] = "dup2@test.com"
    response = await client.post("/api/auth/register", json=payload)
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_login_success(client):
    """Test login with valid credentials."""
    await client.post("/api/auth/register", json={
        "username": "loginuser",
        "email": "login@test.com",
        "password": "securepassword123",
        "role": "fan",
    })
    response = await client.post("/api/auth/login", json={
        "username": "loginuser",
        "password": "securepassword123",
    })
    assert response.status_code == 200
    assert "access_token" in response.json()


@pytest.mark.asyncio
async def test_login_invalid_password(client):
    """Test login with wrong password returns 401."""
    await client.post("/api/auth/register", json={
        "username": "wrongpw",
        "email": "wrong@test.com",
        "password": "securepassword123",
        "role": "fan",
    })
    response = await client.post("/api/auth/login", json={
        "username": "wrongpw",
        "password": "wrongpassword",
    })
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_profile_unauthorized(client):
    """Test profile endpoint without auth returns 401."""
    response = await client.get("/api/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_profile_authorized(client):
    """Test profile endpoint with valid token."""
    reg_response = await client.post("/api/auth/register", json={
        "username": "profileuser",
        "email": "profile@test.com",
        "password": "securepassword123",
        "role": "organizer",
    })
    token = reg_response.json()["access_token"]
    response = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["username"] == "profileuser"
