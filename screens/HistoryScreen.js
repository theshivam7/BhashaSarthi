import { useLayoutEffect, useState } from 'react';
import { Alert, SectionList, StyleSheet, Text } from 'react-native';
import HistoryRow from '../components/HistoryRow';
import Backdrop from '../components/ui/Backdrop';
import EmptyState from '../components/ui/EmptyState';
import { useTranslator } from '../hooks/useTranslator';
import { CONTENT_WIDTH, space, type, useTheme } from '../theme';
import { tap } from '../utils/haptics';
import { groupByDay, searchHistory } from '../utils/translation';

export default function HistoryScreen({ navigation }) {
  const { colors } = useTheme();
  const { open, history, togglePin, deleteEntry } = useTranslator();
  const [query, setQuery] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: {
        placeholder: 'Search history',
        onChangeText: (event) => setQuery(event.nativeEvent.text),
        onCancelButtonPress: () => setQuery(''),
        onClose: () => setQuery(''),
        tintColor: colors.accent,
        textColor: colors.text,
      },
    });
  }, [navigation, colors]);

  const confirmDelete = (timestamp) => {
    tap();
    Alert.alert('Delete', 'Remove this translation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEntry(timestamp);
          } catch {
            Alert.alert('Could not delete', 'Please try again.');
          }
        },
      },
    ]);
  };

  const pin = (entry) => {
    tap();
    togglePin(entry).catch(() => Alert.alert('Could not pin', 'Please try again.'));
  };

  const reuse = (entry) => {
    open(entry);
    navigation.navigate('Translate');
  };

  return (
    <SectionList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      sections={groupByDay(searchHistory(history, query))}
      keyExtractor={(entry) => String(entry.timestamp)}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={<Backdrop />}
      renderSectionHeader={({ section }) => (
        <Text style={[type.caption, styles.day, { color: colors.textMuted }]} accessibilityRole="header">
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => (
        <HistoryRow
          entry={item}
          onOpen={() => reuse(item)}
          onPin={() => pin(item)}
          onDelete={() => confirmDelete(item.timestamp)}
        />
      )}
      ListEmptyComponent={
        history.length === 0 ? (
          <EmptyState icon="history" title="No history yet" message="Your translations will appear here." />
        ) : (
          <EmptyState icon="history" title="No matches" message="Try a different word." />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, paddingVertical: space.s, paddingBottom: space.xxl * 2 },
  day: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
    paddingVertical: space.s,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
