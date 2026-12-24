import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../utils/colors';
import languages from '../utils/supportedLanguages';

function LanguageButton({ label, code, disabled, onPress }) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${languages[code]}. Change language`}
    >
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Text style={styles.language} numberOfLines={1}>{languages[code]}</Text>
    </TouchableOpacity>
  );
}

export default function LanguageBar({ pair, disabled, onPick, onSwap }) {
  return (
    <View style={styles.card}>
      <LanguageButton label="From" code={pair.from} disabled={disabled} onPress={() => onPick('from')} />
      <TouchableOpacity
        style={styles.swap}
        onPress={onSwap}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel="Swap languages"
      >
        <MaterialCommunityIcons name="swap-horizontal" size={22} color={colors.text} />
      </TouchableOpacity>
      <LanguageButton label="To" code={pair.to} disabled={disabled} onPress={() => onPick('to')} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    padding: 8,
  },
  button: { flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8, gap: 4 },
  label: { fontSize: 11, color: colors.textMuted, fontFamily: 'Roboto-Medium', letterSpacing: 1 },
  language: { fontSize: 15, color: colors.accent, fontFamily: 'Roboto-Medium' },
  swap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
