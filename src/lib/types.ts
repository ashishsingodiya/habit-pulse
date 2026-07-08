export interface Habit {
  id: string;
  name: string;
  emoji: string;
  reminderTime: string;
  frequency: "daily" | "weekly";
  weekdays: number[];
  streak: number;
  lastCompletedDate?: string;

  notificationIds: string[];
}
