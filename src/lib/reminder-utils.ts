import type { Reminder } from "@/lib/reminder-db";

export type ReminderGroup = "today" | "upcoming";

function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
}

export function groupActiveReminders(reminders: Reminder[]) {
  const todayStart = startOfDay(new Date());
  const activeReminders = reminders.filter((reminder) => !reminder.completed);

  return {
    todayReminders: activeReminders.filter(
      (reminder) => startOfDay(new Date(reminder.dueAt)) <= todayStart,
    ),
    upcomingReminders: activeReminders.filter(
      (reminder) => startOfDay(new Date(reminder.dueAt)) > todayStart,
    ),
    completedToday: reminders.filter(
      (reminder) =>
        reminder.completed && startOfDay(new Date(reminder.dueAt)) <= todayStart,
    ).length,
  };
}

export function formatDueTime(value: string) {
  const dueDate = new Date(value);
  const now = new Date();

  if (startOfDay(dueDate) === startOfDay(now)) {
    return dueDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  return dueDate.toLocaleDateString([], { day: "numeric", month: "short" });
}
