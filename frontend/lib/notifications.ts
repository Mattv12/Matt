import * as Notifications from "expo-notifications";

import type { Task } from "../types/api";

const reminderType = "task-reminder";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

async function ensurePermissions() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function nextReminder(task: Task) {
  if (!task.reminder_at || task.status === "completed") {
    return null;
  }

  const parsed = new Date(task.reminder_at);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  if (parsed.getTime() <= Date.now()) {
    return null;
  }

  return parsed;
}

export async function syncTaskNotifications(tasks: Task[]) {
  const permissionGranted = await ensurePermissions();
  if (!permissionGranted) {
    return;
  }

  const existing = await Notifications.getAllScheduledNotificationsAsync();
  const reminderNotifications = existing.filter(
    (notification) => notification.content.data?.type === reminderType
  );

  await Promise.all(
    reminderNotifications.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier)
    )
  );

  for (const task of tasks) {
    const reminderDate = nextReminder(task);
    if (!reminderDate) {
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time for ${task.title}`,
        body: task.description || "You asked Matt's Life to remind you about this.",
        data: {
          type: reminderType,
          href: `/tasks/${task.id}`
        }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate
      }
    });
  }
}
