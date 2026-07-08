import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useHabits } from "./_layout";

const POPULAR_EMOJIS = ["🏃‍♂️", "💧", "📚", "🧘‍♂️", "🍎", "😴", "💪", "🚭", "💵", "🌱", "🧹", "🍵"];
const WEEKDAYS = [
  { label: "S", value: 0, fullName: "Sunday" },
  { label: "M", value: 1, fullName: "Monday" },
  { label: "T", value: 2, fullName: "Tuesday" },
  { label: "W", value: 3, fullName: "Wednesday" },
  { label: "T", value: 4, fullName: "Thursday" },
  { label: "F", value: 5, fullName: "Friday" },
  { label: "S", value: 6, fullName: "Saturday" },
];

export default function CreateHabit() {
  const { addHabit } = useHabits();
  const router = useRouter();

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🏃‍♂️");
  const [customEmoji, setCustomEmoji] = useState("");
  
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(30);

  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);

  const adjustHour = (amount: number) => {
    setHour((prev) => {
      let next = prev + amount;
      if (next > 23) next = 0;
      if (next < 0) next = 23;
      return next;
    });
  };

  const adjustMinute = (amount: number) => {
    setMinute((prev) => {
      let next = prev + amount;
      if (next > 59) next = 0;
      if (next < 0) next = 59;
      return next;
    });
  };

  const toggleWeekday = (val: number) => {
    if (selectedWeekdays.includes(val)) {
      setSelectedWeekdays(selectedWeekdays.filter((v) => v !== val));
    } else {
      setSelectedWeekdays([...selectedWeekdays, val].sort());
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a habit name.");
      return;
    }

    if (frequency === "weekly" && selectedWeekdays.length === 0) {
      Alert.alert("Required", "Please select at least one weekday for weekly reminders.");
      return;
    }

    const finalEmoji = customEmoji.trim() ? customEmoji.trim() : emoji;
    const formattedHour = String(hour).padStart(2, "0");
    const formattedMinute = String(minute).padStart(2, "0");
    const reminderTime = `${formattedHour}:${formattedMinute}`;

    try {
      await addHabit(
        name.trim(),
        finalEmoji,
        reminderTime,
        frequency,
        frequency === "daily" ? [] : selectedWeekdays
      );
      router.back();
    } catch (error) {
      console.error("Failed to save habit:", error);
      Alert.alert("Error", "Failed to save habit. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={15}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Text style={styles.headerTitle}>New Habit</Text>
        <Pressable onPress={handleSave} hitSlop={15}>
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.section}>
          <Text style={styles.label}>Habit Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Morning Meditation"
            placeholderTextColor="#71717A"
            value={name}
            onChangeText={setName}
            maxLength={50}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Choose Emoji</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiList}>
            {POPULAR_EMOJIS.map((item) => (
              <Pressable
                key={item}
                style={[
                  styles.emojiButton,
                  emoji === item && !customEmoji && styles.emojiButtonSelected,
                ]}
                onPress={() => {
                  setEmoji(item);
                  setCustomEmoji("");
                }}
              >
                <Text style={styles.emojiText}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.customEmojiRow}>
            <Text style={styles.subLabel}>Or enter a custom emoji:</Text>
            <TextInput
              style={styles.customEmojiInput}
              placeholder="✨"
              placeholderTextColor="#71717A"
              value={customEmoji}
              onChangeText={(text) => {
                const char = Array.from(text)[0] || "";
                setCustomEmoji(char);
              }}
              maxLength={2}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Reminder Time</Text>
          <View style={styles.timePickerContainer}>
            
            <View style={styles.timeColumn}>
              <Pressable style={styles.arrowButton} onPress={() => adjustHour(1)}>
                <Text style={styles.arrowText}>▲</Text>
              </Pressable>
              <View style={styles.timeDisplay}>
                <Text style={styles.timeValueText}>{String(hour).padStart(2, "0")}</Text>
              </View>
              <Pressable style={styles.arrowButton} onPress={() => adjustHour(-1)}>
                <Text style={styles.arrowText}>▼</Text>
              </Pressable>
              <Text style={styles.timeLabel}>hours</Text>
            </View>

            <Text style={styles.timeSeparator}>:</Text>

            <View style={styles.timeColumn}>
              <Pressable style={styles.arrowButton} onPress={() => adjustMinute(5)}>
                <Text style={styles.arrowText}>▲</Text>
              </Pressable>
              <View style={styles.timeDisplay}>
                <Text style={styles.timeValueText}>{String(minute).padStart(2, "0")}</Text>
              </View>
              <Pressable style={styles.arrowButton} onPress={() => adjustMinute(-5)}>
                <Text style={styles.arrowText}>▼</Text>
              </Pressable>
              <Text style={styles.timeLabel}>minutes</Text>
            </View>

          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Frequency</Text>
          <View style={styles.frequencyRow}>
            
            <Pressable
              style={[
                styles.freqButton,
                frequency === "daily" && styles.freqButtonSelected,
              ]}
              onPress={() => setFrequency("daily")}
            >
              <Text style={[styles.freqButtonText, frequency === "daily" && styles.freqButtonTextSelected]}>
                Daily
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.freqButton,
                frequency === "weekly" && styles.freqButtonSelected,
              ]}
              onPress={() => setFrequency("weekly")}
            >
              <Text style={[styles.freqButtonText, frequency === "weekly" && styles.freqButtonTextSelected]}>
                Weekly
              </Text>
            </Pressable>

          </View>

          {frequency === "weekly" && (
            <View style={styles.weekdaysContainer}>
              <Text style={styles.subLabel}>Repeat on:</Text>
              <View style={styles.weekdaysRow}>
                {WEEKDAYS.map((day) => {
                  const isSelected = selectedWeekdays.includes(day.value);
                  return (
                    <Pressable
                      key={day.value}
                      style={[
                        styles.weekdayCircle,
                        isSelected && styles.weekdayCircleSelected,
                      ]}
                      onPress={() => toggleWeekday(day.value)}
                    >
                      <Text style={[styles.weekdayText, isSelected && styles.weekdayTextSelected]}>
                        {day.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </View>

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
  },
  cancelText: {
    color: "#A1A1AA",
    fontSize: 16,
  },
  saveText: {
    color: "#A855F7",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F4F4F5",
    marginBottom: 12,
  },
  subLabel: {
    fontSize: 14,
    color: "#A1A1AA",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#18181B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#27272A",
    color: "#F4F4F5",
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  emojiList: {
    flexDirection: "row",
    marginBottom: 16,
  },
  emojiButton: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#27272A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  emojiButtonSelected: {
    borderColor: "#A855F7",
    backgroundColor: "#27153D",
  },
  emojiText: {
    fontSize: 24,
  },
  customEmojiRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  customEmojiInput: {
    backgroundColor: "#18181B",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#27272A",
    color: "#F4F4F5",
    width: 44,
    height: 40,
    textAlign: "center",
    fontSize: 18,
    marginLeft: 12,
  },
  timePickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#18181B",
    borderRadius: 16,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  timeColumn: {
    alignItems: "center",
    width: 80,
  },
  timeDisplay: {
    backgroundColor: "#09090B",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 10,
    width: 60,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 8,
  },
  timeValueText: {
    color: "#F4F4F5",
    fontSize: 24,
    fontWeight: "bold",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  timeLabel: {
    color: "#71717A",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  arrowButton: {
    padding: 8,
  },
  arrowText: {
    color: "#A855F7",
    fontSize: 14,
  },
  timeSeparator: {
    color: "#A1A1AA",
    fontSize: 32,
    fontWeight: "bold",
    marginHorizontal: 10,
    marginTop: -20,
  },
  frequencyRow: {
    flexDirection: "row",
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 16,
  },
  freqButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  freqButtonSelected: {
    backgroundColor: "#A855F7",
  },
  freqButtonText: {
    color: "#A1A1AA",
    fontSize: 15,
    fontWeight: "600",
  },
  freqButtonTextSelected: {
    color: "#FFFFFF",
  },
  weekdaysContainer: {
    marginTop: 8,
  },
  weekdaysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  weekdayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#27272A",
    backgroundColor: "#18181B",
    justifyContent: "center",
    alignItems: "center",
  },
  weekdayCircleSelected: {
    backgroundColor: "#A855F7",
    borderColor: "#A855F7",
  },
  weekdayText: {
    color: "#A1A1AA",
    fontSize: 14,
    fontWeight: "600",
  },
  weekdayTextSelected: {
    color: "#FFFFFF",
  },
});
