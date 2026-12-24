import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addRecent,
  addToHistory,
  errorMessage,
  formatSeconds,
  groupByDay,
  hasVoice,
  HISTORY_LIMIT,
  meterLevel,
  pickLanguage,
  searchHistory,
  searchLanguages,
  swapTranslation,
  togglePin,
} from '../utils/translation.js';
import { buildRequest, parseResponse } from '../utils/prompts.js';
import { palettes } from '../theme/palettes.js';
import languages from '../utils/supportedLanguages.js';

test('picking the other side language exchanges the two', () => {
  assert.deepEqual(pickLanguage({ from: 'en', to: 'hi' }, 'to', 'en'), { from: 'hi', to: 'en' });
  assert.deepEqual(pickLanguage({ from: 'en', to: 'hi' }, 'from', 'ta'), { from: 'ta', to: 'hi' });
});

test('swap before translating keeps the typed text', () => {
  const next = swapTranslation({ pair: { from: 'en', to: 'hi' }, text: 'Hello', result: null });
  assert.deepEqual(next, { pair: { from: 'hi', to: 'en' }, text: 'Hello', result: null });
});

test('swap after translating reverses the translation', () => {
  const result = { from: 'en', to: 'hi', original: 'Hello', translated: 'नमस्ते', timestamp: 1 };
  const next = swapTranslation({ pair: { from: 'en', to: 'hi' }, text: 'Hello', result });
  assert.deepEqual(next.pair, { from: 'hi', to: 'en' });
  assert.equal(next.text, 'नमस्ते');
  assert.equal(next.result.translated, 'Hello');
});

test('history keeps the newest entries up to the limit', () => {
  const full = Array.from({ length: HISTORY_LIMIT }, (_, id) => ({ id }));
  const next = addToHistory(full, { id: 'new' });
  assert.equal(next.length, HISTORY_LIMIT);
  assert.equal(next[0].id, 'new');
});

test('errors map to readable messages', () => {
  assert.match(errorMessage({ customErrorData: { status: 429 } }), /Too many requests/);
  assert.match(errorMessage({ customErrorData: { status: 403 } }), /rejected/);
  assert.match(errorMessage(new Error('NO_SPEECH')), /No speech/);
  assert.match(errorMessage({ customErrorData: { status: 400 } }), /service had a problem/);
  assert.match(errorMessage(new Error('network')), /connection/);
});

test('voices are matched on the language code, not a prefix', () => {
  assert.equal(hasVoice([{ language: 'hi-IN' }], 'hi'), true);
  assert.equal(hasVoice([{ language: 'kok-IN' }], 'ko'), false);
});

const day = (offset) => new Date(2026, 11, 24 + offset, 12).getTime();

test('recent languages keep the newest three without repeats', () => {
  assert.deepEqual(addRecent(['hi', 'ta', 'te'], 'ta'), ['ta', 'hi', 'te']);
  assert.deepEqual(addRecent(['hi', 'ta', 'te'], 'bn'), ['bn', 'hi', 'ta']);
});

test('languages can be searched in English or in their own script', () => {
  assert.deepEqual(searchLanguages(languages, 'tami'), ['ta']);
  assert.deepEqual(searchLanguages(languages, 'தமி'), ['ta']);
  assert.equal(searchLanguages(languages, ' ').length, 22);
});

test('history can be searched and grouped by day', () => {
  const history = [0, -1, -5].map((offset) => ({
    original: `day ${offset}`,
    translated: 'x',
    timestamp: day(offset),
  }));
  assert.equal(searchHistory(history, 'DAY -5').length, 1);
  assert.deepEqual(
    groupByDay(history, new Date(day(0))).map((group) => group.title),
    ['Today', 'Yesterday', 'Earlier'],
  );
});

test('recording time and level are formatted and clamped', () => {
  assert.equal(formatSeconds(67.8), '1:07');
  assert.equal(meterLevel(-160), 0);
  assert.equal(meterLevel(-30), 0.5);
  assert.equal(meterLevel(5), 1);
});

// WCAG 2.1 contrast, which needs 4.5 to 1 for normal text.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

