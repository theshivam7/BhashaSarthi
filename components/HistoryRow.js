import { StyleSheet, Text, useWindowDimensions, View, ScrollView } from 'react-native';
import { CONTENT_WIDTH, radius, space, type, useTheme } from '../theme';
import languages from '../utils/supportedLanguages';
import Icon from './ui/Icon';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';

const DELETE_WIDTH = 88;

// Swiping left reveals Delete, using the platform's own scrolling physics.
export default function HistoryRow({ entry, onOpen, onPin, onDelete }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const rowWidth = Math.min(width, CONTENT_WIDTH) - space.l * 2;

  return (
    <ScrollView
      horizontal
      style={[styles.row, { width: rowWidth }]}
      showsHorizontalScrollIndicator={false}
      snapToOffsets={[0, DELETE_WIDTH]}
      decelerationRate="fast"
    >
      <PressableScale
        scaleTo={0.98}
        onPress={onOpen}
        accessibilityLabel={`${languages[entry.from]?.name} to ${languages[entry.to]?.name}, ${entry.original}, ${entry.translated}${entry.pinned ? ', pinned' : ''}`}
        accessibilityHint="Opens this translation"
        accessibilityActions={[
          { name: 'pin', label: entry.pinned ? 'Unpin' : 'Pin' },
          { name: 'delete', label: 'Delete' },
        ]}
        onAccessibilityAction={(event) => (event.nativeEvent.actionName === 'pin' ? onPin() : onDelete())}
        style={[styles.card, { width: rowWidth, backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.header}>
          <Text style={[type.caption, styles.pair, { color: colors.accent }]}>
            {languages[entry.from]?.name ?? entry.from} → {languages[entry.to]?.name ?? entry.to}
          </Text>
          <IconButton
            icon={entry.pinned ? 'starFilled' : 'star'}
            label={entry.pinned ? 'Unpin translation' : 'Pin translation'}
            onPress={onPin}
          />
        </View>
        <Text style={[type.body, { color: colors.textMuted }]} numberOfLines={2}>{entry.original}</Text>
        <Text style={[type.title, styles.translated, { color: colors.text }]} numberOfLines={3}>
          {entry.translated}
        </Text>
      </PressableScale>
      <View style={styles.deleteSlot}>
        <PressableScale
          onPress={onDelete}
          accessibilityLabel="Delete translation"
          style={[styles.delete, { backgroundColor: colors.danger }]}
        >
          <Icon name="delete" size={24} color={colors.onDanger} />
        </PressableScale>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { alignSelf: 'center', marginBottom: space.m },
  card: {
    padding: space.l,
    gap: space.xs,
    borderRadius: radius.large,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: -space.s, marginRight: -space.s },
  pair: { flex: 1 },
  translated: { fontWeight: '600' },
  deleteSlot: { width: DELETE_WIDTH, paddingLeft: space.s },
  delete: {
    flex: 1,
    borderRadius: radius.large,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
