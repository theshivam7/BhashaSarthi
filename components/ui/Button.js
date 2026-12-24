import { useState } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet, Text } from 'react-native';
import { radius, space, type, useTheme } from '../../theme';
import Glass from './Glass';
import Icon from './Icon';
import PressableScale from './PressableScale';

export default function Button({ title, icon, busy, disabled, onPress }) {
  const { colors } = useTheme();
  const [pressed] = useState(() => new Animated.Value(0));
  const inactive = disabled || busy;
  const background = disabled ? colors.surfaceAlt : colors.accent;
  const foreground = disabled ? colors.textMuted : colors.onAccent;

  // Material 3 Expressive: the pill squares off slightly while pressed.
  const morphTo = (toValue) =>
    Animated.spring(pressed, { toValue, speed: 30, bounciness: 6, useNativeDriver: false }).start();
  const morph = Platform.OS === 'android' && {
    borderRadius: pressed.interpolate({ inputRange: [0, 1], outputRange: [32, radius.medium] }),
    overflow: 'hidden',
  };

  return (
    <PressableScale
      onPress={onPress}
      onTouchStart={() => morphTo(1)}
      onTouchEnd={() => morphTo(0)}
      onTouchCancel={() => morphTo(0)}
      disabled={inactive}
      dimmed={false}
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy }}
      scaleTo={0.97}
    >
      <Animated.View style={[styles.shape, morph]}>
        <Glass style={styles.fill} tint={background} interactive>
          {busy ? (
            <ActivityIndicator color={foreground} />
          ) : (
            <>
              <Icon name={icon} size={20} color={foreground} />
              <Text style={[type.label, styles.title, { color: foreground }]}>{title}</Text>
            </>
          )}
        </Glass>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  shape: { borderRadius: radius.full },
  fill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    minHeight: 58,
    borderRadius: radius.full,
  },
  title: { fontSize: 17 },
});
