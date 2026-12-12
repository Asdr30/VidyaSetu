import * as SQLite from "expo-sqlite";

export type Reminder = {
  id: number;
  title: string;
  category: string;
  dueAt: string;
  completed: boolean;
  notificationId: string | null;
};

export type PlannerEvent = {
  id: number;
  title: string;
  startAt: string;
  endAt: string;
  notes: string | null;
  remindBeforeMinutes: number;
  notificationId: string | null;
  createdAt: string;
};

export type ThemeMode = "light" | "dark" | "system";

export type AppPreferences = {
  displayName: string;
  themeMode: ThemeMode;
  hasCompletedOnboarding: boolean;
};

type ReminderRow = {
  id: number;
  title: string;
  category: string;
  due_at: string;
  completed: number;
  notification_id: string | null;
};

type PlannerEventRow = {
  id: number;
  title: string;
  start_at: string;
  end_at: string;
  notes: string | null;
  remind_before_minutes: number;
  notification_id: string | null;
  created_at: string;
};

let databasePromise: ReturnType<typeof SQLite.openDatabaseAsync> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync("vidya-seva.db");
  }

  return databasePromise;
}

function createDate(daysFromToday: number, hour: number, minute = 0) {
  const date = new Date();

  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hour, minute, 0, 0);

  return date.toISOString();
}

