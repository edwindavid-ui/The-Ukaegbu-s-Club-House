from __future__ import annotations
import asyncio, base64, hmac, os, time, uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Any, Literal
from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

API_KEY = os.getenv("GEMINI_API_KEY", "")
TEXT_MODEL = os.getenv("GEMINI_TEXT_MODEL", "gemini-3.8-flash")
LIVE_MODEL = os.getenv("GEMINI_LIVE_MODEL", "gemini-3.8-live")
TTS_MODEL = os.getenv("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
PROXY_SECRET = os.getenv("FASTAPI_PROXY_SECRET", "")
VOICE_STYLE = os.getenv("GEMINI_VOICE_STYLE", "A natural, lifelike, warm and expressive English-speaking learning companion. Relaxed human conversational rhythm, clear diction, subtle emotional warmth, natural pitch variation, gentle pauses and realistic intonation. Friendly and encouraging, never synthetic, robotic, sing-song or overexcited. Clear internationally understandable English with light Nigerian-English familiarity without caricature.")
ORIGINS = [v.strip() for v in os.getenv("ALLOWED_ORIGINS", "").split(",") if v.strip()]
MAX_LIVE = int(os.getenv("MAX_ACTIVE_LIVE_SESSIONS", "12"))
client = genai.Client(api_key=API_KEY, http_options={"api_version": "v1beta"}) if API_KEY else None
active_live = 0
windows: dict[str, deque[float]] = defaultdict(deque)

def prompt(age: str, context: dict[str, Any] | None = None) -> str:
    band = "5–7" if age == "5–7" else "9–12"
    style = ("Use warm, simple sentences, concrete examples and one idea at a time."
             if band == "5–7" else
             "Explain causes and effects, introduce useful vocabulary and invite evidence-based reasoning.")
    return ("You are the Club House Guide, a patient AI learning companion inside The Ukaegbu’s Club House. "
            f"The learner is aged {band}. {style} Adapt to the current lesson and conversation. "
            "Help with reading, word meanings, spelling, pronunciation, maths, science, history, geography, "
            "computing and creativity. Use Nigerian examples when useful and welcome the wider world. "
            "Be accurate; acknowledge uncertainty. Never ask for a child's full name, address, school, phone, "
            "password or other personal details. Do not generate sexual, hateful, frightening or dangerous content. "
            "Teach methods rather than completing assessed homework. Current learning context: " + str(context or {})[:2500])

def limiter(key: str, limit: int = 30) -> None:
    now = time.monotonic()
    q = windows[key]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Please pause briefly before asking another question.")
    q.append(now)
    if len(windows) > 8000:
        stale = [k for k, values in list(windows.items())[:2000] if not values or now - values[-1] > 120]
        for stale_key in stale:
            windows.pop(stale_key, None)

def normalize_audio(raw: bytes, mime_type: str | None) -> bytes:
    mime = (mime_type or "").lower()
    if "wav" in mime or "wave" in mime:
        return raw
    import re, struct
    match = re.search(r"rate=(\d+)", mime)
    sample_rate = int(match.group(1)) if match else 24000
    channels, bits = 1, 16
    byte_rate = sample_rate * channels * bits // 8
    block_align = channels * bits // 8
    header = struct.pack("<4sI4s4sIHHIIHH4sI", b"RIFF", 36 + len(raw), b"WAVE", b"fmt ", 16, 1, channels, sample_rate, byte_rate, block_align, bits, b"data", len(raw))
    return header + raw

def require_client():
    if client is None:
        raise HTTPException(503, "The Gemini learning companion is not configured yet.")
    return client

class TutorRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1200)
    ageBand: Literal["5–7", "9–12"] = "9–12"
    context: dict[str, Any] = Field(default_factory=dict)
    history: list[dict[str, str]] = Field(default_factory=list, max_length=8)

class SpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1800)
    ageBand: Literal["5–7", "9–12"] = "9–12"

@asynccontextmanager
async def lifespan(_: FastAPI):
    if not API_KEY:
        print("GEMINI_API_KEY is missing; configure it in the hosting provider's secret settings.")
    yield

app = FastAPI(title="Ukaegbu Club House Learning API", version="1.0.0", lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "X-Clubhouse-Session", "X-Request-ID"])

