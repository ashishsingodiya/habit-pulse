import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit } from "./types";

const HABITS_STORAGE_KEY = "@habit_pulse:habits";

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function loadHabits(): Promise<Habit[]> {
  try {
    const raw = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Habit[];
  } catch (error) {
    console.error("Error loading habits from AsyncStorage:", error);
    return [];
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
  } catch (error) {
    console.error("Error saving habits to AsyncStorage:", error);
  }
}

export function getPreviousScheduledDate(habit: Habit, referenceDate: Date = new Date()): string {
  if (habit.frequency === "daily") {
    const yesterday = new Date(referenceDate);
    yesterday.setDate(yesterday.getDate() - 1);
    return formatDate(yesterday);
  }

  const weekdays = habit.weekdays || [];
  if (weekdays.length === 0) return "";

  const curr = new Date(referenceDate);
  for (let i = 1; i <= 7; i++) {
    curr.setDate(curr.getDate() - 1);
    if (weekdays.includes(curr.getDay())) {
      return formatDate(curr);
    }
  }
  return "";
}

export function isScheduledToday(habit: Habit, referenceDate: Date = new Date()): boolean {
  if (habit.frequency === "daily") return true;
  const weekdays = habit.weekdays || [];
  return weekdays.includes(referenceDate.getDay());
}
