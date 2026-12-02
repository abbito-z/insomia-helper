import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { loadMeditations, type Meditation } from "../meditations";

const meditations = loadMeditations();

async function openMeditation(meditation: Meditation) {
  try {
    await Linking.openURL(meditation.url);
  } catch {
    Alert.alert("Couldn't open this meditation", "Check your connection and try again.");
  }
}

export default function MeditationList() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Can't sleep?</Text>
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
  container: { flex: 1, backgroundColor: "#0b1020", paddingTop: 64, paddingHorizontal: 20 },
  heading: { color: "#e6e8f0", fontSize: 28, fontWeight: "600" },
  subheading: { color: "#9aa3bd", fontSize: 16, marginTop: 4, marginBottom: 16 },
  list: { paddingBottom: 32, gap: 12 },
  card: { backgroundColor: "#161c33", borderRadius: 12, padding: 16 },
  cardPressed: { backgroundColor: "#1f2747" },
  title: { color: "#e6e8f0", fontSize: 18, fontWeight: "500" },
  description: { color: "#b6bdd3", fontSize: 14, marginTop: 4 },
  source: { color: "#7d86a3", fontSize: 12, marginTop: 8 },
  empty: { color: "#9aa3bd", fontSize: 16 },
});
