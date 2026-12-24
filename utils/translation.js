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
  // A status means the server answered, so the connection is not the problem.
  if (status) return 'The translation service had a problem. Please try again later.';
  return 'Check your connection and try again.';
}

export const hasVoice = (voices, code) =>
  voices.some((voice) => voice.language.split(/[-_]/)[0] === code);

export const addRecent = (recent, code) =>
  [code, ...recent.filter((item) => item !== code)].slice(0, 3);

export function searchLanguages(languages, query) {
  const needle = query.trim().toLowerCase();
  return Object.keys(languages).filter((code) => {
    const { name, native } = languages[code];
    return name.toLowerCase().includes(needle) || native.toLowerCase().includes(needle);
  });
}

export function searchHistory(history, query) {
  const needle = query.trim().toLowerCase();
  return history.filter(({ original, translated }) =>
    `${original}\n${translated}`.toLowerCase().includes(needle),
  );
}

export function groupByDay(history, now = new Date()) {
  const startOfDay = (date) => new Date(date).setHours(0, 0, 0, 0);
  const today = startOfDay(now);
  const yesterday = startOfDay(today - 1);
  const groups = [
    { title: 'Today', data: history.filter((e) => e.timestamp >= today) },
    { title: 'Yesterday', data: history.filter((e) => e.timestamp >= yesterday && e.timestamp < today) },
    { title: 'Earlier', data: history.filter((e) => e.timestamp < yesterday) },
  ];
  return groups.filter((group) => group.data.length > 0);
}

export function formatSeconds(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

// Recorder metering is in dBFS: about -60 is silence and 0 is the loudest.
export const meterLevel = (decibels = -60) => Math.min(1, Math.max(0, (decibels + 60) / 60));
