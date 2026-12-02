import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { isValidWindow, parseTime, type NightWindow } from "../nightWindow";
import { colors } from "../theme";

type Props = {
  initialWindow: NightWindow | null;
  /** Shown when the saved settings were broken and had to be reset. */
  showCorruptNotice: boolean;
  onSave: (window: NightWindow) => Promise<void>;
  /** Only given when there is already a saved window to go back to. */
  onCancel?: () => void;
};

export default function Settings({ initialWindow, showCorruptNotice, onSave, onCancel }: Props) {
  const [start, setStart] = useState(initialWindow?.start ?? "");
  const [end, setEnd] = useState(initialWindow?.end ?? "");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const window = { start: start.trim(), end: end.trim() };
    if (parseTime(window.start) === null || parseTime(window.end) === null) {
      setError("Use 24-hour times like 23:00 and 05:30.");
      return;
    }
    if (!isValidWindow(window)) {
      setError("Start and end can't be the same time.");
      return;
    }
    try {
      await onSave(window);
    } catch {
      setError("Couldn't save your settings. Try again.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Your night window</Text>
      <Text style={styles.subheading}>
        When you open the app between these times, it shows your meditations first.
      </Text>
      {showCorruptNotice && (
        <Text style={styles.error}>Your saved settings couldn't be read. Please set them again.</Text>
      )}

      <Text style={styles.label}>Start (24-hour, HH:MM)</Text>
      <TextInput
        value={start}
        onChangeText={setStart}
        placeholder="23:00"
        placeholderTextColor={colors.textFaint}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        style={styles.input}
        accessibilityLabel="Night window start time"
      />

      <Text style={styles.label}>End (24-hour, HH:MM)</Text>
      <TextInput
        value={end}
        onChangeText={setEnd}
        placeholder="05:00"
        placeholderTextColor={colors.textFaint}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        style={styles.input}
        accessibilityLabel="Night window end time"
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable accessibilityRole="button" onPress={save} style={styles.button}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
      {onCancel && (
        <Pressable accessibilityRole="button" onPress={onCancel} style={styles.secondary}>
          <Text style={styles.secondaryText}>Cancel</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 64, paddingHorizontal: 20 },
  heading: { color: colors.text, fontSize: 28, fontWeight: "600" },
  subheading: { color: colors.textMuted, fontSize: 16, marginTop: 4, marginBottom: 24 },
  label: { color: colors.textSoft, fontSize: 14, marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    color: colors.text,
    fontSize: 20,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  error: { color: colors.error, fontSize: 14, marginBottom: 16 },
  button: { backgroundColor: colors.accent, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  buttonText: { color: colors.background, fontSize: 16, fontWeight: "600" },
  secondary: { paddingVertical: 14, alignItems: "center" },
  secondaryText: { color: colors.textMuted, fontSize: 16 },
});
