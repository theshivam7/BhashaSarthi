import { getApp } from '@react-native-firebase/app';
import {
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend } from '@react-native-firebase/ai';
import { buildRequest, MODEL, parseResponse } from '../utils/prompts';

const TIMEOUT_MS = 30000;
const RETRY_DELAY_MS = 3000;

let ai;

// Created on first use so that a setup problem surfaces as an error message, not a launch crash.
function getClient() {
  if (!ai) {
    const provider = new ReactNativeFirebaseAppCheckProvider();
    provider.configure({
      android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
      apple: { provider: __DEV__ ? 'debug' : 'deviceCheck' },
    });
    const appCheck = initializeAppCheck(getApp(), { provider, isTokenAutoRefreshEnabled: true });
    ai = getAI(getApp(), { backend: new GoogleAIBackend(), appCheck });
  }
  return ai;
}

async function generate(params, content) {
  const model = getGenerativeModel(
    getClient(),
    { model: MODEL, ...params },
    { timeout: TIMEOUT_MS },
  );
  const run = async () => (await model.generateContent(content)).response.text().trim();
  try {
    return await run();
  } catch (error) {
    if (error?.customErrorData?.status !== 429) throw error;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return run();
  }
}

// data is the base64 recording. Text requests pass text instead.
export async function translate({ kind, from, to, text, data }) {
  const { systemInstruction, responseSchema } = buildRequest({ kind, from, to });
  const response = await generate(
    { systemInstruction, generationConfig: { responseMimeType: 'application/json', responseSchema } },
    kind === 'text' ? text : [{ inlineData: { mimeType: 'audio/mp4', data } }],
  );
  return parseResponse(response, { kind, from, to, text });
}
