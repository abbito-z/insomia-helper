import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, Platform, StyleSheet, View } from "react-native";
import { isReminderTap, scheduleNightReminder, setUpNotificationHandler } from "./src/nightReminder";
import type { NightWindow } from "./src/nightWindow";
import MeditationList from "./src/screens/MeditationList";
import NotNight from "./src/screens/NotNight";
import Settings from "./src/screens/Settings";
import { loadWindow, saveWindow } from "./src/settingsStore";
import { startScreen, type Screen } from "./src/startScreen";
import { colors } from "./src/theme";

setUpNotificationHandler();

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [nightWindow, setNightWindow] = useState<NightWindow | null>(null);
  const [corrupt, setCorrupt] = useState(false);
  const [screen, setScreen] = useState<Screen>("settings");
  // The AppState listener below reads the latest window through this ref.
  const windowRef = useRef<NightWindow | null>(null);

  const showStartScreen = (w: NightWindow | null) => setScreen(startScreen(w, new Date()));

  // Load the saved night window once, then pick the first screen.
  useEffect(() => {
    loadWindow().then((stored) => {
      windowRef.current = stored.window;
      setNightWindow(stored.window);
      setCorrupt(stored.corrupt);
      // Opened by tapping the night reminder: go straight to the meditations.
      const openedFromReminder =
        Platform.OS !== "web" && isReminderTap(Notifications.getLastNotificationResponse());
      if (openedFromReminder && stored.window !== null) setScreen("list");
      else showStartScreen(stored.window);
      setLoaded(true);
      // Make sure the daily reminder exists for the saved window.
      if (stored.window !== null) scheduleNightReminder(stored.window);
    });
  }, []);

  // Tapping the night reminder while the app is already running.
  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (isReminderTap(response) && windowRef.current !== null) setScreen("list");
    });
    return () => sub.remove();
  }, []);

  // When the app comes back to the foreground (picking up the phone at night),
  // check the time again so the meditations come first.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && windowRef.current !== null) showStartScreen(windowRef.current);
    });
    return () => sub.remove();
  }, []);

  async function handleSave(next: NightWindow) {
    await saveWindow(next);
    windowRef.current = next;
    setNightWindow(next);
    setCorrupt(false);
    showStartScreen(next);
    const reminder = await scheduleNightReminder(next);
    if (reminder === "denied") {
      Alert.alert(
        "Notifications are off",
        "Your night window is saved, but the app can't remind you. Turn on notifications in your phone's settings to get one at the start of your window.",
      );
    }
  }

  let content;
  if (!loaded) {
    content = (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (screen === "settings" || nightWindow === null) {
    content = (
      <Settings
        initialWindow={nightWindow}
        showCorruptNotice={corrupt}
        onSave={handleSave}
        onCancel={nightWindow ? () => showStartScreen(nightWindow) : undefined}
      />
    );
  } else if (screen === "list") {
    content = <MeditationList onOpenSettings={() => setScreen("settings")} />;
  } else {
    content = (
      <NotNight
        window={nightWindow}
        onBrowse={() => setScreen("list")}
        onOpenSettings={() => setScreen("settings")}
      />
    );
  }

  return (
    <>
      {content}
      <StatusBar style="light" />
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
});
