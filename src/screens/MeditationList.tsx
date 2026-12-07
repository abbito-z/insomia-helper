import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { loadMeditations, type Meditation } from "../meditations";
import { deleteOwnAudio, KEEPS_FILES, pickOwnAudio } from "../ownAudioFiles";
import { loadOwn, saveOwn, type OwnMeditation } from "../ownMeditations";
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
  const [own, setOwn] = useState<OwnMeditation[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    // Play even when the phone's silent switch is on.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    if (KEEPS_FILES) loadOwn().then(setOwn);
  }, []);

  async function updateOwn(next: OwnMeditation[]) {
    setOwn(next);
    if (KEEPS_FILES) await saveOwn(next).catch(() => setMessage("Couldn't save your list."));
  }

  async function addOwn() {
    setMessage(null);
    const result = await pickOwnAudio();
    if (result.status === "error") setMessage(result.message);
    if (result.status === "added") await updateOwn([...own, result.meditation]);
  }

  async function removeOwn(item: OwnMeditation) {
    if (playingId === item.id) {
      player.pause();
      setPlayingId(null);
    }
    deleteOwnAudio(item);
    await updateOwn(own.filter((m) => m.id !== item.id));
  }

  function togglePlay(item: OwnMeditation) {
    setMessage(null);
    try {
      if (playingId === item.id) {
        if (status.playing) player.pause();
        else player.play();
        return;
      }
      player.replace({ uri: item.fileUri });
      player.play();
      setPlayingId(item.id);
    } catch {
      setMessage("Couldn't play that file. Try removing it and adding it again.");
    }
  }

  const ownSection = (
    <View style={styles.ownSection}>
      <Text style={styles.sectionHeading}>Your meditations</Text>
      {own.map((item) => {
        const isPlaying = playingId === item.id && status.playing;
        return (
          <View key={item.id} style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.source}>Your file{KEEPS_FILES ? "" : " (until you reload the page)"}</Text>
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${isPlaying ? "Pause" : "Play"} ${item.title}`}
                onPress={() => togglePlay(item)}
                style={styles.smallButton}
              >
                <Text style={styles.smallButtonText}>{isPlaying ? "Pause" : "Play"}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.title}`}
                onPress={() => removeOwn(item)}
                hitSlop={8}
              >
                <Text style={styles.remove}>Remove</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
      <Pressable accessibilityRole="button" onPress={addOwn} style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Add your own audio</Text>
      </Pressable>
      {message && <Text style={styles.error}>{message}</Text>}
      <Text style={styles.sectionHeading}>Free meditation libraries</Text>
    </View>
  );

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
        ListHeaderComponent={ownSection}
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
  ownSection: { gap: 12 },
  sectionHeading: { color: colors.textSoft, fontSize: 14, fontWeight: "600", textTransform: "uppercase", marginTop: 4 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16 },
  cardPressed: { backgroundColor: colors.cardPressed },
  title: { color: colors.text, fontSize: 18, fontWeight: "500" },
  description: { color: colors.textSoft, fontSize: 14, marginTop: 4 },
  source: { color: colors.textFaint, fontSize: 12, marginTop: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 20, marginTop: 12 },
  smallButton: { backgroundColor: colors.accent, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 18 },
  smallButtonText: { color: colors.background, fontSize: 15, fontWeight: "600" },
  remove: { color: colors.textMuted, fontSize: 15 },
  addButton: {
    borderColor: colors.accent,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  addButtonText: { color: colors.accent, fontSize: 16 },
  error: { color: colors.error, fontSize: 14 },
  empty: { color: colors.textMuted, fontSize: 16 },
});
