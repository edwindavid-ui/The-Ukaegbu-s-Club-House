from __future__ import annotations

import asyncio
import base64
import hmac
import os
import time
import uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Any, Literal

import httpx
from fastapi import FastAPI, HTTPException, Request, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

API_KEY = os.getenv("GEMINI_API_KEY", "")
TEXT_MODEL = os.getenv("GEMINI_TEXT_MODEL", "gemini-3.8-flash")
TTS_MODEL = os.getenv("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
PROXY_SECRET = os.getenv("FASTAPI_PROXY_SECRET", "")
VOICE_STYLE = os.getenv("GEMINI_VOICE_STYLE", "A natural, lifelike, warm and expressive English-speaking learning companion. Relaxed human conversational rhythm, clear diction, subtle emotional warmth, natural pitch variation, gentle pauses and realistic intonation. Friendly and encouraging, never synthetic, robotic, sing-song or overexcited. Clear internationally understandable English with light Nigerian-English familiarity without caricature.")
ORIGINS = [v.strip() for v in os.getenv("ALLOWED_ORIGINS", "").split(",") if v.strip()]
windows: dict[str, deque[float]] = defaultdict(deque)


def prompt(age: str, context: dict[str, Any] | None = None) -> str:
    style = ("Use warm, simple sentences, concrete examples and one idea at a time."
             if age == "5–7" else
             "Explain causes and effects, introduce useful vocabulary and invite evidence-based reasoning.")
    return (
        "You are the Club House Guide, a patient AI learning companion inside The Ukaegbu’s Club House. "
        f"The learner is aged {age}. {style} Adapt to the current lesson and conversation. "
        "Help with reading, word meanings, spelling, pronunciation, maths, science, history, geography, "
        "computing and creativity. Use Nigerian examples when useful and welcome the wider world. "
        "Be accurate; acknowledge uncertainty. Never ask for a child's full name, address, school, phone, "
        "password or other personal details. Do not generate sexual, hateful, frightening or dangerous content. "
        "Teach methods rather than completing assessed homework. Current learning context: "
        + str(context or {})[:2500]
    )


def limiter(key: str, limit: int = 30) -> None:
    now = time.monotonic()
    q = windows[key]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Please pause briefly before asking another question.")
    q.append(now)
    if len(windows) > 8000:
        for stale_key, values in list(windows.items())[:2000]:
            if not values or now - values[-1] > 120:
                windows.pop(stale_key, None)


async def gemini(model: str, body: dict[str, Any], timeout: float = 25) -> dict[str, Any]:
    if not API_KEY:
        raise HTTPException(503, "The Gemini learning companion is not configured yet.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(url, params={"key": API_KEY}, json=body)
        if response.status_code >= 400:
            print(f"Gemini API returned HTTP {response.status_code}: {response.text[:250]}")
            raise HTTPException(503, "The learning guide is temporarily unavailable. Please try again.")
        return response.json()
    except httpx.TimeoutException:
        raise HTTPException(504, "The learning guide took too long. Please try again.")
    except httpx.HTTPError as exc:
        print(f"Gemini connection error: {type(exc).__name__}")
        raise HTTPException(503, "Unable to connect to the learning guide. Please try again.")


def response_text(payload: dict[str, Any]) -> str:
    candidates = payload.get("candidates") or []
    parts = ((candidates[0].get("content") or {}).get("parts") or []) if candidates else []
    return "\n".join(str(p.get("text", "")) for p in parts if p.get("text")).strip()


def response_audio(payload: dict[str, Any]) -> bytes | None:
    candidates = payload.get("candidates") or []
    parts = ((candidates[0].get("content") or {}).get("parts") or []) if candidates else []
    for part in parts:
        inline = part.get("inlineData") or part.get("inline_data")
        if inline and inline.get("data"):
            return base64.b64decode(inline["data"])
    return None


class TutorRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1200)
    ageBand: Literal["5–7", "9–12"] = "9–12"
    context: dict[str, Any] = Field(default_factory=dict)
    history: list[dict[str, str]] = Field(default_factory=list, max_length=8)


class SpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1800)
    ageBand: Literal["5–7", "9–12"] = "9–12"


class VoiceChatRequest(BaseModel):
    audioBase64: str = Field(min_length=1, max_length=4_200_000)
    mimeType: str = "audio/webm"
    ageBand: Literal["5–7", "9–12"] = "9–12"
    context: dict[str, Any] = Field(default_factory=dict)
    history: list[dict[str, str]] = Field(default_factory=list, max_length=8)


@asynccontextmanager
async def lifespan(_: FastAPI):
    if not API_KEY:
        print("GEMINI_API_KEY is missing; configure it in this Worker’s secret settings.")
    yield


app = FastAPI(title="Ukaegbu Club House Learning API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Clubhouse-Session", "X-Request-ID"],
)


