import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Alert } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { errorMessage } from '../utils/translation';

const MAX_SECONDS = 60;

export default function useVoiceRecorder(onRecorded) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecording, setIsRecording] = useState(false);
  const busy = useRef(false);

  const start = async () => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      Alert.alert('Microphone access needed', 'Allow it in your phone settings to use voice input.');
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setIsRecording(true);
  };

  const stop = async () => {
    setIsRecording(false);
    try {
      await recorder.stop();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      await onRecorded(await new File(recorder.uri).base64());
    } finally {
      // The privacy policy promises that recordings are not kept, including after a failure.
      const file = recorder.uri && new File(recorder.uri);
      if (file?.exists) file.delete();
    }
  };

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await (isRecording ? stop() : start());
    } catch (error) {
      console.warn('Voice input failed:', error.message);
      Alert.alert('Voice input failed', errorMessage(error));
    } finally {
      busy.current = false;
    }
  };

  const stopAtLimit = useEffectEvent(toggle);

  useEffect(() => {
    if (!isRecording) return undefined;
    const timer = setTimeout(() => stopAtLimit(), MAX_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [isRecording]);

  return { isRecording, toggle };
}
