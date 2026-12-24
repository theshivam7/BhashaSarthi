export const MAX_CHARS = 500;
export const HISTORY_LIMIT = 50;

export function pickLanguage(pair, side, code) {
  const other = side === 'from' ? 'to' : 'from';
  return { ...pair, [side]: code, [other]: pair[other] === code ? pair[side] : pair[other] };
}

export function swapTranslation({ pair, text, result }) {
  if (!result) return { pair: { from: pair.to, to: pair.from }, text, result };
  const swapped = {
    ...result,
    from: result.to,
    to: result.from,
    original: result.translated,
    translated: result.original,
  };
  return { pair: { from: swapped.from, to: swapped.to }, text: swapped.original, result: swapped };
}

export const addToHistory = (history, entry) => [entry, ...history].slice(0, HISTORY_LIMIT);

export function parseVoiceResponse(raw) {
  const { transcription, translation } = JSON.parse(raw);
  if (!transcription?.trim() || !translation?.trim()) throw new Error('NO_SPEECH');
  return { original: transcription.trim(), translated: translation.trim() };
}

export function errorMessage(error) {
  if (error?.message === 'NO_SPEECH') return 'No speech was heard. Please try again.';
  const status = error?.customErrorData?.status;
  if (status === 429) return 'Too many requests. Wait a minute and try again.';
  if (status === 401 || status === 403) {
    return 'The translation service rejected this app. Update the app and try again.';
  }
  return 'Check your connection and try again.';
}

export const hasVoice = (voices, code) =>
  voices.some((voice) => voice.language.split(/[-_]/)[0] === code);
