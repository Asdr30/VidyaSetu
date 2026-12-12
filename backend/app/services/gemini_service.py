from datetime import datetime
from zoneinfo import ZoneInfo

from google import genai
from google.genai import types

from app.core.config import settings
from app.schemas.reminder import SuggestionResponse


class ReminderExtractionError(Exception):
    pass


def extract_reminder_suggestions(text: str, timezone: str) -> SuggestionResponse:
    if not settings.gemini_api_key:
        raise ReminderExtractionError(
            "GEMINI_API_KEY is missing. Add it to backend/.env."
        )

    try:
        now = datetime.now(ZoneInfo(timezone)).isoformat()

        prompt = f"""
You extract reminders from messy user text.

Current local time: {now}
User timezone: {timezone}

Rules:
- The user explicitly asked to create reminders. Extract every clear task.
- If the text contains multiple tasks, return one suggestion for each task.
- For this input, never return an empty suggestions list when at least one actionable task exists.
- Examples of actionable tasks: email someone, pay a bill/rent, prepare something, call someone, attend a meeting.
- Only set due_at when the text gives a reasonably clear date or time.
- Convert relative dates such as tomorrow and Thursday using the current local time.
- If no date/time is clear, set due_at to null.
- Never invent deadlines, names, or facts.
- Keep title short and action-oriented.
- Keep reason short and explain the source phrase.
- Return JSON only, following the supplied response schema.

User text:
{text}
""".strip()

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SuggestionResponse,
                temperature=0.2,
            ),
        )

        if not response.text:
            raise ReminderExtractionError("Gemini returned an empty response.")

        return SuggestionResponse.model_validate_json(response.text)

    except ReminderExtractionError:
        raise
    except Exception as error:
        raise ReminderExtractionError(
            f"Could not extract reminder suggestions: {error}"
        ) from error