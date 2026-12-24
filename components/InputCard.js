import { StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { MAX_SECONDS } from '../hooks/useVoiceRecorder';
import { space, type, useTheme } from '../theme';
import { formatSeconds, MAX_CHARS } from '../utils/translation';
import Card from './ui/Card';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';

const BAR_WEIGHTS = [0.35, 0.55, 0.8, 0.6, 1, 0.75, 0.95, 0.5, 0.85, 0.65, 0.4];

function Recording({ recorder }) {
  const { colors } = useTheme();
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
        <IconButton icon="stop" label="Stop and translate" variant="danger" size={68} onPress={recorder.stop} />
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
        keyboardAppearance={scheme}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        accessibilityLabel="Text to translate"
      />
      <View style={styles.footer}>
        {text === '' ? (
          <IconButton icon="paste" label="Paste" onPress={paste} />
        ) : (
          <IconButton icon="close" label="Clear text" onPress={onClear} />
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
  recordingActions: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', marginTop: space.l },
  side: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
