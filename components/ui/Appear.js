import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import useReduceMotion from '../../hooks/useReduceMotion';

export default function Appear({ style, delay = 0, offset = 18, children }) {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(progress, { toValue: 1, delay, speed: 14, bounciness: 6, useNativeDriver: true }).start();
  }, [progress, delay]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [reduceMotion ? 0 : offset, 0] });

  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}
