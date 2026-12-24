import { useEffect, useLayoutEffect, useState } from 'react';
import { Platform, SectionList, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import IconButton from '../components/ui/IconButton';
import PressableScale from '../components/ui/PressableScale';
import { useTranslator } from '../hooks/useTranslator';
import { CONTENT_WIDTH, radius, space, type, useTheme } from '../theme';
import { tap } from '../utils/haptics';
import { loadRecent } from '../utils/storage';
import languages from '../utils/supportedLanguages';
import { AUTO, searchLanguages } from '../utils/translation';

const DETECT = { name: 'Detect language', native: 'Detect language' };

export default function LanguageSelectScreen({ navigation, route }) {
  const { side } = route.params;
  const { colors } = useTheme();
  const { pair, chooseLanguage } = useTranslator();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    loadRecent()
      .then(setRecent)
      .catch((error) => console.warn('Could not load recent languages:', error.message));
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: side === 'from' ? 'Translate from' : 'Translate to',
      headerSearchBarOptions: {
        placeholder: 'Search languages',
        onChangeText: (event) => setQuery(event.nativeEvent.text),
        onCancelButtonPress: () => setQuery(''),
        onClose: () => setQuery(''),
        hideWhenScrolling: false,
        tintColor: colors.accent,
        textColor: colors.text,
      },
      headerLeft:
        Platform.OS === 'ios'
          ? () => <IconButton icon="close" label="Close" onPress={() => navigation.goBack()} />
          : undefined,
    });
  }, [navigation, side, colors]);

  const select = (code) => {
    tap();
    chooseLanguage(side, code);
    navigation.goBack();
  };

  const all = searchLanguages(languages, query);
  const detect = side === 'from' && DETECT.name.toLowerCase().includes(query.trim().toLowerCase());
  const sections = [
    { title: '', data: detect ? [AUTO] : [] },
    { title: 'Recent', data: query ? [] : recent.filter((code) => languages[code]) },
    { title: 'All languages', data: all },
  ].filter((section) => section.data.length > 0);

  const renderItem = ({ item }) => {
    const { name, native } = item === AUTO ? DETECT : languages[item];
    const selected = item === pair[side];
    return (
      <PressableScale
        scaleTo={0.98}
        onPress={() => select(item)}
        accessibilityLabel={name}
        accessibilityState={{ selected }}
        style={[
          styles.row,
          {
            backgroundColor: selected ? colors.accentSoft : colors.surface,
            borderColor: selected ? colors.accent : colors.border,
          },
        ]}
      >
        <View style={styles.names}>
          <Text style={[type.title, { color: selected ? colors.onAccentSoft : colors.text }]}>{native}</Text>
          {native !== name && (
            <Text style={[type.caption, { color: selected ? colors.onAccentSoft : colors.textMuted }]}>{name}</Text>
          )}
        </View>
        {selected && <Icon name="check" size={24} color={colors.onAccentSoft} />}
      </PressableScale>
    );
  };

  return (
    <SectionList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      sections={sections}
      keyExtractor={(code, index) => `${code}-${index}`}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) =>
        section.title !== '' && (
          <Text style={[type.caption, styles.heading, { color: colors.textMuted }]} accessibilityRole="header">
            {section.title}
          </Text>
        )
      }
      renderItem={renderItem}
      ListEmptyComponent={<EmptyState icon="translate" title="No matches" message="Try another name." />}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    paddingBottom: space.xxl * 2,
  },
  heading: { paddingHorizontal: space.s, paddingVertical: space.s, textTransform: 'uppercase', letterSpacing: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    marginBottom: space.s,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    borderRadius: radius.medium,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  names: { flex: 1 },
});
