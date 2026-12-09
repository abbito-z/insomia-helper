import { useRef, useState } from "react";
import { StyleSheet, View, type GestureResponderEvent } from "react-native";
import { formatTime, progressOf, seekTarget, skipBy } from "../playback";
import { colors } from "../theme";

const SKIP_SECONDS = 15;

type Props = {
  currentTime: number;
  duration: number;
  /** Jump to this time: on release after dragging, on a tap, or from a screen reader. */
  onSeek: (seconds: number) => void;
  /** While dragging: the time under the finger. null when the drag ends. */
  onScrub?: (seconds: number | null) => void;
};

/**
 * Progress bar for the user's own audio. Drag the knob (or anywhere on the
 * bar) to scrub, tap to jump, or use a screen reader's adjust gesture to skip
 * 15 seconds.
 */
export default function ProgressBar({ currentTime, duration, onSeek, onScrub }: Props) {
  const [width, setWidth] = useState(0);
  const [dragTime, setDragTime] = useState<number | null>(null);
  // Left edge of the bar on the screen, worked out when a drag starts, so the
  // drag keeps tracking even if the finger slides off the bar.
  const barLeft = useRef(0);

  const ready = width > 0 && duration > 0;
  const shownTime = dragTime ?? currentTime;
  const progress = progressOf(shownTime, duration);

  function timeAt(e: GestureResponderEvent): number | null {
    return seekTarget(e.nativeEvent.pageX - barLeft.current, width, duration);
  }

  function update(seconds: number | null) {
    setDragTime(seconds);
    onScrub?.(seconds);
  }

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Playback position"
      accessibilityValue={{ text: `${formatTime(shownTime)} of ${formatTime(duration)}` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        const delta = e.nativeEvent.actionName === "increment" ? SKIP_SECONDS : -SKIP_SECONDS;
        const target = skipBy(currentTime, duration, delta);
        if (target !== null) onSeek(target);
      }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => ready}
      onMoveShouldSetResponder={() => ready}
      // Keep the drag even if the list tries to scroll.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        barLeft.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
        update(timeAt(e));
      }}
      onResponderMove={(e) => update(timeAt(e))}
      onResponderRelease={(e) => {
        const target = timeAt(e);
        update(null);
        if (target !== null) onSeek(target);
      }}
      onResponderTerminate={() => update(null)}
      hitSlop={{ top: 14, bottom: 14 }}
      style={styles.touch}
    >
      {/* Children ignore touches so locationX is always measured from the bar itself. */}
      <View pointerEvents="none" style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.knob,
          dragTime !== null && styles.knobActive,
          dragTime !== null
            ? { left: width * progress - 9, top: 3 }
            : { left: width * progress - 7, top: 5 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { paddingVertical: 10, justifyContent: "center" },
  track: { height: 4, backgroundColor: colors.cardPressed, borderRadius: 2, overflow: "hidden" },
  fill: { height: 4, backgroundColor: colors.accent },
  knob: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.text,
  },
  knobActive: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.accent },
});
