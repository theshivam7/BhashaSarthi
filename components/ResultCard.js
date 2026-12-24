import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Linking, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import colors from '../utils/colors';
import { SUPPORT_EMAIL } from '../utils/content';
import languages from '../utils/supportedLanguages';
import { hasVoice } from '../utils/translation';

function Action({ icon, label, onPress, color = colors.accent }) {
  return (
    <TouchableOpacity style={styles.action} onPress={onPress} accessibilityRole="button">
      <Ionicons name={icon} size={19} color={color} />
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// Give this a key per translation so that the copied and speaking states reset.
export default function ResultCard({ result }) {
  const { from, to, original, translated } = result;
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [opacity] = useState(() => new Animated.Value(0));
  const copiedTimer = useRef(null);

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    return () => {
      clearTimeout(copiedTimer.current);
      Speech.stop();
    };
  }, [opacity]);

  const copy = async () => {
    await Clipboard.setStringAsync(translated);
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  };

  const share = () =>
    Share.share({ message: `${original}\n\n${translated}\n\nTranslated by BhashaSarthi` });

  const listen = async () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    const voices = await Speech.getAvailableVoicesAsync();
    if (voices.length > 0 && !hasVoice(voices, to)) {
      Alert.alert('No voice available', `This phone has no ${languages[to]} text-to-speech voice.`);
      return;
    }
    const done = () => setIsSpeaking(false);
    setIsSpeaking(true);
    Speech.speak(translated, { language: to, rate: 0.9, onDone: done, onStopped: done, onError: done });
  };

  const report = async () => {
    const subject = encodeURIComponent('BhashaSarthi translation report');
    const body = encodeURIComponent(
      `${languages[from]} to ${languages[to]}\n\nOriginal:\n${original}\n\nTranslation:\n${translated}\n\nWhat is wrong:\n`,
    );
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
    } catch {
      Alert.alert('No email app', `Send your report to ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <Animated.View style={[styles.card, { opacity }]}>
      <Text style={styles.language}>{languages[to].toUpperCase()}</Text>
      <Text style={styles.translated} selectable>{translated}</Text>
      <View style={styles.actions}>
        <Action icon={copied ? 'checkmark' : 'copy-outline'} label={copied ? 'Copied' : 'Copy'} onPress={copy} />
        <Action icon="share-outline" label="Share" onPress={share} />
        <Action
          icon={isSpeaking ? 'volume-mute' : 'volume-medium-outline'}
          label={isSpeaking ? 'Stop' : 'Listen'}
          color={isSpeaking ? colors.danger : colors.accent}
          onPress={listen}
        />
        <Action icon="flag-outline" label="Report" onPress={report} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  language: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'Roboto-Medium',
    letterSpacing: 1,
    marginBottom: 10,
  },
  translated: {
    fontSize: 20,
    lineHeight: 32,
    color: colors.text,
    fontFamily: 'Roboto-Regular',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 4,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  actionText: { fontSize: 14, fontFamily: 'Roboto-Medium' },
});
