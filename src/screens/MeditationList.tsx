import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { loadMeditations } from "../meditations";
import { deleteOwnAudio, KEEPS_FILES, pickOwnAudio } from "../ownAudioFiles";
import { loadOwn, saveOwn, type OwnFile, type OwnMeditation } from "../ownMeditations";
import { formatTime, isAtEnd } from "../playback";
import NowPlayingBar from "./NowPlayingBar";
import ProgressBar from "./ProgressBar";
import { colors } from "../theme";
import { fallbackTitle, fetchYouTubeTitle, parseYouTubeLink } from "../youtubeLinks";

const meditations = loadMeditations();

async function openLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Couldn't open this meditation", "Check your connection and try again.");
  }
}

/** On the web, picked files don't survive a reload, so only links are saved. */
const keepable = (list: OwnMeditation[]) => (KEEPS_FILES ? list : list.filter((m) => m.kind === "link"));

type Props = {
  onOpenSettings: () => void;
};

export default function MeditationList({ onOpenSettings }: Props) {
  const [own, setOwn] = useState<OwnMeditation[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  // Time under the finger while a progress bar is being dragged.
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkInput, setLinkInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [addingLink, setAddingLink] = useState(false);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const shownTime = scrubTime ?? status.currentTime;

  useEffect(() => {
    // Play even when the phone's silent switch is on.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    loadOwn().then((list) => setOwn(keepable(list)));
  }, []);

  async function updateOwn(next: OwnMeditation[]) {
    setOwn(next);
    await saveOwn(keepable(next)).catch(() => setMessage("Couldn't save your list."));
  }

  function closeLinkForm() {
    setShowLinkForm(false);
    setLinkInput("");
    setTitleInput("");
  }

  async function addLink() {
    setMessage(null);
    const link = parseYouTubeLink(linkInput);
    if (!link) {
      setMessage("That isn't a YouTube video or playlist link. Copy it from YouTube's Share button.");
      return;
    }
    if (own.some((m) => m.kind === "link" && m.url === link.url)) {
      setMessage("That link is already in your meditations.");
      return;
    }
    setAddingLink(true);
    const title = titleInput.trim() || (await fetchYouTubeTitle(link)) || fallbackTitle(link);
    setAddingLink(false);
    await updateOwn([...own, { kind: "link", id: `link-${Date.now()}`, title, url: link.url }]);
    closeLinkForm();
  }

  async function addOwn() {
    setMessage(null);
    const result = await pickOwnAudio();
    if (result.status === "error") setMessage(result.message);
    if (result.status === "added") await updateOwn([...own, result.meditation]);
  }

  async function removeOwn(item: OwnMeditation) {
    if (playingId === item.id) stopPlaying();
    if (item.kind === "file") deleteOwnAudio(item);
    await updateOwn(own.filter((m) => m.id !== item.id));
  }

  function stopPlaying() {
    player.pause();
    setPlayingId(null);
  }

  function seek(seconds: number) {
    player.seekTo(seconds).catch(() => setMessage("Couldn't jump to that point."));
  }

  function togglePlay(item: OwnFile) {
    setMessage(null);
    try {
      if (playingId === item.id) {
        if (status.playing) {
          player.pause();
        } else {
          // Finished files start over instead of staying stuck at the end.
          if (isAtEnd(status.currentTime, status.duration, status.didJustFinish)) player.seekTo(0);
          player.play();
        }
        return;
      }
      player.replace({ uri: item.fileUri });
      player.play();
      setPlayingId(item.id);
    } catch {
      setMessage("Couldn't play that file. Try removing it and adding it again.");
    }
  }

  const nowPlaying = own.find((m): m is OwnFile => m.kind === "file" && m.id === playingId) ?? null;

  const ownSection = (
    <View style={styles.ownSection}>
      <Text style={styles.sectionHeading}>Your meditations</Text>
      {own.map((item) => {
        if (item.kind === "link") {
          return (
            <View key={item.id} style={styles.card}>
              <Pressable accessibilityRole="link" onPress={() => openLink(item.url)}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.source}>Your YouTube link</Text>
              </Pressable>
              <View style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.title}`}
                  onPress={() => openLink(item.url)}
                  style={styles.smallButton}
                >
                  <Text style={styles.smallButtonText}>Open</Text>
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
        }
        const isLoaded = playingId === item.id;
        const isPlaying = isLoaded && status.playing;
        return (
          <View key={item.id} style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.source}>Your file{KEEPS_FILES ? "" : " (until you reload the page)"}</Text>
            {isLoaded && (
              <View style={styles.cardProgress}>
                <ProgressBar currentTime={shownTime} duration={status.duration} onSeek={seek} onScrub={setScrubTime} />
                <View style={styles.times}>
                  <Text style={styles.time}>{formatTime(shownTime)}</Text>
                  <Text style={styles.time}>{status.duration > 0 ? formatTime(status.duration) : "--:--"}</Text>
                </View>
              </View>
            )}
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
      {showLinkForm ? (
        <View style={styles.card}>
          <Text style={styles.label}>YouTube link</Text>
          <TextInput
            value={linkInput}
            onChangeText={setLinkInput}
            placeholder="https://www.youtube.com/watch?v=..."
            placeholderTextColor={colors.textFaint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
            accessibilityLabel="YouTube link"
          />
          <Text style={styles.label}>Title (optional)</Text>
          <TextInput
            value={titleInput}
            onChangeText={setTitleInput}
            placeholder="Filled in from YouTube if left blank"
            placeholderTextColor={colors.textFaint}
            maxLength={120}
            style={styles.input}
            accessibilityLabel="Title for this link"
          />
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={addLink}
              disabled={addingLink}
              style={styles.smallButton}
            >
              <Text style={styles.smallButtonText}>{addingLink ? "Adding…" : "Add"}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={closeLinkForm} hitSlop={8}>
              <Text style={styles.remove}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setMessage(null);
            setShowLinkForm(true);
          }}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ Add a YouTube link</Text>
        </Pressable>
      )}
      {message && <Text style={styles.error}>{message}</Text>}
      <Text style={styles.sectionHeading}>Free YouTube meditations</Text>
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
        contentContainerStyle={[styles.list, nowPlaying && styles.listWithBar]}
        ListHeaderComponent={ownSection}
        ListEmptyComponent={<Text style={styles.empty}>No meditations found.</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="link"
            onPress={() => openLink(item.url)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.source}>{item.source}</Text>
          </Pressable>
        )}
      />
      {nowPlaying && (
        <NowPlayingBar
          title={nowPlaying.title}
          playing={status.playing}
          currentTime={shownTime}
          duration={status.duration}
          onTogglePlay={() => togglePlay(nowPlaying)}
          onSeek={seek}
          onScrub={setScrubTime}
          onStop={stopPlaying}
        />
      )}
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
  listWithBar: { paddingBottom: 140 },
  cardProgress: { marginTop: 10 },
  times: { flexDirection: "row", justifyContent: "space-between" },
  time: { color: colors.textMuted, fontSize: 12 },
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
  label: { color: colors.textSoft, fontSize: 14, marginBottom: 6 },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  empty: { color: colors.textMuted, fontSize: 16 },
});