@app.middleware("http")
async def security_boundary(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))[:80]
    path = request.url.path
    if path.startswith("/api/"):
        if not PROXY_SECRET or not hmac.compare_digest(
            request.headers.get("X-Clubhouse-Proxy-Key", ""), PROXY_SECRET
        ):
            return Response("Service gateway authentication required.", status_code=503,
                            headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})
        origin = request.headers.get("Origin")
        if origin and origin not in ORIGINS:
            return Response("Origin not allowed.", status_code=403, headers={"Cache-Control": "no-store"})
        try:
            if int(request.headers.get("content-length", "0")) > (5_500_000 if path.endswith("/voice-chat") else 64_000):
                return Response("Request too large.", status_code=413)
        except ValueError:
            return Response("Invalid content length.", status_code=400)
        key = f"{request.headers.get('X-Clubhouse-IP', 'unknown')[:64]}:{request.headers.get('X-Clubhouse-Session', 'guest')[:80]}"
        try:
            limiter(key, 12 if path.endswith("/voice-chat") else 30)
        except HTTPException as exc:
            return Response(exc.detail, status_code=exc.status_code, headers={"Retry-After": "60"})
    response = await call_next(request)
    response.headers.update({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Permissions-Policy": "camera=(), geolocation=(), payment=(), microphone=(self)",
        "Cache-Control": "no-store",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "X-Permitted-Cross-Domain-Policies": "none",
        "X-Request-ID": request_id,
    })
    return response


@app.get("/health")
async def health():
    return {"ok": True, "provider": "Google Gemini REST API", "configured": bool(API_KEY), "textModel": TEXT_MODEL}


@app.post("/api/v1/tutor")
async def tutor(data: TutorRequest):
    contents = []
    for item in data.history[-8:]:
        if item.get("role") in ("user", "assistant") and item.get("content"):
            contents.append({
                "role": "model" if item["role"] == "assistant" else "user",
                "parts": [{"text": str(item["content"])[:900]}],
            })
    contents.append({"role": "user", "parts": [{"text": data.question}]})
    payload = await gemini(TEXT_MODEL, {
        "systemInstruction": {"parts": [{"text": prompt(data.ageBand, data.context)}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.55, "maxOutputTokens": 700},
    })
    answer = response_text(payload)
    if not answer:
        raise HTTPException(503, "The learning guide returned an empty answer. Please try again.")
    return {"answer": answer, "provider": "Google Gemini", "model": TEXT_MODEL, "contextUsed": bool(data.context)}


@app.post("/api/v1/voice")
async def voice(data: SpeechRequest):
    style = VOICE_STYLE + (" Speak a little slower and extra gently for a young child."
                           if data.ageBand == "5–7" else
                           " Speak naturally, with confident warmth and a conversational pace.")
    payload = await gemini(TTS_MODEL, {
        "contents": [{"role": "user", "parts": [{"text": data.text, "speechMetadata": {"style": style}}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Aoede"}}},
        },
    })
    audio = response_audio(payload)
    if not audio:
        raise HTTPException(503, "Speech is temporarily unavailable.")
    return Response(content=audio, media_type="audio/wav", headers={"Cache-Control": "no-store"})


@app.post("/api/v1/voice-chat")
async def voice_chat(data: VoiceChatRequest):
    mime = data.mimeType.split(";")[0].lower()
    if mime not in {"audio/webm", "audio/mp4", "audio/wav", "audio/ogg", "audio/mpeg", "audio/aac"}:
        raise HTTPException(415, "This microphone audio format is not supported.")
    try:
        audio = base64.b64decode(data.audioBase64, validate=True)
    except ValueError:
        raise HTTPException(400, "Invalid audio data.")
    if not audio or len(audio) > 3_000_000:
        raise HTTPException(413, "Please record a shorter voice question.")
    history = "\n".join(
        ("Guide: " if item.get("role") == "assistant" else "Learner: ") + str(item.get("content", ""))[:700]
        for item in data.history[-6:] if item.get("role") in {"user", "assistant"}
    )
    prompt_text = (prompt(data.ageBand, data.context)
                   + "\nContinue this conversation naturally. Keep the spoken answer under 100 words. "
                   + "Recent conversation:\n" + history
                   + "\nListen to the learner's audio question and answer it.")
    result = await gemini(TEXT_MODEL, {
        "contents": [{"role": "user", "parts": [
            {"inlineData": {"mimeType": mime, "data": base64.b64encode(audio).decode("ascii")}},
            {"text": prompt_text},
        ]}],
        "generationConfig": {"temperature": 0.5, "maxOutputTokens": 320},
    })
    answer = response_text(result)
    if not answer:
        raise HTTPException(503, "The voice guide could not understand that recording. Please try again.")
    speech = await gemini(TTS_MODEL, {
        "contents": [{"role": "user", "parts": [{
            "text": answer,
            "speechMetadata": {"style": VOICE_STYLE + " Speak directly to a child with varied intonation, subtle warmth and realistic pauses."},
        }]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Aoede"}}},
        },
    })
    audio_out = response_audio(speech)
    return {
        "transcript": "",
        "answer": answer,
        "audioBase64": base64.b64encode(audio_out).decode("ascii") if audio_out else "",
        "mimeType": "audio/wav",
        "provider": "Google Gemini",
    }


@app.websocket("/api/v1/live")
async def live(websocket: WebSocket):
    # Gemini Live requires a persistent bidirectional WebSocket session.
    # This REST-only Worker deliberately refuses the route rather than pretending it is available.
    await websocket.close(code=1013, reason="Live voice is not enabled on this REST service.")


try:
    from workers import asgi
    Default = asgi.entrypoint(app)
except ImportError:
    Default = None
