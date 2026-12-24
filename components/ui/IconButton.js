import { StyleSheet } from 'react-native';
import { MIN_TOUCH, radius, useTheme } from '../../theme';
import Icon from './Icon';
import PressableScale from './PressableScale';

const VARIANTS = {
  plain: (colors) => [undefined, colors.textMuted],
  soft: (colors) => [colors.accentSoft, colors.onAccentSoft],
  filled: (colors) => [colors.accent, colors.onAccent],
  danger: (colors) => [colors.danger, colors.onDanger],
};

export default function IconButton({ icon, label, variant = 'plain', size = MIN_TOUCH, style, ...props }) {
  const { colors } = useTheme();
  const [background, foreground] = VARIANTS[variant](colors);
  return (
    <PressableScale
      {...props}
      scaleTo={0.9}
      accessibilityLabel={label}
      style={[styles.button, { width: size, height: size, backgroundColor: background }, style]}
    >
      <Icon name={icon} size={Math.round(size * 0.46)} color={foreground} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
});
