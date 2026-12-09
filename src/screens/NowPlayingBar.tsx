import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatTime } from "../playback";
import { colors } from "../theme";
import ProgressBar from "./ProgressBar";

type Props = {
  title: string;
  playing: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onStop: () => void;
};

/** Pinned to the bottom of the list while one of the user's own files is loaded. */
export default function NowPlayingBar({
  title,
  playing,
  currentTime,
  duration,
  onTogglePlay,
  onSeek,
  onStop,
}: Props) {
  return (
    <View style={styles.bar} accessibilityLabel={`Now playing: ${title}`}>
      <View style={styles.progress}>
        <ProgressBar currentTime={currentTime} duration={duration} onSeek={onSeek} />
      </View>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? `Pause ${title}` : `Play ${title}`}
          onPress={onTogglePlay}
          style={styles.playButton}
        >
          <Text style={styles.playText}>{playing ? "Pause" : "Play"}</Text>
        </Pressable>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.time}>
            {formatTime(currentTime)} / {duration > 0 ? formatTime(duration) : "--:--"}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Stop playing" onPress={onStop} hitSlop={10}>
          <Text style={styles.stop}>Stop</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.card,
    borderTopColor: colors.cardPressed,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  progress: { marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  playButton: { backgroundColor: colors.accent, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 18 },
  playText: { color: colors.background, fontSize: 16, fontWeight: "600" },
  info: { flex: 1 },
  title: { color: colors.text, fontSize: 16, fontWeight: "500" },
  time: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  stop: { color: colors.textMuted, fontSize: 15 },
});
