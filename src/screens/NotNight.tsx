import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NightWindow } from "../nightWindow";
import { colors } from "../theme";

type Props = {
  window: NightWindow;
  onBrowse: () => void;
  onOpenSettings: () => void;
};

export default function NotNight({ window, onBrowse, onOpenSettings }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>It's not night time yet</Text>
      <Text style={styles.body}>
        Your night window is {window.start} to {window.end}. The meditations will be the first thing
        you see then.
      </Text>
      <Pressable accessibilityRole="button" onPress={onBrowse} style={styles.button}>
        <Text style={styles.buttonText}>Browse anyway</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onOpenSettings} style={styles.secondary}>
        <Text style={styles.secondaryText}>Change night window</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: "center", paddingHorizontal: 24 },
  heading: { color: colors.text, fontSize: 26, fontWeight: "600", marginBottom: 8 },
  body: { color: colors.textMuted, fontSize: 16, marginBottom: 32 },
  button: { backgroundColor: colors.accent, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  buttonText: { color: colors.background, fontSize: 16, fontWeight: "600" },
  secondary: { paddingVertical: 14, alignItems: "center" },
  secondaryText: { color: colors.textMuted, fontSize: 16 },
});