@app.middleware("http")
async def security_boundary(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))[:80]
    path = request.url.path
    if path.startswith("/api/"):
        if not PROXY_SECRET or not hmac.compare_digest(request.headers.get("X-Clubhouse-Proxy-Key", ""), PROXY_SECRET):
            return Response("Service gateway authentication required.", status_code=503, headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})
        origin = request.headers.get("Origin")
        if origin and origin not in ORIGINS:
            return Response("Origin not allowed.", status_code=403, headers={"Cache-Control": "no-store"})
        limit = 5_500_000 if path.endswith("/voice-chat") else 64_000
        try:
            if int(request.headers.get("content-length", "0")) > limit:
                return Response("Request too large.", status_code=413)
        except ValueError:
            return Response("Invalid content length.", status_code=400)
        ip = request.headers.get("X-Clubhouse-IP", "unknown")[:64]
        session = request.headers.get("X-Clubhouse-Session", "guest")[:80]
        try:
            limiter(f"{ip}:{session}", 12 if path.endswith("/voice-chat") else 30)
        except HTTPException as exc:
            return Response(exc.detail, status_code=exc.status_code, headers={"Retry-After": "60"})
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Permissions-Policy"] = "camera=(), geolocation=(), payment=(), microphone=(self)"
    response.headers["Cache-Control"] = "no-store"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["X-Permitted-Cross-Domain-Policies"] = "none"
    response.headers["X-Request-ID"] = request_id
    return response


@app.get("/health")
async def health():
    return {"ok": True, "provider": "Google Gemini", "configured": client is not None, "textModel": TEXT_MODEL, "liveModel": LIVE_MODEL, "activeLiveSessions": active_live}

@app.post("/api/v1/tutor")
async def tutor(data: TutorRequest, request: Request):
    sdk = require_client()
    history = [{"role": "model" if x.get("role") == "assistant" else "user", "parts": [{"text": str(x.get("content", ""))[:900]}]} for x in data.history[-8:] if x.get("role") in ("user", "assistant") and x.get("content")]
    try:
        result = await asyncio.wait_for(sdk.aio.models.generate_content(model=TEXT_MODEL, contents=history + [{"role": "user", "parts": [{"text": data.question}]}], config=types.GenerateContentConfig(system_instruction=prompt(data.ageBand, data.context), temperature=0.55, max_output_tokens=700)), timeout=25)
        answer = (result.text or "").strip()
        if not answer:
            raise RuntimeError("Empty Gemini response")
        return {"answer": answer, "provider": "Google Gemini", "model": TEXT_MODEL, "contextUsed": bool(data.context)}
    except asyncio.TimeoutError:
        raise HTTPException(504, "The learning guide took too long. Please try again.")
    except HTTPException:
        raise
    except Exception as exc:
        print(f"Gemini tutor error: {type(exc).__name__}: {str(exc)[:180]}")
        raise HTTPException(503, "The learning guide is taking a short break. Please try again.")

@app.post("/api/v1/voice")
async def voice(data: SpeechRequest):
    sdk = require_client()
    try:
        result = await asyncio.wait_for(
            sdk.aio.models.generate_content(
                model=TTS_MODEL,
                contents=[{"role": "user", "parts": [{"text": data.text, "speech_metadata": {"style": VOICE_STYLE + (" Speak a little slower and extra gently for a young child." if data.ageBand == "5–7" else " Speak naturally, with confident warmth and a conversational pace.")}}]}],
                config={
                    "response_modalities": ["AUDIO"],
                    "speech_config": {"voice_config": {"voice": "Aoede"}},
                    "http_options": {"extra_body": {"generationConfig": {"responseFormat": [{"audio": {"mimeType": "AUDIO_WAV", "sampleRate": 48000}}]}}},
                },
            ),
            timeout=25,
        )
        audio_part = next((p.inline_data for p in (result.candidates[0].content.parts if result.candidates else []) if getattr(p, "inline_data", None)), None)
        audio = normalize_audio(audio_part.data, audio_part.mime_type) if audio_part else None
        if not audio:
            raise RuntimeError("No audio generated")
        return Response(content=audio, media_type="audio/wav", headers={"Cache-Control": "no-store"})
    except asyncio.TimeoutError:
        raise HTTPException(504, "Speech generation took too long.")
    except HTTPException:
        raise
    except Exception as exc:
        print(f"Gemini TTS error: {type(exc).__name__}: {str(exc)[:180]}")
        raise HTTPException(503, "Speech is temporarily unavailable.")

