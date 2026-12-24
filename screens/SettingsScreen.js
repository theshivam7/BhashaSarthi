import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { version } from '../package.json';
import colors from '../utils/colors';
import { SUPPORT_EMAIL } from '../utils/content';
import { clearHistory } from '../utils/storage';

const confirmClearHistory = () =>
  Alert.alert('Clear History', 'Remove all saved translations?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Clear',
      style: 'destructive',
      onPress: async () => {
        try {
          await clearHistory();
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
  const openPage = (page) => () => navigation.navigate('Info', { page });
  const rows = [
    { title: 'Clear History', icon: 'trash-outline', onPress: confirmClearHistory },
    { title: 'Send Feedback', icon: 'chatbubble-outline', onPress: sendFeedback },
    { title: 'About BhashaSarthi', icon: 'information-circle-outline', onPress: openPage('about') },
    { title: 'Terms & Conditions', icon: 'document-text-outline', onPress: openPage('terms') },
    { title: 'Privacy Policy', icon: 'shield-checkmark-outline', onPress: openPage('privacy') },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        {rows.map((row, index) => (
          <TouchableOpacity
            key={row.title}
            style={[styles.row, index === 0 && styles.firstRow]}
            onPress={row.onPress}
            accessibilityRole="button"
          >
            <Ionicons name={row.icon} size={22} color={colors.accent} style={styles.rowIcon} />
            <Text style={styles.rowText}>{row.title}</Text>
            <MaterialIcons name="chevron-right" size={20} color={colors.darkGrey} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Powered by Google Gemini</Text>
        <Text style={styles.footerText}>v{version}</Text>
        <TouchableOpacity
          style={styles.link}
          onPress={() => Linking.openURL('https://www.linkedin.com/in/theshivam7/')}
          accessibilityRole="link"
        >
          <Text style={styles.linkText}>Made by Shivam Sharma</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  firstRow: { borderTopWidth: 0 },
  rowIcon: { width: 36, marginRight: 14, textAlign: 'center' },
  rowText: { flex: 1, fontSize: 15, color: colors.text, fontFamily: 'Roboto-Regular' },
  footer: { alignItems: 'center', marginTop: 36, gap: 6 },
  footerText: { fontSize: 13, color: colors.textMuted, fontFamily: 'Roboto-Regular' },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: {
    fontSize: 13,
    color: colors.accent,
    fontFamily: 'Roboto-Medium',
    textDecorationLine: 'underline',
  },
});
