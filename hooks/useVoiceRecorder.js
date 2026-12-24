import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { tap } from '../utils/haptics';
import { meterLevel } from '../utils/translation';

export const MAX_SECONDS = 60;
const OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };

export default function useVoiceRecorder(onRecorded, onError) {
  const recorder = useAudioRecorder(OPTIONS);
  const status = useAudioRecorderState(recorder, 100);
  const [isRecording, setIsRecording] = useState(false);
  const busy = useRef(false);

  // Ignore further taps while the recorder is still starting or stopping.
  const guard = async (action) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await action();
    } catch (error) {
      console.warn('Voice input failed:', error.message);
      setIsRecording(false);
      onError();
    } finally {
      busy.current = false;
    }
  };

  const start = () =>
    guard(async () => {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        Alert.alert('Microphone access needed', 'Allow it in Settings to use voice input.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      tap();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
    });

  const finish = (send) =>
    guard(async () => {
      tap();
      setIsRecording(false);
      try {
        await recorder.stop();
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
        if (send) await onRecorded(await new File(recorder.uri).base64());
      } finally {
        // The privacy policy promises that recordings are not kept, including after a failure.
        const file = recorder.uri && new File(recorder.uri);
        if (file?.exists) file.delete();
      }
    });

  const stopAtLimit = useEffectEvent(() => finish(true));

  useEffect(() => {
    if (!isRecording) return undefined;
    const timer = setTimeout(() => stopAtLimit(), MAX_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [isRecording]);

  return {
    isRecording,
    level: meterLevel(status.metering),
    seconds: status.durationMillis / 1000,
    start,
    stop: () => finish(true),
    cancel: () => finish(false),
  };
}
