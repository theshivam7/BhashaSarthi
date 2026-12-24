import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Linking, Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import useReduceMotion from '../hooks/useReduceMotion';
import { useTranslator } from '../hooks/useTranslator';
import { radius, space, type, useTheme } from '../theme';
import { SUPPORT_EMAIL } from '../utils/content';
import { succeed, tap } from '../utils/haptics';
import languages from '../utils/supportedLanguages';
import { hasVoice } from '../utils/translation';
import Card from './ui/Card';
import Icon from './ui/Icon';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';

function Action({ icon, label, active, onPress }) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [pop] = useState(() => new Animated.Value(1));

  // The icon bounces when an action switches on, such as after copying.
  useEffect(() => {
    if (!active || reduceMotion) return;
    pop.setValue(0.6);
    Animated.spring(pop, { toValue: 1, speed: 20, bounciness: 16, useNativeDriver: true }).start();
  }, [active, reduceMotion, pop]);

  return (
    <PressableScale style={styles.action} onPress={onPress} accessibilityLabel={label}>
      <Animated.View
        style={[styles.actionIcon, { backgroundColor: active ? colors.accent : colors.accentSoft, transform: [{ scale: pop }] }]}
      >
        <Icon name={icon} size={20} color={active ? colors.onAccent : colors.onAccentSoft} />
      </Animated.View>
      <Text style={[type.caption, { color: colors.textMuted }]}>{label}</Text>
    </PressableScale>
  );
}

// Give this a key per translation so that the copied and speaking states reset.
export default function ResultCard({ result }) {
  const { colors } = useTheme();
  const { from, to, original, translated, romanized, auto, timestamp } = result;
  const { history, togglePin } = useTranslator();
  const pinned = history.some((entry) => entry.timestamp === timestamp && entry.pinned);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const copiedTimer = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(copiedTimer.current);
      Speech.stop();
    },
    [],
  );

  // Listen is offered only if the phone can speak this language. An empty list means it has not said yet.
  useEffect(() => {
    Speech.getAvailableVoicesAsync()
      .then((voices) => setCanListen(voices.length === 0 || hasVoice(voices, to)))
      .catch(() => setCanListen(false));
  }, [to]);

  const pin = () => {
    tap();
    togglePin(result).catch(() => Alert.alert('Could not pin', 'Please try again.'));
  };

  const copy = async () => {
    await Clipboard.setStringAsync(translated);
    succeed();
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  };

  const share = () =>
    Share.share({ message: `${original}\n\n${translated}\n\nTranslated by BhashaSarthi` });

  const listen = async () => {
    tap();
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    const done = () => setIsSpeaking(false);
    setIsSpeaking(true);
    Speech.speak(translated, { language: to, rate: 0.9, onDone: done, onStopped: done, onError: done });
  };

  const report = async () => {
    const subject = encodeURIComponent('BhashaSarthi translation report');
    const body = encodeURIComponent(
      `${languages[from].name} to ${languages[to].name}\n\nOriginal:\n${original}\n\nTranslation:\n${translated}\n\nWhat is wrong:\n`,
    );
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
    } catch {
      Alert.alert('No email app', `Send your report to ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.heading}>
          {auto && (
            <Text style={[type.caption, { color: colors.textMuted }]}>Detected {languages[from].name}</Text>
          )}
          <Text style={[type.caption, { color: colors.accent }]}>
            {[...new Set([languages[to].name, languages[to].native])].join(' · ')}
          </Text>
        </View>
        <IconButton
          icon={pinned ? 'starFilled' : 'star'}
          label={pinned ? 'Unpin translation' : 'Pin translation'}
          variant={pinned ? 'soft' : 'plain'}
          onPress={pin}
        />
      </View>
      <Text style={[type.output, { color: colors.text }]} selectable>{translated}</Text>
      {romanized && (
        <Text style={[type.body, styles.romanized, { color: colors.textMuted }]} selectable>{romanized}</Text>
      )}
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Action icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : 'Copy'} active={copied} onPress={copy} />
        {canListen && (
          <Action icon={isSpeaking ? 'stop' : 'listen'} label={isSpeaking ? 'Stop' : 'Listen'} active={isSpeaking} onPress={listen} />
        )}
        <Action icon="share" label="Share" onPress={share} />
        <Action icon="report" label="Report" onPress={report} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: space.xs },
  heading: { flex: 1 },
  romanized: { marginTop: space.s },
  actions: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: space.l,
    paddingTop: space.m,
  },
  action: { flex: 1, alignItems: 'center', gap: space.xs, borderRadius: radius.small },
  actionIcon: {
    width: 48,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
