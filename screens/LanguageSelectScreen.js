import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LanguageItem from '../components/LanguageItem';
import colors from '../utils/colors';
import languages from '../utils/supportedLanguages';

export default function LanguageSelectScreen({ navigation, route }) {
  const { side, selected } = route.params;
  const [query, setQuery] = useState('');

  useEffect(() => {
    navigation.setOptions({
      headerTitle: side === 'from' ? 'Translate from' : 'Translate to',
      headerRight: () => (
        <TouchableOpacity
          style={styles.close}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, side]);

  const search = query.trim().toLowerCase();
  const codes = Object.keys(languages).filter((code) =>
    languages[code].toLowerCase().includes(search),
  );

  // popTo returns to the open app screen; navigate would stack a second copy of it.
  const select = (code) =>
    navigation.popTo('Main', { screen: 'Translate', params: { side, code } });

  return (
    <View style={styles.screen}>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholder="Search language..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
          keyboardAppearance="dark"
          accessibilityLabel="Search language"
        />
      </View>
      <FlatList
        data={codes}
        keyExtractor={(code) => code}
        renderItem={({ item }) => (
          <LanguageItem
            text={languages[item]}
            selected={item === selected}
            onPress={() => select(item)}
          />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingBottom: 30 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, minHeight: 44, fontSize: 15, color: colors.text, fontFamily: 'Roboto-Regular' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
