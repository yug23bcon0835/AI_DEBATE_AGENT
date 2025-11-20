import os
import re
from typing import List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from debate.service import run_debate

app = FastAPI(title="AI Debate API", version="0.1.0")

_allowed_origins_env = os.getenv("CORS_ALLOW_ORIGINS", "*")
if _allowed_origins_env == "*":
    _allowed_origins = ["*"]
else:
    _allowed_origins = [origin.strip() for origin in _allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=_allowed_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class DebatePayload(BaseModel):
    topic: str = Field(..., min_length=5, description="Debate topic provided by the user")
    thread_id: str | None = Field(default=None, description="Optional thread identifier for persistence")


class VerdictResponse(BaseModel):
    winner: str
    reasoning: str
    keyPoints: List[str]


class DebateResponse(BaseModel):
    threadId: str
    topic: str
    proStance: str
    conStance: str
    proArguments: List[str]
    conArguments: List[str]
    proRebuttals: List[str]
    conRebuttals: List[str]
    verdict: VerdictResponse
    finalMarkdown: str


def _split_points(text: str) -> List[str]:
    if not text:
        return []

    sanitized = text.strip()
    if not sanitized:
        return []

    bullet_matches = re.findall(r"(?:^|\n)[\-\*•\d\.)]+\s*(.+)", sanitized)
    cleaned_bullets = [re.sub(r"\s+", " ", match).strip() for match in bullet_matches if match.strip()]
    if cleaned_bullets:
        return cleaned_bullets

    paragraphs = [re.sub(r"\s+", " ", part).strip() for part in re.split(r"\n{2,}", sanitized) if part.strip()]
    if paragraphs:
        return paragraphs

    return [re.sub(r"\s+", " ", sanitized)]


def _parse_verdict(text: str) -> VerdictResponse:
    if not text:
        return VerdictResponse(winner="tie", reasoning="", keyPoints=[])

    winner = "tie"
    winner_match = re.search(r"winner\s*:\s*([A-Za-z]+)", text, re.IGNORECASE)
    if winner_match:
        label = winner_match.group(1).strip().upper()
        if label.startswith("A"):
            winner = "pro"
        elif label.startswith("B"):
            winner = "con"
        else:
            winner = "tie"

    sections = re.split(r"reasons\s*:\s*", text, flags=re.IGNORECASE)
    key_points: List[str] = []
    if len(sections) > 1:
        reasons_block = sections[1]
        key_points = _split_points(reasons_block)

    if not key_points:
        key_points = _split_points(text)

    reasoning = " ".join(key_points).strip()
    return VerdictResponse(winner=winner, reasoning=reasoning, keyPoints=key_points)


def _build_response(state: dict) -> DebateResponse:
    verdict = _parse_verdict(state.get("verdict", ""))
    return DebateResponse(
        threadId=state.get("thread_id", ""),
        topic=state.get("topic", ""),
        proStance=state.get("stance_a", ""),
        conStance=state.get("stance_b", ""),
        proArguments=_split_points(state.get("argument_a", "")),
        conArguments=_split_points(state.get("argument_b", "")),
        proRebuttals=_split_points(state.get("rebuttals_a", "")),
        conRebuttals=_split_points(state.get("rebuttals_b", "")),
        verdict=verdict,
        finalMarkdown=state.get("final_markdown", ""),
    )


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/debate", response_model=DebateResponse)
def create_debate(payload: DebatePayload):
    try:
        state = run_debate(payload.topic, thread_id=payload.thread_id)
        return _build_response(state)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=500, detail="Failed to generate debate") from exc
