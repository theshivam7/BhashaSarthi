import AsyncStorage from '@react-native-async-storage/async-storage';
import { addRecent, addToHistory, togglePin } from './translation.js';

const HISTORY = 'translationHistory';
const RECENT = 'recentLanguages';
const APPEARANCE = 'appearance';

async function read(key, fallback) {
  const saved = await AsyncStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

const write = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));

export const loadHistory = () => read(HISTORY, []);

// Each change returns the new history.
async function changeHistory(change) {
  const history = change(await loadHistory());
  await write(HISTORY, history);
  return history;
}

export const saveTranslation = (entry) => changeHistory((history) => addToHistory(history, entry));
export const togglePinned = (entry) => changeHistory((history) => togglePin(history, entry));
export const deleteTranslation = (timestamp) =>
  changeHistory((history) => history.filter((entry) => entry.timestamp !== timestamp));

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
