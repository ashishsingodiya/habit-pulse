import React, { createContext, useContext, useState, useEffect } from "react";
import { Stack, useRouter, useRootNavigationState } from "expo-router";
import * as Notifications from "expo-notifications";
import { View, ActivityIndicator } from "react-native";
import { Habit } from "../lib/types";
import { loadHabits, saveHabits, formatDate, getPreviousScheduledDate } from "../lib/storage";
import {
  registerForPushNotificationsAsync,
  scheduleHabitNotifications,
  cancelHabitNotifications,
} from "../lib/notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface HabitsContextType {
  habits: Habit[];
  isLoading: boolean;
  pushToken: string | null;
  permissionStatus: Notifications.PermissionStatus | null;
  permissionError: string | null;
  addHabit: (name: string, emoji: string, reminderTime: string, frequency: "daily" | "weekly", weekdays: number[]) => Promise<void>;
  updateHabit: (habit: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitCompletion: (id: string) => Promise<void>;
  refreshPermissionsAndToken: () => Promise<void>;
  getHabitById: (id: string) => Habit | undefined;
}

const HabitsContext = createContext<HabitsContextType | undefined>(undefined);

export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error("useHabits must be used within a HabitsProvider");
  }
  return context;
}

let pendingNotificationData: { screen: string; habitId: string } | null = null;

export default function RootLayout() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<Notifications.PermissionStatus | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    async function initHabits() {
      try {
        const loaded = await loadHabits();
        const todayStr = formatDate(new Date());

        const validated = loaded.map((habit) => {
          if (habit.streak > 0 && habit.lastCompletedDate) {
            const prevScheduledStr = getPreviousScheduledDate(habit);
            
            if (habit.lastCompletedDate !== todayStr && habit.lastCompletedDate !== prevScheduledStr) {
              return {
                ...habit,
                streak: 0,
              };
            }
          }
          return habit;
        });

        setHabits(validated);
        await saveHabits(validated);
      } catch (err) {
        console.error("Failed to load habits on mount:", err);
      } finally {
        setIsLoading(false);
      }
    }

    initHabits();
    refreshPermissionsAndToken();
  }, []);

  const refreshPermissionsAndToken = async () => {
    try {
      const result = await registerForPushNotificationsAsync();
      setPushToken(result.token);
      setPermissionStatus(result.status);
      setPermissionError(result.error || null);
    } catch (err: any) {
      setPermissionError(err?.message || String(err));
    }
  };

  useEffect(() => {
    if (!navigationState?.key) return;

    if (pendingNotificationData) {
      const { screen, habitId } = pendingNotificationData;
      pendingNotificationData = null;

      setTimeout(() => {
        router.push({
          pathname: screen as any,
          params: { habitId },
        });
      }, 150);
    }
  }, [navigationState?.key, router]);

  useEffect(() => {
    const tappedSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { screen?: string; habitId?: string } | null;
      if (data?.screen && data?.habitId) {
        if (navigationState?.key) {
          router.push({
            pathname: data.screen as any,
            params: { habitId: data.habitId },
          });
        } else {
          pendingNotificationData = { screen: data.screen, habitId: data.habitId };
        }
      }
    });

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        const data = response.notification.request.content.data as { screen?: string; habitId?: string } | null;
        if (data?.screen && data?.habitId) {
          if (navigationState?.key) {
            router.push({
              pathname: data.screen as any,
              params: { habitId: data.habitId },
            });
          } else {
            pendingNotificationData = { screen: data.screen, habitId: data.habitId };
          }
        }
      }
    });

    return () => {
      tappedSubscription.remove();
    };
  }, [navigationState?.key, router]);

  const addHabit = async (
    name: string,
    emoji: string,
    reminderTime: string,
    frequency: "daily" | "weekly",
    weekdays: number[]
  ) => {
    const newHabit: Habit = {
      id: Math.random().toString(36).substring(2, 11).toUpperCase(),
      name,
      emoji,
      reminderTime,
      frequency,
      weekdays,
      streak: 0,
      notificationIds: [],
    };

    const notificationIds = await scheduleHabitNotifications(newHabit);
    newHabit.notificationIds = notificationIds;

    const newHabits = [...habits, newHabit];
    setHabits(newHabits);
    await saveHabits(newHabits);
  };

  const updateHabit = async (updatedHabit: Habit) => {
    const existing = habits.find((h) => h.id === updatedHabit.id);
    if (!existing) return;

    await cancelHabitNotifications(existing.notificationIds);

    const newNotificationIds = await scheduleHabitNotifications(updatedHabit);
    const finalizedHabit = {
      ...updatedHabit,
      notificationIds: newNotificationIds,
    };

    const newHabits = habits.map((h) => (h.id === updatedHabit.id ? finalizedHabit : h));
    setHabits(newHabits);
    await saveHabits(newHabits);
  };

  const deleteHabit = async (id: string) => {
    const existing = habits.find((h) => h.id === id);
    if (!existing) return;

    await cancelHabitNotifications(existing.notificationIds);

    const newHabits = habits.filter((h) => h.id !== id);
    setHabits(newHabits);
    await saveHabits(newHabits);
  };

  const toggleHabitCompletion = async (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const todayStr = formatDate(new Date());
    const prevScheduledStr = getPreviousScheduledDate(habit);

    let newStreak = habit.streak;
    let newLastCompletedDate: string | undefined;

    if (habit.lastCompletedDate === todayStr) {
      newStreak = Math.max(0, habit.streak - 1);
      newLastCompletedDate = newStreak > 0 ? prevScheduledStr : undefined;
    } else {
      if (habit.lastCompletedDate === prevScheduledStr || habit.streak === 0) {
        newStreak = habit.streak + 1;
      } else {
        newStreak = 1;
      }
      newLastCompletedDate = todayStr;
    }

    const updatedHabit = {
      ...habit,
      streak: newStreak,
      lastCompletedDate: newLastCompletedDate,
    };

    const newHabits = habits.map((h) => (h.id === id ? updatedHabit : h));
    setHabits(newHabits);
    await saveHabits(newHabits);
  };

  const getHabitById = (id: string) => {
    return habits.find((h) => h.id === id);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#09090B" }}>
        <ActivityIndicator size="large" color="#A855F7" />
      </View>
    );
  }

  return (
    <HabitsContext.Provider
      value={{
        habits,
        isLoading,
        pushToken,
        permissionStatus,
        permissionError,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabitCompletion,
        refreshPermissionsAndToken,
        getHabitById,
      }}
    >
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#09090B" } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="create" options={{ presentation: "modal" }} />
        <Stack.Screen name="edit" options={{ presentation: "modal" }} />
        <Stack.Screen name="habit" />
      </Stack>
    </HabitsContext.Provider>
  );
}
