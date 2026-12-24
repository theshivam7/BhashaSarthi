import { StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from '../../theme';

export default function Card({ style, ...props }) {
  const { colors } = useTheme();
  return (
    <View
      {...props}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.large,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.l,
    boxShadow: '0 8px 28px rgba(20, 8, 0, 0.08)',
  },
});
