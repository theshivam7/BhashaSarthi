import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import LanguageBar from '../components/LanguageBar';
import ResultCard from '../components/ResultCard';
import useVoiceRecorder from '../hooks/useVoiceRecorder';
import { translateAudio, translateText } from '../services/gemini';
import colors from '../utils/colors';
import { loadHistory, saveTranslation } from '../utils/storage';
import { errorMessage, MAX_CHARS, pickLanguage, swapTranslation } from '../utils/translation';

export default function HomeScreen({ navigation, route }) {
  const [pair, setPair] = useState({ from: 'en', to: 'hi' });
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [picked, setPicked] = useState(route.params);

  // Apply the language chosen on the picker screen.
  if (route.params !== picked) {
    setPicked(route.params);
    if (route.params?.code) setPair(pickLanguage(pair, route.params.side, route.params.code));
  }

  useEffect(() => {
    loadHistory()
      .then(([last]) => {
        if (!last) return;
        setPair({ from: last.from, to: last.to });
        setText(last.original);
        setResult(last);
      })
      .catch((error) => console.warn('Could not load history:', error.message));
  }, []);

  const show = async (translation) => {
    const entry = { ...translation, timestamp: Date.now() };
    setResult(entry);
    try {
      await saveTranslation(entry);
    } catch (error) {
      console.warn('Could not save history:', error.message);
    }
  };

  const translateRecording = async (audio) => {
    setIsLoading(true);
    try {
      const { original, translated } = await translateAudio(audio, pair.from, pair.to);
      setText(original);
      await show({ ...pair, original, translated });
    } finally {
      setIsLoading(false);
    }
  };

  const { isRecording, toggle: toggleRecording } = useVoiceRecorder(translateRecording);
  const isBusy = isLoading || isRecording;
  const canTranslate = !isBusy && text.trim() !== '';

  const translate = async () => {
    Keyboard.dismiss();
    const original = text.trim();
    if (original.length > MAX_CHARS) {
      Alert.alert('Text too long', `Shorten it to ${MAX_CHARS} characters.`);
      return;
    }
    setIsLoading(true);
    try {
      await show({ ...pair, original, translated: await translateText(original, pair.from, pair.to) });
    } catch (error) {
      console.warn('Translation failed:', error.message);
      Alert.alert('Translation failed', errorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const swap = () => {
    const next = swapTranslation({ pair, text, result });
    setPair(next.pair);
    setText(next.text);
    setResult(next.result);
  };

  const clear = () => {
    setText('');
    setResult(null);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      <LanguageBar
        pair={pair}
        disabled={isBusy}
        onSwap={swap}
        onPick={(side) => navigation.navigate('LanguageSelect', { side, selected: pair[side] })}
      />

      <View style={styles.inputCard}>
        <TextInput
          multiline
          placeholder="Enter text or use voice input..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          value={text}
          onChangeText={setText}
          maxLength={MAX_CHARS}
          keyboardAppearance="dark"
          selectionColor={colors.accent}
          accessibilityLabel="Text to translate"
        />
        <View style={styles.inputFooter}>
          {text !== '' && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={clear}
              accessibilityRole="button"
              accessibilityLabel="Clear text"
            >
              <Ionicons name="close-circle" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          <Text style={[styles.count, text.length >= MAX_CHARS * 0.8 && styles.countHigh]}>
            {text.length}/{MAX_CHARS}
          </Text>
          <TouchableOpacity
            style={[styles.iconButton, styles.mic, isRecording && styles.micActive]}
            onPress={toggleRecording}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel={isRecording ? 'Stop recording' : 'Start voice input'}
          >
            <Ionicons
              name={isRecording ? 'stop-circle' : 'mic'}
              size={20}
              color={isRecording ? colors.danger : colors.accent}
            />
          </TouchableOpacity>
        </View>
        {isRecording && (
          <View style={styles.recording} accessibilityLiveRegion="polite">
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Listening. Tap stop when done.</Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={translate}
        disabled={!canTranslate}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canTranslate, busy: isLoading }}
        style={({ pressed }) => [styles.translate, pressed && styles.pressed]}
      >
        <LinearGradient
          colors={[colors.accentDark, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.translateFill, !canTranslate && styles.disabled]}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <MaterialCommunityIcons name="translate" size={18} color={colors.white} />
              <Text style={styles.translateText}>Translate</Text>
            </>
          )}
        </LinearGradient>
      </Pressable>

      {result && <ResultCard key={`${result.timestamp}-${result.to}`} result={result} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 48 },
  inputCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 12,
  },
  input: {
    minHeight: 120,
    fontSize: 17,
    lineHeight: 26,
    color: colors.text,
    fontFamily: 'Roboto-Regular',
    textAlignVertical: 'top',
  },
  inputFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  count: { flex: 1, fontSize: 12, color: colors.textMuted, fontFamily: 'Roboto-Regular' },
  countHigh: { color: colors.accent },
  mic: { borderRadius: 22, backgroundColor: colors.surfaceElevated },
  micActive: { backgroundColor: colors.recordingActive },
  recording: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  recordingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  recordingText: { fontSize: 13, color: colors.danger, fontFamily: 'Roboto-Regular' },
  translate: { marginBottom: 12 },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.55 },
  translateFill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: 14,
  },
  translateText: { fontSize: 16, color: colors.white, fontFamily: 'Roboto-Medium', letterSpacing: 0.4 },
});
