import { useLayoutEffect } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';
import Appear from '../components/ui/Appear';
import Card from '../components/ui/Card';
import { ListGroup, ListRow } from '../components/ui/ListGroup';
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
      {page.sections.map(([heading, body], index) => (
        <Appear key={heading} delay={index * 40}>
          <Card style={styles.card}>
            <Text style={[type.label, { color: colors.text }]} accessibilityRole="header">{heading}</Text>
            <Text style={[type.body, { color: colors.textMuted }]} selectable>{body}</Text>
          </Card>
        </Appear>
      ))}
      {page.links && (
        <ListGroup>
          {page.links.map(([icon, title, url]) => (
            <ListRow key={url} icon={icon} title={title} onPress={() => Linking.openURL(url)} />
          ))}
        </ListGroup>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: space.s } });
