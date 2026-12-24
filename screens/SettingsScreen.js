import { useEffect, useState } from 'react';
import { Alert, Image, Linking, StyleSheet, Text, View } from 'react-native';
import { version } from '../package.json';
import Appear from '../components/ui/Appear';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import { ListGroup, ListRow } from '../components/ui/ListGroup';
import PressableScale from '../components/ui/PressableScale';
import Screen from '../components/ui/Screen';
import SegmentedControl from '../components/ui/SegmentedControl';
import { useTranslator } from '../hooks/useTranslator';
import { radius, space, type, useTheme } from '../theme';
import { applyAppearance } from '../utils/appearance';
import { SUPPORT_EMAIL } from '../utils/content';
import { succeed, tap } from '../utils/haptics';
import { loadAppearance, saveAppearance } from '../utils/storage';

const APPEARANCES = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

const confirmDeleteHistory = (deleteHistory) =>
  Alert.alert('Delete history', 'Remove all saved translations from this phone, including pinned ones?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        try {
          await deleteHistory();
          succeed();
          Alert.alert('Done', 'Translation history deleted.');
        } catch {
          Alert.alert('Could not delete history', 'Please try again.');
        }
      },
    },
  ]);

const contactSupport = async () => {
  try {
    await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=BhashaSarthi%20support%20(v${version})`);
  } catch {
    Alert.alert('No email app', `Write to ${SUPPORT_EMAIL}.`);
  }
};

export default function SettingsScreen({ navigation }) {
  const { colors } = useTheme();
  const { consent, deleteHistory } = useTranslator();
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
      <Appear>
        <PressableScale scaleTo={0.98} onPress={openPage('about')} accessibilityLabel="About BhashaSarthi">
          <Card style={styles.identity}>
            <Image source={require('../assets/icon.png')} style={styles.appIcon} />
            <View style={styles.identityText}>
              <Text style={[type.title, { color: colors.text }]}>BhashaSarthi</Text>
              <Text style={[type.caption, { color: colors.textMuted }]}>English and 21 Indian languages</Text>
              <Text style={[type.caption, { color: colors.textMuted }]}>Version {version}</Text>
            </View>
            <Icon name="chevron" size={18} color={colors.textMuted} />
          </Card>
        </PressableScale>
      </Appear>

      <Appear delay={60}>
        <ListGroup title="Appearance">
          <View style={styles.segmented}>
            <SegmentedControl options={APPEARANCES} value={appearance} onChange={changeAppearance} />
          </View>
        </ListGroup>
      </Appear>

      <Appear delay={120}>
        <ListGroup title="Privacy">
          <ListRow
            icon="consent"
            title="AI data sharing"
            value={consent ? 'On' : 'Off'}
            onPress={() => navigation.navigate('Consent')}
          />
          <ListRow icon="privacy" title="Privacy Policy" onPress={openPage('privacy')} />
          <ListRow icon="terms" title="Terms of Use" onPress={openPage('terms')} />
          <ListRow icon="delete" title="Delete history" destructive onPress={() => confirmDeleteHistory(deleteHistory)} />
        </ListGroup>
      </Appear>

      <Appear delay={180}>
        <ListGroup title="Help">
          <ListRow icon="feedback" title="Contact support" onPress={contactSupport} />
        </ListGroup>
      </Appear>

    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  appIcon: { width: 64, height: 64, borderRadius: radius.medium },
  identityText: { flex: 1, gap: 2 },
  segmented: { padding: space.s },
});
