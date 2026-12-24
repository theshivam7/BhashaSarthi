import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import colors from '../utils/colors';
import { PAGES } from '../utils/content';

export default function InfoScreen({ navigation, route }) {
  const page = PAGES[route.params.page];

  useEffect(() => {
    navigation.setOptions({ headerTitle: page.title });
  }, [navigation, page]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {page.sections.map(([heading, body]) => (
        <View key={heading} style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">{heading}</Text>
          <Text style={styles.body} selectable>{body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 48, gap: 20 },
  section: { gap: 6 },
  heading: { fontSize: 16, color: colors.text, fontFamily: 'Roboto-Medium' },
  body: { fontSize: 15, lineHeight: 23, color: colors.textMuted, fontFamily: 'Roboto-Regular' },
});
