import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';

// A soft wash of the brand color that gives the glass surfaces something to refract.
export default function Backdrop() {
  const { colors } = useTheme();
  return (
    <LinearGradient
      colors={[colors.glow, 'rgba(249, 115, 22, 0)']}
      style={styles.glow}
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', top: -320, left: 0, right: 0, height: 640 },
});