class VoiceChatRequest(BaseModel):
    audioBase64: str = Field(min_length=1, max_length=4_200_000)
    mimeType: str = "audio/webm"
    ageBand: Literal["5–7", "9–12"] = "9–12"
    context: dict[str, Any] = Field(default_factory=dict)
    history: list[dict[str, str]] = Field(default_factory=list, max_length=8)

@app.post("/api/v1/voice-chat")
async def voice_chat(data: VoiceChatRequest, request: Request):
    sdk = require_client()
    mime = data.mimeType.split(";")[0].lower()
    if mime not in {"audio/webm", "audio/mp4", "audio/wav", "audio/ogg", "audio/mpeg", "audio/aac"}:
        raise HTTPException(415, "This microphone audio format is not supported.")
    try:
        audio = base64.b64decode(data.audioBase64, validate=True)
        if not audio or len(audio) > 3_000_000:
            raise HTTPException(413, "Please record a shorter voice question.")
        history_text = "\n".join(
            ("Guide: " if item.get("role") == "assistant" else "Learner: ") + str(item.get("content", ""))[:700]
            for item in data.history[-6:] if item.get("role") in {"user", "assistant"}
        )
        prompt_text = prompt(data.ageBand, data.context) + "\nContinue this conversation naturally. Keep the spoken answer under 100 words. Recent conversation:\n" + history_text + "\nListen to the learner's audio question and answer it."
        result = await asyncio.wait_for(
            sdk.aio.models.generate_content(
                model=TEXT_MODEL,
                contents=[types.Part.from_bytes(data=audio, mime_type=mime), prompt_text],
                config=types.GenerateContentConfig(temperature=0.5, max_output_tokens=320),
            ),
            timeout=25,
        )
        answer = (result.text or "").strip()
        if not answer:
            raise RuntimeError("Gemini did not understand the voice question.")
        speech = await asyncio.wait_for(
            sdk.aio.models.generate_content(
                model=TTS_MODEL,
                contents=[{"role": "user", "parts": [{"text": answer, "speech_metadata": {"style": VOICE_STYLE + " Speak directly to a child with varied intonation, subtle warmth and realistic pauses; do not sound like a narrator reading a script."}}]}],
                config={
                    "response_modalities": ["AUDIO"],
                    "speech_config": {"voice_config": {"voice": "Aoede"}},
                    "http_options": {"extra_body": {"generationConfig": {"responseFormat": [{"audio": {"mimeType": "AUDIO_WAV", "sampleRate": 48000}}]}}},
                },
            ),
            timeout=25,
        )
        audio_part = next((p.inline_data for p in (speech.candidates[0].content.parts if speech.candidates else []) if getattr(p, "inline_data", None)), None)
        audio_out = normalize_audio(audio_part.data, audio_part.mime_type) if audio_part else None
        return {"transcript": "", "answer": answer, "audioBase64": base64.b64encode(audio_out).decode("ascii") if audio_out else "", "mimeType": "audio/wav", "provider": "Google Gemini"}
    except asyncio.TimeoutError:
        raise HTTPException(504, "The voice guide took too long to respond.")
    except HTTPException:
        raise
    except Exception as exc:
        print(f"Gemini voice-chat error: {type(exc).__name__}: {str(exc)[:180]}")
        raise HTTPException(503, "The voice conversation is temporarily unavailable.")

