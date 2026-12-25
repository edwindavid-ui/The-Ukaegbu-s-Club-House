import os

os.environ["GEMINI_API_KEY"] = ""
os.environ["FASTAPI_PROXY_SECRET"] = "test-proxy-secret"
os.environ["ALLOWED_ORIGINS"] = "https://the-ukaegbu-s-club-house.princendukaihe799.workers.dev"

from fastapi.testclient import TestClient
from fastapi import HTTPException
import pytest
from main import app, limiter, windows

client = TestClient(app)
AUTH = {"X-Clubhouse-Proxy-Key": "test-proxy-secret"}


def test_health_is_public_and_discloses_no_secret():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["ok"] is True
    assert "apiKey" not in response.json()
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["cache-control"] == "no-store"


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
        headers=AUTH,
        json={"question": "Hello", "ageBand": "adult"},
    )
    assert response.status_code == 422


def test_api_rejects_unapproved_origin():
    response = client.post(
        "/api/v1/tutor",
        headers={**AUTH, "Origin": "https://attacker.example"},
        json={"question": "Hello"},
    )
    assert response.status_code == 403


def test_rate_limiter_blocks_bursts():
    key = "security-test-burst"
    windows.pop(key, None)
    limiter(key, limit=2)
    limiter(key, limit=2)
    with pytest.raises(HTTPException) as error:
        limiter(key, limit=2)
    assert error.value.status_code == 429
    windows.pop(key, None)


def test_tutor_rejects_oversized_conversation_history():
    response = client.post(
        "/api/v1/tutor",
        headers=AUTH,
        json={
            "question": "Explain a river",
            "history": [{"role": "user", "content": str(i)} for i in range(20)],
        },
    )
    assert response.status_code == 422
