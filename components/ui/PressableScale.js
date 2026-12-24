import { useState } from 'react';
import { Animated, Platform, Pressable } from 'react-native';
import useReduceMotion from '../../hooks/useReduceMotion';
import { useTheme } from '../../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Spring press feedback on both platforms, plus a ripple on Android.
export default function PressableScale({ style, scaleTo = 0.96, dimmed = true, disabled, ...props }) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(1));

  const springTo = (toValue) => {
    if (reduceMotion) return;
    Animated.spring(scale, { toValue, speed: 40, bounciness: 8, useNativeDriver: true }).start();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      disabled={disabled}
      onPressIn={() => springTo(scaleTo)}
      onPressOut={() => springTo(1)}
      android_ripple={{ color: colors.ripple, foreground: true }}
      style={[
        style,
        { transform: [{ scale }] },
        Platform.OS === 'android' && { overflow: 'hidden' },
        disabled && dimmed && { opacity: 0.45 },
      ]}
    />
  );
}
