import { createContext, use, useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { translate as requestTranslation } from '../services/gemini';
import { fail, succeed } from '../utils/haptics';
import * as storage from '../utils/storage';
import { AUTO, errorMessage, MAX_CHARS, pickLanguage, swapTranslation } from '../utils/translation';

const TranslatorContext = createContext(null);

export const useTranslator = () => use(TranslatorContext);

// Shared by the translate, history and language screens.
export function TranslatorProvider({ children }) {
  const [pair, setPair] = useState({ from: 'en', to: 'hi' });
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [consent, setConsent] = useState(false);
  const [history, setHistory] = useState([]);

  const open = (entry) => {
    setPair({ from: entry.auto ? AUTO : entry.from, to: entry.to });
    setText(entry.original);
    setResult(entry);
    setError(null);
  };

  useEffect(() => {
    storage
      .loadHistory()
      .then((saved) => {
        setHistory(saved);
        if (saved.length > 0) open(saved[0]);
      })
      .catch((reason) => console.warn('Could not load history:', reason.message));
    storage
      .loadConsent()
      .then(setConsent)
      .catch((reason) => console.warn('Could not load consent:', reason.message));
  }, []);

  // Permission to send text and recordings to Google, asked before the first request.
  const changeConsent = (value) => {
    setConsent(value);
    storage.saveConsent(value).catch((reason) => console.warn('Could not save:', reason.message));
  };

  const remember = async (translation) => {
    const entry = { ...translation, timestamp: Date.now() };
    try {
      setHistory(await storage.saveTranslation(entry));
    } catch (reason) {
      console.warn('Could not save:', reason.message);
    }
    return entry;
  };

  const run = async (input, canRetry) => {
    setIsLoading(true);
    setError(null);
    try {
      const entry = await remember(await requestTranslation(input));
      // Another entry can be opened from History while waiting, so show everything from this one.
      open(entry);
      succeed();
      AccessibilityInfo.announceForAccessibility(entry.translated);
    } catch (reason) {
      console.warn('Translation failed:', reason.message);
      fail();
      setError({ title: 'Translation failed', message: errorMessage(reason), canRetry });
    } finally {
      setIsLoading(false);
    }
  };

  const translate = () => {
    const original = text.trim();
    if (original.length > MAX_CHARS) {
      setError({ title: 'Text too long', message: `Shorten it to ${MAX_CHARS} characters.` });
      return;
    }
    run({ kind: 'text', ...pair, text: original }, true);
  };

  // Permission can be withdrawn in Settings while a recording is still running.
  const translateRecording = (data) => consent && run({ kind: 'audio', ...pair, data }, false);

  const swap = () => {
    const next = swapTranslation({ pair, text, result });
    setPair(next.pair);
    setText(next.text);
    // A reversed translation is a new one, so pinning it does not change the original.
    setResult(next.result === result ? result : next.result && { ...next.result, timestamp: Date.now() });
    setError(null);
  };

  const chooseLanguage = (side, code) => {
    setPair(pickLanguage(pair, side, code));
    setError(null);
    if (code !== AUTO) {
      storage.saveRecent(code).catch((reason) => console.warn('Could not save:', reason.message));
    }
  };

  const clear = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  const togglePin = async (entry) => setHistory(await storage.togglePinned(entry));
  const deleteEntry = async (timestamp) => setHistory(await storage.deleteTranslation(timestamp));
  const deleteHistory = async () => {
    await storage.clearHistory();
    setHistory([]);
  };

  const value = {
    pair,
    text,
    result,
    error,
    isLoading,
    consent,
    history,
    changeConsent,
    setText,
    setError,
    translate,
    translateRecording,
    swap,
    chooseLanguage,
    clear,
    open,
    togglePin,
    deleteEntry,
    deleteHistory,
  };

  return <TranslatorContext value={value}>{children}</TranslatorContext>;
}
