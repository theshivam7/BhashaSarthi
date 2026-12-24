import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import useReduceMotion from '../../hooks/useReduceMotion';
import { MIN_TOUCH, radius, space, type, useTheme } from '../../theme';
import PressableScale from './PressableScale';

export default function SegmentedControl({ options, value, onChange }) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const index = options.findIndex((option) => option.value === value);
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(index));
  const segment = width / options.length;

  useEffect(() => {
    if (reduceMotion) position.setValue(index);
    else Animated.spring(position, { toValue: index, speed: 16, bounciness: 7, useNativeDriver: true }).start();
  }, [index, position, reduceMotion]);

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]} accessibilityRole="radiogroup">
      <View style={styles.row} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <Animated.View
            style={[
              styles.pill,
              { width: segment, backgroundColor: colors.accent, transform: [{ translateX: Animated.multiply(position, segment) }] },
            ]}
          />
        )}
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <PressableScale
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option.value)}
              style={styles.segment}
            >
              <Text style={[type.label, { color: selected ? colors.onAccent : colors.text }]}>
                {option.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: radius.full, padding: space.xs },
  row: { flexDirection: 'row' },
  pill: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.full },
  segment: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
});
