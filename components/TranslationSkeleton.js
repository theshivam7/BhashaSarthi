import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';
import { space, useTheme } from '../theme';
import Card from './ui/Card';

export default function TranslationSkeleton() {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) return undefined;
    const fade = (toValue) => Animated.timing(opacity, { toValue, duration: 600, useNativeDriver: true });
    const pulse = Animated.loop(Animated.sequence([fade(0.35), fade(1)]));
    pulse.start();
    return () => pulse.stop();
  }, [opacity, reduceMotion]);

  return (
    <Card accessible accessibilityLabel="Translating" accessibilityState={{ busy: true }}>
      <Animated.View style={[styles.lines, { opacity }]}>
        {['32%', '92%', '68%'].map((width) => (
          <View key={width} style={[styles.line, { width, backgroundColor: colors.surfaceAlt }]} />
        ))}
      </Animated.View>
    </Card>
  );
}

const styles = StyleSheet.create({
  lines: { gap: space.m, paddingVertical: space.xs },
  line: { height: 18, borderRadius: 9 },
});
