import AsyncStorage from '@react-native-async-storage/async-storage';
import { addRecent, addToHistory } from './translation.js';

const HISTORY = 'translationHistory';
const RECENT = 'recentLanguages';
const APPEARANCE = 'appearance';

async function read(key, fallback) {
  const saved = await AsyncStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

const write = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));

export const loadHistory = () => read(HISTORY, []);

export async function saveTranslation(entry) {
  await write(HISTORY, addToHistory(await loadHistory(), entry));
}

export async function deleteTranslation(timestamp) {
  const history = (await loadHistory()).filter((entry) => entry.timestamp !== timestamp);
  await write(HISTORY, history);
  return history;
}

// 'lastTranslation' was written by v2.0 and must be erased along with the history.
export const clearHistory = () => AsyncStorage.multiRemove([HISTORY, RECENT, 'lastTranslation']);

export const loadRecent = () => read(RECENT, []);

export async function saveRecent(code) {
  await write(RECENT, addRecent(await loadRecent(), code));
}

export const loadConsent = () => read('aiConsent', false);
export const saveConsent = (value) => write('aiConsent', value);

export const loadAppearance = () => read(APPEARANCE, 'system');
export const saveAppearance = (value) => write(APPEARANCE, value);
