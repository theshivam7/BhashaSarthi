import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addToHistory,
  errorMessage,
  hasVoice,
  HISTORY_LIMIT,
  parseVoiceResponse,
  pickLanguage,
  swapTranslation,
} from '../utils/translation.js';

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

test('voice responses are trimmed, and silence is rejected', () => {
  const raw = JSON.stringify({ transcription: ' Hello ', translation: ' नमस्ते ' });
  assert.deepEqual(parseVoiceResponse(raw), { original: 'Hello', translated: 'नमस्ते' });
  assert.throws(() => parseVoiceResponse('{"transcription":"","translation":""}'), /NO_SPEECH/);
});

test('errors map to readable messages', () => {
  assert.match(errorMessage({ customErrorData: { status: 429 } }), /Too many requests/);
  assert.match(errorMessage({ customErrorData: { status: 403 } }), /rejected/);
  assert.match(errorMessage(new Error('NO_SPEECH')), /No speech/);
  assert.match(errorMessage(new Error('network')), /connection/);
});

test('voices are matched on the language code, not a prefix', () => {
  assert.equal(hasVoice([{ language: 'hi-IN' }], 'hi'), true);
  assert.equal(hasVoice([{ language: 'kok-IN' }], 'ko'), false);
});
