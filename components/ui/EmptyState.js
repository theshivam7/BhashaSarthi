import { StyleSheet, Text, View } from 'react-native';
import { radius, space, type, useTheme } from '../../theme';
import Icon from './Icon';

export default function EmptyState({ icon, title, message }) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
        <Icon name={icon} size={36} color={colors.onAccentSoft} />
      </View>
      <Text style={[type.title, styles.text, { color: colors.text }]}>{title}</Text>
      <Text style={[type.body, styles.text, { color: colors.textMuted }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', padding: space.xxl, gap: space.s },
  badge: {
    width: 88,
    height: 88,
    borderRadius: radius.large,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.m,
  },
  text: { textAlign: 'center' },
});
