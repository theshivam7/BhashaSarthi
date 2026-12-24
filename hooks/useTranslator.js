import { createContext, use, useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { translateAudio, translateText } from '../services/gemini';
import { fail, succeed } from '../utils/haptics';
import { loadHistory, saveRecent, saveTranslation } from '../utils/storage';
import { errorMessage, MAX_CHARS, pickLanguage, swapTranslation } from '../utils/translation';

const TranslatorContext = createContext(null);

export const useTranslator = () => use(TranslatorContext);

// Shared by the translate, history and language screens.
export function TranslatorProvider({ children }) {
  const [pair, setPair] = useState({ from: 'en', to: 'hi' });
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const open = (entry) => {
    setPair({ from: entry.from, to: entry.to });
    setText(entry.original);
    setResult(entry);
    setError(null);
  };

  useEffect(() => {
    loadHistory()
      .then(([last]) => last && open(last))
      .catch((reason) => console.warn('Could not load history:', reason.message));
  }, []);

  const run = async (request, canRetry) => {
    setIsLoading(true);
    setError(null);
    try {
      const entry = { ...(await request()), timestamp: Date.now() };
      setResult(entry);
      succeed();
      AccessibilityInfo.announceForAccessibility(entry.translated);
      saveTranslation(entry).catch((reason) => console.warn('Could not save:', reason.message));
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
    run(async () => ({ ...pair, original, translated: await translateText(original, pair.from, pair.to) }), true);
  };

  const translateRecording = (audio) =>
    run(async () => {
      const { original, translated } = await translateAudio(audio, pair.from, pair.to);
      setText(original);
      return { ...pair, original, translated };
    }, false);

  const swap = () => {
    const next = swapTranslation({ pair, text, result });
    setPair(next.pair);
    setText(next.text);
    setResult(next.result);
    setError(null);
  };

  const chooseLanguage = (side, code) => {
    setPair(pickLanguage(pair, side, code));
    setError(null);
    saveRecent(code).catch((reason) => console.warn('Could not save:', reason.message));
  };

  const clear = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  const value = {
    pair,
    text,
    result,
    error,
    isLoading,
    setText,
    setError,
    translate,
    translateRecording,
    swap,
    chooseLanguage,
    clear,
    open,
  };

  return <TranslatorContext value={value}>{children}</TranslatorContext>;
}
