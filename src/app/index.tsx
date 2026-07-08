import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { StatusBar } from "expo-status-bar";
import { useHabits } from "./_layout";
import { formatDate, isScheduledToday } from "../lib/storage";
import { scheduleTestNotification } from "../lib/notifications";

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Index() {
  const {
    habits,
    pushToken,
    permissionStatus,
    permissionError,
    toggleHabitCompletion,
  } = useHabits();

  const router = useRouter();
  const todayStr = formatDate(new Date());

  const handleCopyToken = async () => {
    if (!pushToken) return;
    await Clipboard.setStringAsync(pushToken);
    Alert.alert("Success", "Expo Push Token copied to clipboard!");
  };

  const handleOpenSettings = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("app-settings:");
    } else {
      Linking.openSettings();
    }
  };

  const handleTestNotification = async () => {
    try {
      await scheduleTestNotification();
      Alert.alert(
        "Scheduled",
        "A test notification will arrive in 5 seconds. Close the app or stay inside to see it!"
      );
    } catch (error) {
      console.error("Test notification scheduling error:", error);
      Alert.alert("Error", "Failed to schedule test notification.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.appTitle}>Habit Pulse</Text>
          <Text style={styles.todayDate}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </Text>
        </View>

        {permissionStatus === "denied" && (
          <View style={styles.permissionBanner}>
            <Text style={styles.permissionTitle}>⚠️ Notifications Disabled</Text>
            <Text style={styles.permissionText}>
              To receive daily reminders and push notifications, please enable notifications in settings.
            </Text>
            <Pressable style={styles.settingsButton} onPress={handleOpenSettings}>
              <Text style={styles.settingsButtonText}>Open Settings</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Push Notifications</Text>
          {permissionStatus === "granted" ? (
            <>
              <Text style={styles.tokenLabel}>Expo Push Token:</Text>
              <Pressable
                style={styles.tokenContainer}
                onPress={handleCopyToken}
                android_ripple={{ color: "#3B0764" }}
              >
                <Text style={styles.tokenText} numberOfLines={1} ellipsizeMode="middle">
                  {pushToken || "Fetching token..."}
                </Text>
                <Text style={styles.copyText}>Copy</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.warningText}>
              {permissionError ? `Status: ${permissionStatus} (${permissionError})` : "Waiting for notification permissions..."}
            </Text>
          )}
          
          <Pressable
            style={styles.testButton}
            onPress={handleTestNotification}
            android_ripple={{ color: "#7C3AED" }}
          >
            <Text style={styles.testButtonText}>🔔 Trigger 5s Test Reminder</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Habits</Text>
          <Text style={styles.sectionSubtitle}>
            {habits.length} total • {habits.filter(h => h.lastCompletedDate === todayStr).length} completed today
          </Text>
        </View>

        {habits.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No habits created yet.</Text>
            <Text style={styles.emptySubtext}>{"Tap the '+' button below to get started on your consistency journey!"}</Text>
          </View>
        ) : (
          habits.map((habit) => {
            const isCompleted = habit.lastCompletedDate === todayStr;
            const isDueToday = isScheduledToday(habit);

            return (
              <Pressable
                key={habit.id}
                style={[
                  styles.habitCard,
                  isCompleted && styles.habitCardCompleted,
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/habit",
                    params: { habitId: habit.id },
                  })
                }
              >
                <View
                  style={[
                    styles.emojiContainer,
                    isCompleted && styles.emojiContainerCompleted,
                  ]}
                >
                  <Text style={styles.emojiText}>{habit.emoji || "✨"}</Text>
                </View>

                <View style={styles.habitInfo}>
                  <Text style={[styles.habitName, isCompleted && styles.habitNameCompleted]}>
                    {habit.name}
                  </Text>
                  
                  <View style={styles.habitMetaRow}>
                    <Text style={styles.habitMetaText}>
                      ⏰ {habit.reminderTime} •{" "}
                      {habit.frequency === "daily"
                        ? "Daily"
                        : habit.weekdays
                            .map((d) => WEEKDAYS_SHORT[d])
                            .join(", ")}
                    </Text>
                    {!isDueToday && (
                      <Text style={styles.offDayText}> (Off Day)</Text>
                    )}
                  </View>

                  <Text style={styles.streakText}>
                    {habit.streak > 0 ? `🔥 ${habit.streak} day streak` : "✨ Start streak"}
                  </Text>
                </View>

                <Pressable
                  style={[
                    styles.checkbox,
                    isCompleted && styles.checkboxCompleted,
                  ]}
                  onPress={() => toggleHabitCompletion(habit.id)}
                  hitSlop={15}
                >
                  {isCompleted && <Text style={styles.checkMark}>✓</Text>}
                </Pressable>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => router.push("/create")}
        android_ripple={{ color: "#E9D5FF", borderless: true }}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#09090B",
  },
  scrollContainer: {
    padding: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#F4F4F5",
    letterSpacing: -0.5,
  },
  todayDate: {
    fontSize: 16,
    color: "#A1A1AA",
    marginTop: 4,
  },
  permissionBanner: {
    backgroundColor: "#27272A",
    borderWidth: 1,
    borderColor: "#EAB308", // Yellow accent for warning
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FBBF24",
    marginBottom: 6,
  },
  permissionText: {
    fontSize: 14,
    color: "#E4E4E7",
    lineHeight: 20,
    marginBottom: 12,
  },
  settingsButton: {
    backgroundColor: "#EAB308",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  settingsButtonText: {
    color: "#09090B",
    fontWeight: "600",
    fontSize: 14,
  },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#F4F4F5",
    marginBottom: 12,
  },
  tokenLabel: {
    fontSize: 13,
    color: "#A1A1AA",
    marginBottom: 6,
  },
  tokenContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#09090B",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#27272A",
    justifyContent: "space-between",
  },
  tokenText: {
    color: "#E4E4E7",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 12,
    flex: 1,
    marginRight: 10,
  },
  copyText: {
    color: "#A855F7",
    fontSize: 12,
    fontWeight: "bold",
  },
  warningText: {
    color: "#A1A1AA",
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 12,
  },
  testButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  testButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#F4F4F5",
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#A1A1AA",
  },
  emptyContainer: {
    backgroundColor: "#18181B",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#27272A",
    borderStyle: "dashed",
  },
  emptyText: {
    color: "#E4E4E7",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  emptySubtext: {
    color: "#A1A1AA",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  habitCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#18181B",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 12,
  },
  habitCardCompleted: {
    borderColor: "#A855F7",
    backgroundColor: "#171024",
  },
  emojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#27272A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  emojiContainerCompleted: {
    backgroundColor: "#3B0764",
  },
  emojiText: {
    fontSize: 24,
  },
  habitInfo: {
    flex: 1,
    justifyContent: "center",
  },
  habitName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F4F4F5",
    marginBottom: 4,
  },
  habitNameCompleted: {
    color: "#D8B4FE",
    textDecorationLine: "line-through",
  },
  habitMetaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  habitMetaText: {
    fontSize: 12,
    color: "#A1A1AA",
  },
  offDayText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "500",
  },
  streakText: {
    fontSize: 12,
    color: "#C084FC",
    fontWeight: "500",
    marginTop: 4,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#3F3F46",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  checkboxCompleted: {
    borderColor: "#A855F7",
    backgroundColor: "#A855F7",
  },
  checkMark: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#A855F7",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#A855F7",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "300",
    marginTop: -2,
  },
});
