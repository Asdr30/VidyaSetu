from typing import Literal

from pydantic import BaseModel, Field


class SuggestionRequest(BaseModel):
    text: str = Field(
        min_length=3,
        max_length=12_000,
        description="Messy text that may contain one or more reminder-worthy tasks.",
    )
    timezone: str = "Asia/Kolkata"


class ReminderSuggestion(BaseModel):
    title: str = Field(description="Short actionable reminder title.")
    due_at: str | None = Field(
        default=None,
        description="ISO-8601 date-time with timezone when clear, otherwise null.",
    )
    reason: str = Field(description="Why this was suggested.")
    confidence: float = Field(ge=0, le=1)


class SuggestionResponse(BaseModel):
    suggestions: list[ReminderSuggestion] = Field(default_factory=list)
    source: Literal["manual"] = "manual"