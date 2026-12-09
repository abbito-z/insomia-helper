import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { progressOf, seekTarget } from "../playback";
import { colors } from "../theme";

type Props = {
  currentTime: number;
  duration: number;
  /** Called with the time to jump to when the user taps the bar. */
  onSeek: (seconds: number) => void;
};

/** A thin progress bar. Tap anywhere on it to jump to that point. */
export default function ProgressBar({ currentTime, duration, onSeek }: Props) {
  const [width, setWidth] = useState(0);
  const progress = progressOf(currentTime, duration);
  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel="Playback position"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onPress={(e) => {
        const target = seekTarget(e.nativeEvent.locationX, width, duration);
        if (target !== null) onSeek(target);
      }}
      hitSlop={{ top: 12, bottom: 12 }}
      style={styles.touch}
    >
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: { paddingVertical: 6 },
  track: { height: 4, backgroundColor: colors.cardPressed, borderRadius: 2, overflow: "hidden" },
  fill: { height: 4, backgroundColor: colors.accent },
});