export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      due_at TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      notification_id TEXT
    );

    CREATE TABLE IF NOT EXISTS app_preferences (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      display_name TEXT NOT NULL DEFAULT 'Aarav',
      theme_mode TEXT NOT NULL DEFAULT 'system',
      has_completed_onboarding INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS planner_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      start_at TEXT NOT NULL,
      end_at TEXT NOT NULL,
      notes TEXT,
      remind_before_minutes INTEGER NOT NULL DEFAULT 10,
      notification_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_planner_events_start_at
    ON planner_events (start_at);
  `);

  await db.runAsync(
    "INSERT OR IGNORE INTO app_preferences (id, display_name, theme_mode) VALUES (1, ?, ?)",
    "Aarav",
    "system",
  );

  const columns = await db.getAllAsync<{ name: string }>("PRAGMA table_info(reminders)");
  if (!columns.some((column) => column.name === "notification_id")) {
    await db.execAsync("ALTER TABLE reminders ADD COLUMN notification_id TEXT");
  }

  const preferenceColumns = await db.getAllAsync<{ name: string }>("PRAGMA table_info(app_preferences)");
  if (!preferenceColumns.some((column) => column.name === "has_completed_onboarding")) {
    await db.execAsync("ALTER TABLE app_preferences ADD COLUMN has_completed_onboarding INTEGER NOT NULL DEFAULT 0");
  }

  const count = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) as total FROM reminders",
  );

  if ((count?.total ?? 0) === 0) {
    await db.runAsync(
      "INSERT INTO reminders (title, category, due_at) VALUES (?, ?, ?)",
      "Review database assignment",
      "Study",
      createDate(0, 18),
    );

    await db.runAsync(
      "INSERT INTO reminders (title, category, due_at) VALUES (?, ?, ?)",
      "Call Mom",
      "Personal",
      createDate(0, 20),
    );

    await db.runAsync(
      "INSERT INTO reminders (title, category, due_at) VALUES (?, ?, ?)",
      "Prepare project presentation",
      "Study",
      createDate(1, 10),
    );

    await db.runAsync(
      "INSERT INTO reminders (title, category, due_at) VALUES (?, ?, ?)",
      "Pay mobile bill",
      "Personal",
      createDate(4, 12),
    );
  }
}

export async function getAppPreferences(): Promise<AppPreferences> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ display_name: string; theme_mode: ThemeMode; has_completed_onboarding: number }>(
    "SELECT display_name, theme_mode, has_completed_onboarding FROM app_preferences WHERE id = 1",
  );

  return {
    displayName: row?.display_name || "Aarav",
    themeMode: row?.theme_mode === "light" || row?.theme_mode === "dark" || row?.theme_mode === "system"
      ? row.theme_mode
      : "system",
    hasCompletedOnboarding: Boolean(row?.has_completed_onboarding),
  };
}

export async function completeOnboarding(preferences: AppPreferences) {
  const db = await getDatabase();
  await db.runAsync(
    "UPDATE app_preferences SET display_name = ?, theme_mode = ?, has_completed_onboarding = 1 WHERE id = 1",
    preferences.displayName.trim() || "Friend",
    preferences.themeMode,
  );
}

export async function saveAppPreferences(preferences: AppPreferences) {
  const db = await getDatabase();

  await db.runAsync(
    "UPDATE app_preferences SET display_name = ?, theme_mode = ? WHERE id = 1",
    preferences.displayName.trim() || "Aarav",
    preferences.themeMode,
  );
}

export async function getReminders(): Promise<Reminder[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<ReminderRow>(
    "SELECT * FROM reminders ORDER BY due_at ASC",
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    dueAt: row.due_at,
    completed: Boolean(row.completed),
    notificationId: row.notification_id,
  }));
}

export async function getReminderById(id: number): Promise<Reminder | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ReminderRow>("SELECT * FROM reminders WHERE id = ?", id);

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    dueAt: row.due_at,
    completed: Boolean(row.completed),
    notificationId: row.notification_id,
  };
}

export async function addReminder(title: string, dueAt: string) {
  const db = await getDatabase();

  const result = await db.runAsync(
    "INSERT INTO reminders (title, category, due_at) VALUES (?, ?, ?)",
    title,
    "Quick task",
    dueAt,
  );

  return result.lastInsertRowId;
}

export async function updateReminderCompletion(
  id: number,
  completed: boolean,
) {
  const db = await getDatabase();

  await db.runAsync(
    "UPDATE reminders SET completed = ? WHERE id = ?",
    completed ? 1 : 0,
    id,
  );
}

export async function updateReminderDueAt(id: number, dueAt: string) {
  const db = await getDatabase();

  await db.runAsync("UPDATE reminders SET due_at = ? WHERE id = ?", dueAt, id);
}

export async function updateReminderNotificationId(id: number, notificationId: string | null) {
  const db = await getDatabase();

  await db.runAsync(
    "UPDATE reminders SET notification_id = ? WHERE id = ?",
    notificationId,
    id,
  );
}

function toPlannerEvent(row: PlannerEventRow): PlannerEvent {
  return {
    id: row.id,
    title: row.title,
    startAt: row.start_at,
    endAt: row.end_at,
    notes: row.notes,
    remindBeforeMinutes: row.remind_before_minutes,
    notificationId: row.notification_id,
    createdAt: row.created_at,
  };
}

function assertValidEventRange(startAt: string, endAt: string) {
  const startTime = new Date(startAt).getTime();
  const endTime = new Date(endAt).getTime();

  if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
    throw new Error("Event start and end times must be valid ISO date-time strings.");
  }

  if (endTime <= startTime) {
    throw new Error("An event must end after it starts.");
  }
}

export async function getPlannerEvents(): Promise<PlannerEvent[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PlannerEventRow>(
    "SELECT * FROM planner_events ORDER BY start_at ASC",
  );

  return rows.map(toPlannerEvent);
}

export async function getPlannerEventsForRange(startAt: string, endAt: string): Promise<PlannerEvent[]> {
  assertValidEventRange(startAt, endAt);
  const db = await getDatabase();
  const rows = await db.getAllAsync<PlannerEventRow>(
    `SELECT * FROM planner_events
     WHERE start_at < ? AND end_at > ?
     ORDER BY start_at ASC`,
    endAt,
    startAt,
  );

  return rows.map(toPlannerEvent);
}

export async function findEventConflicts(startAt: string, endAt: string, excludeEventId?: number) {
  assertValidEventRange(startAt, endAt);
  const db = await getDatabase();
  const rows = await db.getAllAsync<PlannerEventRow>(
    `SELECT * FROM planner_events
     WHERE start_at < ?
       AND end_at > ?
       AND (? IS NULL OR id != ?)
     ORDER BY start_at ASC`,
    endAt,
    startAt,
    excludeEventId ?? null,
    excludeEventId ?? null,
  );

  return rows.map(toPlannerEvent);
}

export async function addPlannerEvent(
  title: string,
  startAt: string,
  endAt: string,
  notes: string | null = null,
) {
  if (!title.trim()) throw new Error("An event needs a title.");
  assertValidEventRange(startAt, endAt);

  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO planner_events
      (title, start_at, end_at, notes, remind_before_minutes, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    title.trim(),
    startAt,
    endAt,
    notes?.trim() || null,
    10,
    new Date().toISOString(),
  );

  return result.lastInsertRowId;
}

export async function updatePlannerEventNotificationId(eventId: number, notificationId: string | null) {
  const db = await getDatabase();
  await db.runAsync(
    "UPDATE planner_events SET notification_id = ? WHERE id = ?",
    notificationId,
    eventId,
  );
}

export async function updatePlannerEvent(
  eventId: number,
  title: string,
  startAt: string,
  endAt: string,
  notes: string | null = null,
) {
  if (!title.trim()) throw new Error("An event needs a title.");
  assertValidEventRange(startAt, endAt);

  const db = await getDatabase();
  await db.runAsync(
    `UPDATE planner_events
     SET title = ?, start_at = ?, end_at = ?, notes = ?
     WHERE id = ?`,
    title.trim(),
    startAt,
    endAt,
    notes?.trim() || null,
    eventId,
  );
}

export async function deletePlannerEvent(eventId: number) {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM planner_events WHERE id = ?", eventId);
}
