from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas.reminder import SuggestionRequest, SuggestionResponse
from app.services.gemini_service import (
    ReminderExtractionError,
    extract_reminder_suggestions,
)

app = FastAPI(
    title="Vidya Seva API",
    version="0.1.0",
    description="Backend for reminder extraction and future Google integrations.",
)

# Fine for local development. Tighten this before deployment.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "vidya-seva-api"}


@app.post("/api/reminder-suggestions", response_model=SuggestionResponse)
def create_reminder_suggestions(payload: SuggestionRequest):
    try:
        return extract_reminder_suggestions(
            text=payload.text,
            timezone=payload.timezone,
        )
    except ReminderExtractionError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error