"""Unit tests for the API endpoints.

Uses FastAPI's TestClient (backed by httpx) with an in-memory SQLite
database so tests run without a live MySQL instance.
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from main import app

# ── In-memory SQLite for fast, isolated tests ───────────────────────────
SQLITE_URL = "sqlite://"

test_engine = create_engine(
    SQLITE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSession = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_database():
    """Create all tables before each test and drop them after."""
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


client = TestClient(app)


# ── Tests ────────────────────────────────────────────────────────────────

class TestHealthCheck:
    def test_health_returns_ok(self):
        response = client.get("/api/health")
        assert response.status_code == 200
        assert response.json() == {"status": "healthy"}


class TestItems:
    def test_list_items_empty(self):
        response = client.get("/api/items")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_item(self):
        payload = {"name": "Test Item", "description": "A test description"}
        response = client.post("/api/items", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Test Item"
        assert data["description"] == "A test description"
        assert "id" in data
        assert "created_at" in data

    def test_create_item_without_description(self):
        payload = {"name": "Minimal Item"}
        response = client.post("/api/items", json=payload)
        assert response.status_code == 201
        assert response.json()["description"] is None

    def test_get_item(self):
        # Create first
        create_resp = client.post("/api/items", json={"name": "Fetch Me"})
        item_id = create_resp.json()["id"]

        response = client.get(f"/api/items/{item_id}")
        assert response.status_code == 200
        assert response.json()["name"] == "Fetch Me"

    def test_get_item_not_found(self):
        response = client.get("/api/items/9999")
        assert response.status_code == 404

    def test_delete_item(self):
        create_resp = client.post("/api/items", json={"name": "Delete Me"})
        item_id = create_resp.json()["id"]

        delete_resp = client.delete(f"/api/items/{item_id}")
        assert delete_resp.status_code == 204

        # Verify it's gone
        get_resp = client.get(f"/api/items/{item_id}")
        assert get_resp.status_code == 404

    def test_delete_item_not_found(self):
        response = client.delete("/api/items/9999")
        assert response.status_code == 404

    def test_create_and_list(self):
        client.post("/api/items", json={"name": "Item A"})
        client.post("/api/items", json={"name": "Item B"})

        response = client.get("/api/items")
        assert response.status_code == 200
        assert len(response.json()) == 2
