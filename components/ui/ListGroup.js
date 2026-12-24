import { Children } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, space, type, useTheme } from '../../theme';
import Icon from './Icon';
import PressableScale from './PressableScale';

export function ListGroup({ title, children }) {
  const { colors } = useTheme();
  const rows = Children.toArray(children);
  return (
    <View style={styles.group}>
      {title && (
        <Text style={[type.caption, styles.title, { color: colors.textMuted }]} accessibilityRole="header">
          {title}
        </Text>
      )}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {rows.map((row, index) => (
          <View
            key={row.key}
            style={index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }}
          >
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

export function ListRow({ icon, title, value, destructive, onPress }) {
  const { colors } = useTheme();
  const color = destructive ? colors.danger : colors.text;
  return (
    <PressableScale onPress={onPress} scaleTo={0.985} style={styles.row} accessibilityLabel={value ? `${title}, ${value}` : title}>
      <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
        <Icon name={icon} size={20} color={destructive ? colors.danger : colors.onAccentSoft} />
      </View>
      <Text style={[type.body, styles.rowTitle, { color }]}>{title}</Text>
      {value && <Text style={[type.body, { color: colors.textMuted }]}>{value}</Text>}
      <Icon name="chevron" size={18} color={colors.textMuted} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.s },
  title: { paddingHorizontal: space.l, textTransform: 'uppercase', letterSpacing: 0.6 },
  card: {
    borderRadius: radius.large,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: 60,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.small,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { flex: 1 },
});
