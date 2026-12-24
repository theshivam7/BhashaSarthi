import { useLayoutEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Appear from '../components/ui/Appear';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import IconButton from '../components/ui/IconButton';
import PressableScale from '../components/ui/PressableScale';
import Screen from '../components/ui/Screen';
import { useTranslator } from '../hooks/useTranslator';
import { MIN_TOUCH, space, type, useTheme } from '../theme';
import { succeed, tap } from '../utils/haptics';

const POINTS = [
  ['translate', 'To translate, your text or voice recording is sent to Google\u2019s Gemini AI.'],
  ['privacy', 'Google may store it and have people review it. Do not include private or sensitive information.'],
  ['history', 'History stays on your phone. You can delete it, or turn this permission off, in Settings.'],
  ['info', 'You must be 18 or older to use translation.'],
];

export default function ConsentScreen({ navigation }) {
  const { colors } = useTheme();
  const { consent, changeConsent } = useTranslator();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft:
        Platform.OS === 'ios'
          ? () => <IconButton icon="close" label="Close" onPress={() => navigation.goBack()} />
          : undefined,
    });
  }, [navigation]);

  const choose = (value) => {
    if (value) succeed();
    else tap();
    changeConsent(value);
    navigation.goBack();
  };

  return (
    <Screen>
      <Appear style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
          <Icon name="consent" size={36} color={colors.onAccentSoft} />
        </View>
        <Text style={[type.output, styles.heading, { color: colors.text }]} accessibilityRole="header">
          {consent ? 'AI translation is on' : 'Before you translate'}
        </Text>
      </Appear>

      {POINTS.map(([icon, text], index) => (
        <Appear key={icon} delay={80 + index * 60}>
          <Card style={styles.point}>
            <Icon name={icon} size={22} color={colors.accent} />
            <Text style={[type.body, styles.pointText, { color: colors.text }]}>{text}</Text>
          </Card>
        </Appear>
      ))}

      <Appear delay={340} style={styles.actions}>
        {consent ? (
          <Button title="Turn off AI translation" icon="close" onPress={() => choose(false)} />
        ) : (
          <Button title="I am 18 or older. Agree" icon="check" onPress={() => choose(true)} />
        )}
        <PressableScale style={styles.link} onPress={() => navigation.goBack()}>
          <Text style={[type.label, { color: colors.textMuted }]}>{consent ? 'Keep it on' : 'Not now'}</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="link"
          style={styles.link}
          onPress={() => navigation.navigate('Info', { page: 'privacy' })}
        >
          <Text style={[type.label, { color: colors.accent }]}>Read the Privacy Policy</Text>
        </PressableScale>
      </Appear>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.m, paddingVertical: space.m },
  badge: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  heading: { textAlign: 'center' },
  point: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  pointText: { flex: 1 },
  actions: { marginTop: space.s },
  link: { minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