test('text colors are readable in both themes', () => {
  const pairs = [
    ['text', 'background'],
    ['text', 'surface'],
    ['textMuted', 'background'],
    ['textMuted', 'surface'],
    ['textMuted', 'surfaceAlt'],
    ['accent', 'background'],
    ['accent', 'surface'],
    ['onAccent', 'accent'],
    ['onAccentSoft', 'accentSoft'],
    ['onDanger', 'danger'],
  ];
  for (const [scheme, colors] of Object.entries(palettes)) {
    for (const [fg, bg] of pairs) {
      const ratio = contrast(colors[fg], colors[bg]);
      assert.ok(ratio >= 4.5, `${scheme}: ${fg} on ${bg} is ${ratio.toFixed(2)}`);
    }
  }
});

test('pinned entries survive the history limit', () => {
  const full = Array.from({ length: HISTORY_LIMIT }, (_, id) => ({ timestamp: id }));
  full[HISTORY_LIMIT - 1].pinned = true;
  const next = addToHistory(full, { timestamp: 'new' });
  assert.equal(next.length, HISTORY_LIMIT + 1);
  assert.equal(next.at(-1).pinned, true);
});

test('pinning toggles an entry, and restores one that was trimmed', () => {
  const entry = { timestamp: 1 };
  const pinned = togglePin([entry], entry);
  assert.equal(pinned[0].pinned, true);
  assert.equal(togglePin(pinned, entry)[0].pinned, false);
  assert.deepEqual(togglePin([], entry), [{ timestamp: 1, pinned: true }]);
});

test('pinned entries are grouped first and only once', () => {
  const groups = groupByDay([{ timestamp: day(0) }, { timestamp: day(-5), pinned: true }], new Date(day(0)));
  assert.deepEqual(groups.map((g) => [g.title, g.data.length]), [['Pinned', 1], ['Today', 1]]);
});

test('detected source languages work with swap and the language picker', () => {
  const pair = { from: 'auto', to: 'en' };
  assert.deepEqual(swapTranslation({ pair, text: 'a', result: null }).pair, pair);
  assert.deepEqual(pickLanguage(pair, 'to', 'hi'), { from: 'auto', to: 'hi' });
  assert.deepEqual(pickLanguage({ from: 'en', to: 'hi' }, 'from', 'auto'), { from: 'auto', to: 'hi' });
  const result = { from: 'ta', to: 'en', original: 'a', translated: 'b', auto: true, romanized: 'x', timestamp: 1 };
  assert.deepEqual(swapTranslation({ pair, text: 'a', result }).result, {
    from: 'en', to: 'ta', original: 'b', translated: 'a', timestamp: 1,
  });
});

test('requests ask only for what they need', () => {
  const fields = (input) => Object.keys(buildRequest(input).responseSchema.properties);
  assert.deepEqual(fields({ kind: 'text', from: 'en', to: 'hi' }), ['translation', 'romanized']);
  assert.deepEqual(fields({ kind: 'text', from: 'hi', to: 'en' }), ['translation']);
  assert.deepEqual(fields({ kind: 'audio', from: 'auto', to: 'ta' }), ['source', 'detected', 'translation', 'romanized']);
  assert.match(buildRequest({ kind: 'text', from: 'en', to: 'sat' }).systemInstruction, /ᱥᱟᱱᱛᱟᱲᱤ/);
});

test('answers are checked and turned into history entries', () => {
  const input = { kind: 'text', from: 'auto', to: 'en', text: 'நன்றி' };
  assert.deepEqual(parseResponse('{"detected":"ta","translation":" Thank you "}', input), {
    from: 'ta', to: 'en', original: 'நன்றி', translated: 'Thank you', auto: true,
  });
  assert.throws(() => parseResponse('{"detected":"other","translation":"Hi"}', input), /UNSUPPORTED/);
  assert.throws(() => parseResponse('', input), /EMPTY/);
  const silent = { kind: 'audio', from: 'en', to: 'hi' };
  assert.throws(() => parseResponse('{"source":"","translation":""}', silent), /NO_SPEECH/);
});
