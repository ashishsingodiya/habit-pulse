import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { Habit } from "./types";

export interface PermissionResult {
  token: string | null;
  status: Notifications.PermissionStatus;
  error?: string;
}

export async function registerForPushNotificationsAsync(): Promise<PermissionResult> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("habit-reminders", {
      name: "Habit Reminders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#A855F7",
      sound: "default",
    });
  }

  if (!Device.isDevice) {
    console.log("Must use physical device for actual push notifications. Mocking token.");
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return {
      token: "SIMULATOR_MOCK_PUSH_TOKEN_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      status: finalStatus,
    };
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return {
      token: null,
      status: finalStatus,
    };
  }

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      console.warn("EAS Project ID not found in app.json. Fetching token might fail.");
      return {
        token: null,
        status: finalStatus,
        error: "EAS Project ID not found in configuration.",
      };
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    return {
      token: tokenData.data,
      status: finalStatus,
    };
  } catch (error: any) {
    console.error("Error fetching Expo push token:", error);
    return {
      token: null,
      status: finalStatus,
      error: error?.message || String(error),
    };
  }
}

export async function scheduleHabitNotifications(habit: Habit): Promise<string[]> {
  const [hourStr, minuteStr] = habit.reminderTime.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  if (isNaN(hour) || isNaN(minute)) {
    console.error("Invalid habit reminder time:", habit.reminderTime);
    return [];
  }

  const notificationIds: string[] = [];

  try {
    if (habit.frequency === "daily") {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${habit.emoji} Habit Reminder!`,
          body: `It's time for "${habit.name}". Stay consistent!`,
          sound: "default",
          data: {
            screen: "/habit",
            habitId: habit.id,
          },
        },
        trigger: {
          channelId: "habit-reminders",
          hour,
          minute,
          repeats: true,
        } as any,
      });
      notificationIds.push(id);
    } else if (habit.frequency === "weekly" && habit.weekdays.length > 0) {
      for (const jsWeekday of habit.weekdays) {
        const expoWeekday = jsWeekday + 1;

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: `${habit.emoji} Habit Reminder!`,
            body: `It's time for your scheduled habit: "${habit.name}"`,
            sound: "default",
            data: {
              screen: "/habit",
              habitId: habit.id,
            },
          },
          trigger: {
            channelId: "habit-reminders",
            weekday: expoWeekday,
            hour,
            minute,
            repeats: true,
          } as any,
        });
        notificationIds.push(id);
      }
    }
  } catch (error) {
    console.error(`Error scheduling notification for habit "${habit.name}":`, error);
  }

  return notificationIds;
}

export async function cancelHabitNotifications(notificationIds: string[]): Promise<void> {
  if (!notificationIds || notificationIds.length === 0) return;

  for (const id of notificationIds) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.warn(`Failed to cancel notification with ID ${id}:`, error);
    }
  }
}

export async function scheduleTestNotification(habitName?: string, habitId?: string): Promise<string> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "🔔 Test Reminder!",
        body: habitName ? `This is a test notification for "${habitName}".` : "Habit Pulse test notification works!",
        sound: "default",
        data: habitId ? { screen: "/habit", habitId } : { screen: "/" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
      } as any,
    });
    return id;
  } catch (error) {
    console.error("Failed to schedule test notification:", error);
    throw error;
  }
}
