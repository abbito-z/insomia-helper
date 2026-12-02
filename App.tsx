import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, StyleSheet, View } from "react-native";
import type { NightWindow } from "./src/nightWindow";
import MeditationList from "./src/screens/MeditationList";
import NotNight from "./src/screens/NotNight";
import Settings from "./src/screens/Settings";
import { loadWindow, saveWindow } from "./src/settingsStore";
import { startScreen, type Screen } from "./src/startScreen";
import { colors } from "./src/theme";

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
      showStartScreen(stored.window);
      setLoaded(true);
    });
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
