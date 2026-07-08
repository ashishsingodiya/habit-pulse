import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useHabits } from "./_layout";
import { scheduleTestNotification } from "../lib/notifications";

const WEEKDAYS_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function HabitDetail() {
  const { getHabitById, deleteHabit } = useHabits();
  const router = useRouter();
  const { habitId } = useLocalSearchParams<{ habitId: string }>();

  const habit = habitId ? getHabitById(habitId) : undefined;

  if (!habit) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Habit not found.</Text>
        <Pressable style={styles.errorButton} onPress={() => router.replace("/")}>
          <Text style={styles.errorButtonText}>Go Home</Text>
        </Pressable>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      "Delete Habit",
      `Are you sure you want to delete "${habit.name}"? This will cancel all its scheduled notifications.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteHabit(habit.id);
            router.replace("/");
          },
        },
      ]
    );
  };

  const handleTestReminder = async () => {
    try {
      await scheduleTestNotification(habit.name, habit.id);
      Alert.alert(
        "Scheduled",
        "A test reminder specifically for this habit will arrive in 5 seconds. Tap it to test deep linking!"
      );
    } catch (error) {
      console.error("Test notification scheduling error:", error);
      Alert.alert("Error", "Failed to schedule test notification.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable onPress={() => router.replace("/")} hitSlop={15}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Habit Details
        </Text>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/edit",
              params: { habitId: habit.id },
            })
          }
          hitSlop={15}
        >
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.heroSection}>
          <View style={styles.emojiWrapper}>
            <Text style={styles.largeEmoji}>{habit.emoji || "✨"}</Text>
          </View>
          <Text style={styles.habitName}>{habit.name}</Text>
          
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>
              {habit.streak > 0 ? `🔥 ${habit.streak} day streak` : "✨ Start streak today"}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Schedule Details</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Time</Text>
            <Text style={styles.infoValue}>⏰ {habit.reminderTime}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Frequency</Text>
            <Text style={styles.infoValue}>
              {habit.frequency === "daily" ? "Daily" : "Weekly"}
            </Text>
          </View>

          {habit.frequency === "weekly" && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Active Days</Text>
              <Text style={styles.infoValue}>
                {habit.weekdays.map((d) => WEEKDAYS_FULL[d]).join(", ")}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Notification Diagnostics</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Completed</Text>
            <Text style={styles.infoValue}>
              {habit.lastCompletedDate ? `✅ ${habit.lastCompletedDate}` : "❌ Not completed yet"}
            </Text>
          </View>

          <View style={styles.diagnosticSection}>
            <Text style={styles.diagnosticLabel}>Scheduled Notification IDs ({habit.notificationIds.length}):</Text>
            {habit.notificationIds.length === 0 ? (
              <Text style={styles.diagnosticValueEmpty}>None scheduled</Text>
            ) : (
              habit.notificationIds.map((id, index) => (
                <Text key={id} style={styles.diagnosticValueId}>
                  [{index + 1}] {id}
                </Text>
              ))
            )}
          </View>
        </View>

        <Pressable
          style={styles.testReminderButton}
          onPress={handleTestReminder}
          android_ripple={{ color: "#7C3AED" }}
        >
          <Text style={styles.testReminderButtonText}>🔔 Test Deep Link (5s)</Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={handleDelete}
          android_ripple={{ color: "#7F1D1D" }}
        >
          <Text style={styles.deleteButtonText}>🗑️ Delete Habit</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#09090B",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: "#18181B",
  },
  headerTitle: {
    color: "#F4F4F5",
    fontSize: 18,
    fontWeight: "bold",
    maxWidth: "60%",
  },
  backText: {
    color: "#A855F7",
    fontSize: 16,
  },
  editText: {
    color: "#A855F7",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: "center",
    marginVertical: 24,
  },
  emojiWrapper: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "#18181B",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  largeEmoji: {
    fontSize: 54,
  },
  habitName: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#F4F4F5",
    textAlign: "center",
    marginBottom: 12,
  },
  streakBadge: {
    backgroundColor: "#27153D",
    borderColor: "#A855F7",
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  streakBadgeText: {
    color: "#D8B4FE",
    fontWeight: "600",
    fontSize: 14,
  },
  infoCard: {
    backgroundColor: "#18181B",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 20,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#F4F4F5",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderColor: "#27272A",
    paddingBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  infoLabel: {
    color: "#A1A1AA",
    fontSize: 14,
  },
  infoValue: {
    color: "#E4E4E7",
    fontSize: 14,
    fontWeight: "500",
  },
  diagnosticSection: {
    marginTop: 16,
    borderTopWidth: 1,
    borderColor: "#27272A",
    paddingTop: 12,
  },
  diagnosticLabel: {
    color: "#71717A",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  diagnosticValueEmpty: {
    color: "#71717A",
    fontSize: 13,
    fontStyle: "italic",
  },
  diagnosticValueId: {
    color: "#A1A1AA",
    fontSize: 12,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    marginTop: 4,
  },
  testReminderButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  testReminderButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  deleteButtonText: {
    color: "#EF4444",
    fontWeight: "bold",
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#09090B",
    padding: 20,
  },
  errorText: {
    color: "#F4F4F5",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  errorButton: {
    backgroundColor: "#A855F7",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  errorButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
