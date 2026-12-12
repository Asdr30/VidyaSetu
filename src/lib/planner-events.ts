import {
  addPlannerEvent,
  findEventConflicts,
  type PlannerEvent,
  updatePlannerEventNotificationId,
} from "@/lib/reminder-db";
import {
  scheduleEventNotification,
  type NotificationResult,
} from "@/lib/reminder-notifications";

export type NewPlannerEvent = {
  title: string;
  startAt: string;
  endAt: string;
  notes?: string | null;
};

export type CreatePlannerEventResult = {
  eventId: number;
  conflicts: PlannerEvent[];
  notification: NotificationResult;
};

// The UI should call findEventConflicts first, show a warning, and only then
// call this function once the user chooses to keep or change the event.
export async function createPlannerEventWithReminder(
  input: NewPlannerEvent,
): Promise<CreatePlannerEventResult> {
  const conflicts = await findEventConflicts(input.startAt, input.endAt);
  const eventId = await addPlannerEvent(
    input.title,
    input.startAt,
    input.endAt,
    input.notes,
  );

  const notification = await scheduleEventNotification(
    input.title,
    input.startAt,
    eventId,
    10,
  );
  await updatePlannerEventNotificationId(eventId, notification.notificationId);

  return { eventId, conflicts, notification };
}
