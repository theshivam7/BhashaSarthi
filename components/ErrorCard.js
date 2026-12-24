import { StyleSheet, Text, View } from 'react-native';
import { space, type, useTheme } from '../theme';
import Card from './ui/Card';
import Icon from './ui/Icon';
import IconButton from './ui/IconButton';

export default function ErrorCard({ error, onRetry, onDismiss }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card} accessibilityRole="alert">
      <Icon name="warning" size={24} color={colors.danger} />
      <View style={styles.text}>
        <Text style={[type.label, { color: colors.text }]}>{error.title}</Text>
        <Text style={[type.caption, { color: colors.textMuted }]}>{error.message}</Text>
      </View>
      {error.canRetry && <IconButton icon="retry" label="Try again" variant="soft" onPress={onRetry} />}
      <IconButton icon="close" label="Dismiss" onPress={onDismiss} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingRight: space.s },
  text: { flex: 1, gap: 2 },
});
