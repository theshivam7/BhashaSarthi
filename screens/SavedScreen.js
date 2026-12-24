import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../utils/colors';
import { deleteTranslation, loadHistory } from '../utils/storage';
import languages from '../utils/supportedLanguages';

export default function SavedScreen() {
  const [history, setHistory] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory()
        .then(setHistory)
        .catch((error) => console.warn('Could not load history:', error.message));
    }, []),
  );

  const confirmDelete = (timestamp) =>
    Alert.alert('Delete', 'Remove this translation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setHistory(await deleteTranslation(timestamp));
          } catch {
            Alert.alert('Could not delete', 'Please try again.');
          }
        },
      },
    ]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{languages[item.from] ?? item.from}</Text>
          <MaterialIcons name="arrow-forward" size={12} color={colors.accent} />
          <Text style={styles.pillText}>{languages[item.to] ?? item.to}</Text>
        </View>
        <TouchableOpacity
          style={styles.delete}
          onPress={() => confirmDelete(item.timestamp)}
          accessibilityRole="button"
          accessibilityLabel="Delete translation"
        >
          <MaterialIcons name="delete-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      </View>
      <Text style={styles.original} numberOfLines={3}>{item.original}</Text>
      <View style={styles.divider} />
      <Text style={styles.translated} numberOfLines={3}>{item.translated}</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={history}
      renderItem={renderItem}
      keyExtractor={(item) => String(item.timestamp)}
      ListEmptyComponent={
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="time-outline" size={40} color={colors.accent} />
          </View>
          <Text style={styles.emptyTitle}>No history yet</Text>
          <Text style={styles.emptyText}>Your translations will appear here</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { flexGrow: 1, padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: { fontSize: 12, color: colors.accent, fontFamily: 'Roboto-Medium' },
  delete: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  original: { fontSize: 15, lineHeight: 22, color: colors.text, fontFamily: 'Roboto-Regular' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  translated: { fontSize: 15, lineHeight: 22, color: colors.textMuted, fontFamily: 'Roboto-Regular' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, color: colors.text, fontFamily: 'Roboto-Medium', marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.textMuted, fontFamily: 'Roboto-Regular', textAlign: 'center' },
});
