export const MAX_CHARS = 500;
export const HISTORY_LIMIT = 50;
// The source language choice that lets the model work out the language.
export const AUTO = 'auto';

const otherThan = (code) => (code === 'en' ? 'hi' : 'en');

export function pickLanguage(pair, side, code) {
  const other = side === 'from' ? 'to' : 'from';
  const next = { ...pair, [side]: code };
  if (pair[other] === code) next[other] = pair[side] === AUTO ? otherThan(code) : pair[side];
  return next;
}

export function swapTranslation({ pair, text, result }) {
  if (!result) {
    // There is nothing to swap to until a language has been detected.
    if (pair.from === AUTO) return { pair, text, result };
    return { pair: { from: pair.to, to: pair.from }, text, result };
  }
  if (result.from === result.to) return { pair, text, result };
  // The pin and pronunciation belong to the old translation.
  const { auto, pinned, romanized, ...rest } = result;
  const swapped = {
    ...rest,
    from: result.to,
    to: result.from,
    original: result.translated,
    translated: result.original,
  };
  return { pair: { from: swapped.from, to: swapped.to }, text: swapped.original, result: swapped };
}

// Pinned entries are kept on top of the limit, so new translations never push them out.
export function addToHistory(history, entry) {
  let recent = 0;
  return [entry, ...history].filter(({ pinned }) => pinned || ++recent <= HISTORY_LIMIT);
}

export function togglePin(history, entry) {
  const pinned = !history.some((item) => item.timestamp === entry.timestamp && item.pinned);
  if (!history.some((item) => item.timestamp === entry.timestamp)) {
    return addToHistory(history, { ...entry, pinned });
  }
  return history.map((item) => (item.timestamp === entry.timestamp ? { ...item, pinned } : item));
}

export function errorMessage(error) {
  if (error?.message === 'NO_SPEECH') return 'No speech was heard. Please try again.';
  if (error?.message === 'UNSUPPORTED') return 'That language is not supported yet.';
  if (error?.message === 'EMPTY' || error?.name === 'SyntaxError') {
    return 'The translation service had a problem. Please try again later.';
  }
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
  return history.filter(({ original, translated, romanized = '' }) =>
    `${original}\n${translated}\n${romanized}`.toLowerCase().includes(needle),
  );
}

export function groupByDay(history, now = new Date()) {
  const startOfDay = (date) => new Date(date).setHours(0, 0, 0, 0);
  const today = startOfDay(now);
  const yesterday = startOfDay(today - 1);
  const unpinned = history.filter((e) => !e.pinned);
  const groups = [
    { title: 'Pinned', data: history.filter((e) => e.pinned) },
    { title: 'Today', data: unpinned.filter((e) => e.timestamp >= today) },
    { title: 'Yesterday', data: unpinned.filter((e) => e.timestamp >= yesterday && e.timestamp < today) },
    { title: 'Earlier', data: unpinned.filter((e) => e.timestamp < yesterday) },
  ];
  return groups.filter((group) => group.data.length > 0);
}

export function formatSeconds(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

// Recorder metering is in dBFS: about -60 is silence and 0 is the loudest.
export const meterLevel = (decibels = -60) => Math.min(1, Math.max(0, (decibels + 60) / 60));
