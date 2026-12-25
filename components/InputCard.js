import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import useReduceMotion from '../hooks/useReduceMotion';
import { MAX_SECONDS } from '../hooks/useVoiceRecorder';
import { space, type, useTheme } from '../theme';
import { formatSeconds, MAX_CHARS } from '../utils/translation';
import Card from './ui/Card';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';

const BAR_WEIGHTS = [0.35, 0.55, 0.8, 0.6, 1, 0.75, 0.95, 0.5, 0.85, 0.65, 0.4];

// A ring that keeps spreading from the stop button, to show that recording is live.
function Pulse() {
  const { colors } = useTheme();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(progress, { toValue: 1, duration: 1400, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [progress]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] });
  const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.pulse, { borderColor: colors.danger, opacity, transform: [{ scale }] }]}
    />
  );
}

function Recording({ recorder }) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  return (
    <View style={styles.recording}>
      <View style={styles.wave} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {BAR_WEIGHTS.map((weight, index) => (
          <View
            key={index}
            style={[styles.bar, { height: 8 + recorder.level * weight * 56, backgroundColor: colors.accent }]}
          />
        ))}
      </View>
      <Text style={[type.title, { color: colors.text }]} accessibilityLiveRegion="polite">
        Listening
      </Text>
      <Text style={[type.caption, styles.timer, { color: colors.textMuted }]}>
        {formatSeconds(recorder.seconds)} / {formatSeconds(MAX_SECONDS)}
      </Text>
      <View style={styles.recordingActions}>
        <PressableScale style={styles.side} onPress={recorder.cancel}>
          <Text style={[type.label, { color: colors.textMuted }]}>Cancel</Text>
        </PressableScale>
        <View>
          {!reduceMotion && <Pulse />}
          <IconButton icon="stop" label="Stop and translate" variant="danger" size={68} onPress={recorder.stop} />
        </View>
        <View style={styles.side} />
      </View>
    </View>
  );
}

export default function InputCard({ text, onChangeText, onClear, recorder, disabled }) {
  const { scheme, colors } = useTheme();

  if (recorder.isRecording) {
    return (
      <Card>
        <Recording recorder={recorder} />
      </Card>
    );
  }

  const paste = async () => {
    const copied = await Clipboard.getStringAsync();
    if (copied) onChangeText(copied.slice(0, MAX_CHARS));
  };

  return (
    <Card>
      <TextInput
        multiline
        placeholder="Type or speak something"
        placeholderTextColor={colors.textMuted}
        style={[type.input, styles.input, { color: colors.text }]}
        value={text}
        onChangeText={onChangeText}
        maxLength={MAX_CHARS}
        editable={!disabled}
        keyboardAppearance={scheme}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        accessibilityLabel="Text to translate"
      />
      <View style={styles.footer}>
        {text === '' ? (
          <IconButton icon="paste" label="Paste" disabled={disabled} onPress={paste} />
        ) : (
          <IconButton icon="close" label="Clear text" disabled={disabled} onPress={onClear} />
        )}
        <Text
          style={[type.caption, styles.count, { color: text.length >= MAX_CHARS * 0.8 ? colors.accent : colors.textMuted }]}
        >
          {text.length} / {MAX_CHARS}
        </Text>
        <IconButton
          icon="mic"
          label="Start voice input"
          variant="filled"
          size={56}
          disabled={disabled}
          onPress={recorder.start}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 132, maxHeight: 260, padding: 0, textAlignVertical: 'top' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.m },
  count: { flex: 1, fontVariant: ['tabular-nums'] },
  recording: { alignItems: 'center', gap: space.xs, paddingVertical: space.s },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 72, marginBottom: space.s },
  bar: { width: 6, borderRadius: 3 },
  timer: { fontVariant: ['tabular-nums'] },
  pulse: { ...StyleSheet.absoluteFill, borderRadius: 34, borderWidth: 3 },
  recordingActions: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', marginTop: space.l },
  side: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