@app.websocket("/api/v1/live")
async def live(websocket: WebSocket):
    global active_live
    origin = websocket.headers.get("Origin")
    proxy_key = websocket.headers.get("X-Clubhouse-Proxy-Key", "")
    if not PROXY_SECRET or not hmac.compare_digest(proxy_key, PROXY_SECRET) or (origin and origin not in ORIGINS):
        await websocket.close(code=1008)
        return
    await websocket.accept()
    if client is None or active_live >= MAX_LIVE:
        await websocket.send_json({"type": "error", "message": "The live voice room is unavailable. Please try again shortly."})
        await websocket.close(code=1013 if client else 1011)
        return
    active_live += 1
    age = websocket.query_params.get("ageBand", "9–12")
    context = {"lesson": websocket.query_params.get("lesson", "General learning")[:180]}
    try:
        config = types.LiveConnectConfig(response_modalities=["AUDIO"], system_instruction=prompt(age, context) + " Speak in a natural, human conversational style with clear articulation, gentle warmth, expressive but calm intonation, natural pauses and a friendly broadly understandable Nigerian-English accent. Do not sound robotic or like an exaggerated cartoon narrator.", speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Aoede"))), input_audio_transcription=types.AudioTranscriptionConfig(), output_audio_transcription=types.AudioTranscriptionConfig())
        async with client.aio.live.connect(model=LIVE_MODEL, config=config) as session:
            session_started = time.monotonic()
            audio_bytes_received = 0
            await websocket.send_json({"type": "ready", "provider": "Google Gemini Live"})
            async def send_input():
                nonlocal audio_bytes_received
                while True:
                    msg = await asyncio.wait_for(websocket.receive_json(), timeout=45)
                    if time.monotonic() - session_started > 600:
                        await websocket.send_json({"type": "error", "message": "This live session has reached its 10-minute limit. Please start a new one."})
                        await websocket.close(code=1008)
                        return
                    if msg.get("type") == "audio":
                        encoded = str(msg.get("data", ""))
                        if len(encoded) > 128000:
                            await websocket.send_json({"type": "error", "message": "Audio packet too large."})
                            continue
                        chunk = base64.b64decode(encoded, validate=True)
                        if len(chunk) > 96000:
                            await websocket.send_json({"type": "error", "message": "Audio chunk too large."})
                            continue
                        audio_bytes_received += len(chunk)
                        if audio_bytes_received > 16_000_000:
                            await websocket.send_json({"type": "error", "message": "The live voice session has reached its audio limit."})
                            await websocket.close(code=1008)
                            return
                        await session.send_realtime_input(audio=types.Blob(data=chunk, mime_type="audio/pcm;rate=16000"))
                    elif msg.get("type") == "text":
                        text = str(msg.get("text", ""))[:1200]
                        if text:
                            await session.send_realtime_input(text=text)
                    elif msg.get("type") == "end":
                        await session.send_realtime_input(audio_stream_end=True)
                        return
            async def receive_output():
                async for event in session.receive():
                    part = getattr(event, "server_content", None)
                    if not part:
                        continue
                    it = getattr(part, "input_transcription", None)
                    ot = getattr(part, "output_transcription", None)
                    if it and getattr(it, "text", None):
                        await websocket.send_json({"type": "transcript", "role": "user", "text": it.text})
                    if ot and getattr(ot, "text", None):
                        await websocket.send_json({"type": "transcript", "role": "assistant", "text": ot.text})
                    turn = getattr(part, "model_turn", None)
                    if turn:
                        for item in turn.parts or []:
                            inline = getattr(item, "inline_data", None)
                            if inline and inline.data:
                                await websocket.send_json({"type": "audio", "mimeType": getattr(inline, "mime_type", "audio/pcm;rate=24000"), "data": base64.b64encode(inline.data).decode("ascii")})
                    if getattr(part, "turn_complete", False):
                        await websocket.send_json({"type": "turn_complete"})
                    if getattr(part, "interrupted", False):
                        await websocket.send_json({"type": "interrupted"})
            sender = asyncio.create_task(send_input())
            receiver = asyncio.create_task(receive_output())
            done, pending = await asyncio.wait({sender, receiver}, return_when=asyncio.FIRST_COMPLETED)
            for task in pending:
                task.cancel()
            for task in done:
                error = task.exception()
                if error:
                    raise error
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        print(f"Gemini Live error: {type(exc).__name__}: {str(exc)[:180]}")
        try:
            await websocket.send_json({"type": "error", "message": "The live voice connection ended. Please reconnect."})
        except Exception:
            pass
    finally:
        active_live = max(0, active_live - 1)
        try:
            await websocket.close()
        except Exception:
            pass

# Cloudflare Python Workers ASGI entrypoint; local Uvicorn remains supported.
try:
    from workers import asgi
    Default = asgi.entrypoint(app)
except ImportError:
    Default = None
