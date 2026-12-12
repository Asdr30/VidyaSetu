export type ReminderSuggestion = {
  title: string;
  due_at: string | null;
  reason: string;
  confidence: number;
};

type SuggestionResponse = {
  suggestions: ReminderSuggestion[];
  source: "manual";
};

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");

export async function extractReminderSuggestions(text: string): Promise<ReminderSuggestion[]> {
  if (!apiBaseUrl) {
    throw new Error("Missing EXPO_PUBLIC_API_URL. Add your backend URL to the app .env file.");
  }

  const response = await fetch(`${apiBaseUrl}/api/reminder-suggestions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, timezone: "Asia/Kolkata" }),
  });

  const body = await response.json().catch(() => null) as SuggestionResponse | { detail?: string } | null;

  if (!response.ok) {
    const detail = body && "detail" in body ? body.detail : "The backend could not create suggestions.";
    throw new Error(detail || "The backend could not create suggestions.");
  }

  if (!body || !("suggestions" in body) || !Array.isArray(body.suggestions)) {
    throw new Error("The backend returned an unexpected response.");
  }

  return body.suggestions;
}
