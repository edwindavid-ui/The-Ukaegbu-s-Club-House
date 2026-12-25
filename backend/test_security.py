import os

os.environ["GEMINI_API_KEY"] = ""
os.environ["FASTAPI_PROXY_SECRET"] = "test-proxy-secret"
os.environ["ALLOWED_ORIGINS"] = "https://the-ukaegbu-s-club-house.princendukaihe799.workers.dev"

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_is_public_and_discloses_no_secret():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["ok"] is True
    assert "apiKey" not in response.json()
    assert response.headers["x-content-type-options"] == "nosniff"


def test_api_rejects_missing_gateway_secret():
    response = client.post("/api/v1/tutor", json={"question": "Hello"})
    assert response.status_code == 503


def test_api_rejects_wrong_gateway_secret():
    response = client.post(
        "/api/v1/tutor",
        headers={"X-Clubhouse-Proxy-Key": "wrong-secret"},
        json={"question": "Hello"},
    )
    assert response.status_code == 503


def test_api_validates_age_band_after_gateway_authentication():
    response = client.post(
        "/api/v1/tutor",
        headers={"X-Clubhouse-Proxy-Key": "test-proxy-secret"},
        json={"question": "Hello", "ageBand": "adult"},
    )
    assert response.status_code == 422
