import { useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { radius, space, type, useTheme } from '../theme';
import { tap } from '../utils/haptics';
import languages from '../utils/supportedLanguages';
import Appear from './ui/Appear';
import Glass from './ui/Glass';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';

function LanguageButton({ label, code, disabled, onPress }) {
  const { colors } = useTheme();
  const { name, native } = languages[code];
  return (
    <PressableScale
      style={styles.button}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`${label}: ${name}. Change language`}
    >
      <Text style={[type.caption, { color: colors.textMuted }]}>{label}</Text>
      <Appear key={code} offset={8} style={styles.names}>
        <Text style={[type.title, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
          {name}
        </Text>
        <Text style={[type.caption, { color: colors.accent }]} numberOfLines={1}>
          {native === name ? ' ' : native}
        </Text>
      </Appear>
    </PressableScale>
  );
}

export default function LanguageBar({ pair, disabled, onPick, onSwap }) {
  const [turns] = useState(() => new Animated.Value(0));
  const count = useRef(0);

  const swap = () => {
    tap();
    count.current += 1;
    Animated.spring(turns, { toValue: count.current, bounciness: 8, useNativeDriver: true }).start();
    onSwap();
  };
  const rotate = turns.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <Glass style={styles.bar}>
      <LanguageButton label="From" code={pair.from} disabled={disabled} onPress={() => onPick('from')} />
      <Animated.View style={{ transform: [{ rotate }] }}>
        <IconButton icon="swap" label="Swap languages" variant="soft" size={52} disabled={disabled} onPress={swap} />
      </Animated.View>
      <LanguageButton label="To" code={pair.to} disabled={disabled} onPress={() => onPick('to')} />
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.s,
    borderRadius: radius.large,
    borderCurve: 'continuous',
  },
  names: { alignItems: 'center', alignSelf: 'stretch' },
  button: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.s,
    paddingHorizontal: space.xs,
    borderRadius: radius.medium,
  },
});
