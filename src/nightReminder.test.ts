// jest.mock runs before this file's variables exist, so build the mock inside it.
jest.mock("expo-notifications", () => ({
  __esModule: true,
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: "daily" },
}));

import { Platform } from "react-native";
import { isReminderTap, reminderTime, scheduleNightReminder } from "./nightReminder";

const mockNotifications = jest.requireMock("expo-notifications");

const window = { start: "23:30", end: "05:00" };

beforeEach(() => {
  jest.clearAllMocks();
  Platform.OS = "ios";
  mockNotifications.getPermissionsAsync.mockResolvedValue({ granted: true });
  mockNotifications.requestPermissionsAsync.mockResolvedValue({ granted: true });
});

describe("reminderTime", () => {
  it("is the start of the user's window", () => {
    expect(reminderTime(window)).toEqual({ hour: 23, minute: 30 });
    expect(reminderTime({ start: "01:05", end: "04:00" })).toEqual({ hour: 1, minute: 5 });
  });
  it("is null for an invalid window", () => {
    expect(reminderTime({ start: "nope", end: "04:00" })).toBeNull();
  });
});

describe("scheduleNightReminder", () => {
  it("replaces old reminders with one daily reminder at the window start", async () => {
    expect(await scheduleNightReminder(window)).toBe("scheduled");
    expect(mockNotifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: expect.objectContaining({ type: "daily", hour: 23, minute: 30 }),
      }),
    );
  });

  it("asks for permission and stops if it is denied", async () => {
    mockNotifications.getPermissionsAsync.mockResolvedValue({ granted: false });
    mockNotifications.requestPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await scheduleNightReminder(window)).toBe("denied");
    expect(mockNotifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("does nothing on web", async () => {
    Platform.OS = "web";
    expect(await scheduleNightReminder(window)).toBe("unsupported");
    expect(mockNotifications.getPermissionsAsync).not.toHaveBeenCalled();
  });

  it("reports failure instead of crashing", async () => {
    mockNotifications.scheduleNotificationAsync.mockRejectedValue(new Error("boom"));
    expect(await scheduleNightReminder(window)).toBe("failed");
  });
});

describe("isReminderTap", () => {
  it("recognises the night reminder", () => {
    const response = { notification: { request: { content: { data: { screen: "list" } } } } };
    expect(isReminderTap(response as never)).toBe(true);
    expect(isReminderTap(null)).toBe(false);
  });
});
