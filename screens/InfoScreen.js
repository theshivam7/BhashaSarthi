import { useLayoutEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Card from '../components/ui/Card';
import Screen from '../components/ui/Screen';
import { space, type, useTheme } from '../theme';
import { PAGES } from '../utils/content';

export default function InfoScreen({ navigation, route }) {
  const { colors } = useTheme();
  const page = PAGES[route.params.page];

  useLayoutEffect(() => {
    navigation.setOptions({ title: page.title });
  }, [navigation, page]);

  return (
    <Screen>
      {page.sections.map(([heading, body]) => (
        <Card key={heading} style={styles.card}>
          <Text style={[type.label, { color: colors.text }]} accessibilityRole="header">{heading}</Text>
          <Text style={[type.body, { color: colors.textMuted }]} selectable>{body}</Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: space.s } });
