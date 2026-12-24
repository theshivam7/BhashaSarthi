import { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { version } from '../package.json';
import { ListGroup, ListRow } from '../components/ui/ListGroup';
import PressableScale from '../components/ui/PressableScale';
import Screen from '../components/ui/Screen';
import SegmentedControl from '../components/ui/SegmentedControl';
import { MIN_TOUCH, space, type, useTheme } from '../theme';
import { applyAppearance } from '../utils/appearance';
import { SUPPORT_EMAIL } from '../utils/content';
import { succeed, tap } from '../utils/haptics';
import { clearHistory, loadAppearance, saveAppearance } from '../utils/storage';

const APPEARANCES = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

const confirmClearHistory = () =>
  Alert.alert('Clear History', 'Remove all saved translations?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Clear',
      style: 'destructive',
      onPress: async () => {
        try {
          await clearHistory();
          succeed();
          Alert.alert('Done', 'Translation history cleared.');
        } catch {
          Alert.alert('Could not clear history', 'Please try again.');
        }
      },
    },
  ]);

const sendFeedback = async () => {
  try {
    await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=BhashaSarthi%20Feedback`);
  } catch {
    Alert.alert('No email app', `Send your feedback to ${SUPPORT_EMAIL}.`);
  }
};

export default function SettingsScreen({ navigation }) {
  const { colors } = useTheme();
  const [appearance, setAppearance] = useState('system');

  useEffect(() => {
    loadAppearance().then(setAppearance);
  }, []);

  const changeAppearance = (value) => {
    tap();
    setAppearance(value);
    applyAppearance(value);
    saveAppearance(value).catch((error) => console.warn('Could not save:', error.message));
  };

  const openPage = (page) => () => navigation.navigate('Info', { page });

  return (
    <Screen>
      <ListGroup title="Appearance">
        <View style={styles.segmented}>
          <SegmentedControl options={APPEARANCES} value={appearance} onChange={changeAppearance} />
        </View>
      </ListGroup>
      <ListGroup title="Support">
        <ListRow icon="feedback" title="Send Feedback" onPress={sendFeedback} />
      </ListGroup>
      <ListGroup title="About">
        <ListRow icon="info" title="About BhashaSarthi" onPress={openPage('about')} />
        <ListRow icon="terms" title="Terms & Conditions" onPress={openPage('terms')} />
        <ListRow icon="privacy" title="Privacy Policy" onPress={openPage('privacy')} />
      </ListGroup>
      <ListGroup title="Your data">
        <ListRow icon="delete" title="Clear History" destructive onPress={confirmClearHistory} />
      </ListGroup>

      <View style={styles.footer}>
        <Text style={[type.caption, { color: colors.textMuted }]}>Powered by Google Gemini · v{version}</Text>
        <PressableScale
          accessibilityRole="link"
          style={styles.link}
          onPress={() => Linking.openURL('https://www.linkedin.com/in/theshivam7/')}
        >
          <Text style={[type.label, { color: colors.accent }]}>Made by Shivam Sharma</Text>
        </PressableScale>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmented: { padding: space.s },
  footer: { alignItems: 'center', marginTop: space.l },
  link: { minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: space.l },
});
