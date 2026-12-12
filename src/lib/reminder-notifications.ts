import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

export type NotificationResult = {
  notificationId: string | null;
  reason: "scheduled" | "permission-denied" | "past-date" | "unsupported";
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function requestPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleReminderNotification(title: string, dueAt: string, reminderId: number): Promise<NotificationResult> {
  if (Platform.OS === "web") {
    return { notificationId: null, reason: "unsupported" };
  }

  if (new Date(dueAt).getTime() <= Date.now()) {
    return { notificationId: null, reason: "past-date" };
  }

  if (!(await requestPermission())) {
    return { notificationId: null, reason: "permission-denied" };
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Vidya Seva reminder",
      body: title,
      data: { route: "/reminders", reminderId },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(dueAt),
    },
  });

  return { notificationId, reason: "scheduled" };
}

export async function scheduleEventNotification(
  title: string,
  startAt: string,
  eventId: number,
  remindBeforeMinutes = 10,
): Promise<NotificationResult> {
  const notificationAt = new Date(startAt).getTime() - (remindBeforeMinutes * 60 * 1000);

  if (Number.isNaN(notificationAt)) {
    return { notificationId: null, reason: "past-date" };
  }

  if (Platform.OS === "web") {
    return { notificationId: null, reason: "unsupported" };
  }

  if (notificationAt <= Date.now()) {
    return { notificationId: null, reason: "past-date" };
  }

  if (!(await requestPermission())) {
    return { notificationId: null, reason: "permission-denied" };
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Event starts in 10 minutes",
      body: title,
      data: { route: "/planner", eventId },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(notificationAt),
    },
  });

  return { notificationId, reason: "scheduled" };
}

export async function cancelReminderNotification(notificationId: string | null | undefined) {
  if (notificationId && Platform.OS !== "web") {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
}
