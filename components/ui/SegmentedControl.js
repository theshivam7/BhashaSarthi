import { StyleSheet, Text, View } from 'react-native';
import { MIN_TOUCH, radius, space, type, useTheme } from '../../theme';
import PressableScale from './PressableScale';

export default function SegmentedControl({ options, value, onChange }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && { backgroundColor: colors.accent }]}
          >
            <Text style={[type.label, { color: selected ? colors.onAccent : colors.text }]}>
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.full, padding: space.xs, gap: space.xs },
  segment: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
});
