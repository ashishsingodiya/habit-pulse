# ⚡ Habit Pulse

A premium, modern habit tracking mobile application built with **React Native** and **Expo**. Habit Pulse helps users maintain consistency with beautiful typography, high-contrast dark aesthetics, smart streak tracking, and locally scheduled push notifications with direct deep-linking support.

---

## ✨ Features

- **🎯 Smart Habit Tracker**: Create, view, edit, and delete habits easily. Customize each habit with personal names, emoji icons, and custom scheduled hours/minutes.
- **🔥 Automated Streak Engine**: Calculates and displays current completion streaks. Includes an app startup check that validates if any scheduled days were missed, resetting the streak if consistency is broken.
- **📅 Flexible Scheduling**:
  - **Daily**: Triggers notification and resets completion states every day.
  - **Weekly**: Select specific days of the week (e.g., Monday-Friday) for custom routines.
- **🔔 Local Push Notifications**: Integration with `expo-notifications` for reliable reminders. Automatically sets up custom Android vibration channels and matches native colors to the premium app aesthetic.
- **🔗 Intelligent Deep Linking**: Tap notifications to jump directly into the relevant habit's details page. Fully handles cold starts (app closed) and foreground/background interactions.
- **⚙️ Diagnostic Panel**: Real-time diagnostic interface displaying scheduled native notification IDs and includes a **5-Second Test Reminder trigger** to test notifications and deep links immediately.
- **💾 Local Storage**: Completely offline support with data persisted securely via `@react-native-async-storage/async-storage`.

---

## 🛠️ Tech Stack & Dependencies

- **Framework**: React Native with [Expo SDK 55](https://docs.expo.dev/versions/v55.0.0/)
- **Navigation**: [Expo Router v55](https://docs.expo.dev/router/introduction/) (File-based navigation)
- **Local Database/Storage**: `@react-native-async-storage/async-storage`
- **Notifications**: `expo-notifications` & `expo-device`
- **Utilities**: `expo-clipboard` (for copying push tokens), `expo-constants`, `expo-status-bar`
- **Typing**: TypeScript
- **Linter**: ESLint with Flat config

---

## 📂 Project Structure

```text
habit-pulse/
├── eslint.config.js          # ESLint rules and ignores
├── package.json              # App configuration and scripts
├── src/
│   ├── app/                  # Expo Router directory
│   │   ├── _layout.tsx       # Global context, navigation stack, push notification listeners
│   │   ├── index.tsx         # Main dashboard showing habits and push token utility
│   │   ├── create.tsx        # Screen to create a new habit
│   │   ├── edit.tsx          # Screen to edit existing habits
│   │   └── habit.tsx         # Detail screen with diagnostics and test trigger
│   └── lib/                  # Helper utilities and type systems
│       ├── types.ts          # Type declarations (Habit schema)
│       ├── storage.ts        # AsyncStorage interface and streak verification logic
│       └── notifications.ts  # Push notification registration and scheduling logic
```

---

## 🚀 Getting Started

Ensure you have **Node.js** (v18+) and **pnpm** installed on your machine.

### 1. Clone & Install Dependencies

Clone this repository and run `pnpm install` in the project root:

```bash
pnpm install
```

### 2. Start the Development Server

Start Expo Go packager:

```bash
pnpm expo start
```

Use the printed QR code or shortcuts in your terminal to run the app:
- **`a`**: Open on Android device/emulator
- **`i`**: Open on iOS simulator
- **`w`**: Open in web browser

---

## 🧪 Testing Notifications & Deep Links

To test notification scheduling and deep links:
1. Ensure you are running on a physical device (recommended for real push notification tokens) or a simulator with notification support.
2. If permissions are disabled, a warning banner will appear at the top of the dashboard. Tap **Open Settings** to enable them.
3. On the dashboard card, tap **Trigger 5s Test Reminder**, then lock your screen or go to the home screen. A general notification will fire in 5 seconds.
4. Go to any habit's detail page, scroll to the bottom, and tap **Test Deep Link (5s)**. Exit the app. When the notification arrives, tap it, and you will be deep-linked directly back to that habit's detail screen.
5. In case of issues, use the **Notification Diagnostics** panel to verify the exact scheduled native ID list.
