import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { isValidWindow, parseTime, type NightWindow } from "./nightWindow";

export const CHANNEL_ID = "night-reminder";

export type ReminderResult = "scheduled" | "denied" | "unsupported" | "failed";

/** Hour and minute of the daily reminder: the start of the user's window. */
export function reminderTime(window: NightWindow): { hour: number; minute: number } | null {
  if (!isValidWindow(window)) return null;
  const start = parseTime(window.start) as number;
  return { hour: Math.floor(start / 60), minute: start % 60 };
}

/** Show the reminder even if the app happens to be open. */
export function setUpNotificationHandler() {
  if (Platform.OS === "web") return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Replace any earlier reminder with one daily notification at the start of
 * the user's night window. Tapping it opens the app to the meditation list.
 * Notifications are phone-only, so web returns "unsupported".
 */
export async function scheduleNightReminder(window: NightWindow): Promise<ReminderResult> {
  if (Platform.OS === "web") return "unsupported";
  const time = reminderTime(window);
  if (time === null) return "failed";

  try {
    let { granted } = await Notifications.getPermissionsAsync();
    if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
    if (!granted) return "denied";

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Night reminder",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Can't sleep?",
        body: "Tap for a meditation instead of scrolling.",
        data: { screen: "list" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute,
        channelId: CHANNEL_ID,
      },
    });
    return "scheduled";
  } catch {
    return "failed";
  }
}

/** True when the notification the user tapped is our night reminder. */
export function isReminderTap(response: Notifications.NotificationResponse | null): boolean {
  return response?.notification.request.content.data?.screen === "list";
}
