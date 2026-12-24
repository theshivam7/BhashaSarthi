import AsyncStorage from '@react-native-async-storage/async-storage';
import { addToHistory } from './translation.js';

const KEY = 'translationHistory';

export async function loadHistory() {
  const saved = await AsyncStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : [];
}

const saveHistory = (history) => AsyncStorage.setItem(KEY, JSON.stringify(history));

export async function saveTranslation(entry) {
  await saveHistory(addToHistory(await loadHistory(), entry));
}

export async function deleteTranslation(timestamp) {
  const history = (await loadHistory()).filter((entry) => entry.timestamp !== timestamp);
  await saveHistory(history);
  return history;
}

// 'lastTranslation' was written by v2.0 and must be erased along with the history.
export const clearHistory = () => AsyncStorage.multiRemove([KEY, 'lastTranslation']);
