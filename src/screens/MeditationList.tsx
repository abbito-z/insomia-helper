import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { loadMeditations, type Meditation } from "../meditations";
import { colors } from "../theme";

const meditations = loadMeditations();

async function openMeditation(meditation: Meditation) {
  try {
    await Linking.openURL(meditation.url);
  } catch {
    Alert.alert("Couldn't open this meditation", "Check your connection and try again.");
  }
}

type Props = {
  onOpenSettings: () => void;
};

export default function MeditationList({ onOpenSettings }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Can't sleep?</Text>
        <Pressable accessibilityRole="button" onPress={onOpenSettings} hitSlop={12}>
          <Text style={styles.settings}>Settings</Text>
        </Pressable>
      </View>
      <Text style={styles.subheading}>Pick a meditation instead of scrolling.</Text>
      <FlatList
        data={meditations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No meditations found.</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="link"
            onPress={() => openMeditation(item)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.source}>{item.source}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 64, paddingHorizontal: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heading: { color: colors.text, fontSize: 28, fontWeight: "600" },
  settings: { color: colors.accent, fontSize: 16 },
  subheading: { color: colors.textMuted, fontSize: 16, marginTop: 4, marginBottom: 16 },
  list: { paddingBottom: 32, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16 },
  cardPressed: { backgroundColor: colors.cardPressed },
  title: { color: colors.text, fontSize: 18, fontWeight: "500" },
  description: { color: colors.textSoft, fontSize: 14, marginTop: 4 },
  source: { color: colors.textFaint, fontSize: 12, marginTop: 8 },
  empty: { color: colors.textMuted, fontSize: 16 },
});
