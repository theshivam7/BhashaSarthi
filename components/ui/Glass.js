import { StyleSheet, View } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useTheme } from '../../theme';

const liquidGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

// Liquid Glass on iOS 26 and later; a tonal Material surface elsewhere.
export default function Glass({ style, tint, interactive, children, ...props }) {
  const { scheme, colors } = useTheme();

  if (liquidGlass) {
    return (
      <GlassView
        {...props}
        style={style}
        colorScheme={scheme}
        tintColor={tint}
        isInteractive={interactive}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      {...props}
      style={[
        { backgroundColor: tint ?? colors.surface, borderColor: colors.border },
        !tint && styles.outline,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ outline: { borderWidth: StyleSheet.hairlineWidth } });
