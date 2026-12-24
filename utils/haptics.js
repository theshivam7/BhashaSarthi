import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const android = (kind) => Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics[kind]);
const isAndroid = Platform.OS === 'android';
// Feedback is a nicety: a device without a haptic engine must not raise errors.
const ignore = () => {};

export const tap = () =>
  (isAndroid ? android('Context_Click') : Haptics.selectionAsync()).catch(ignore);

export const succeed = () =>
  (isAndroid
    ? android('Confirm')
    : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  ).catch(ignore);

export const fail = () =>
  (isAndroid
    ? android('Reject')
    : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
  ).catch(ignore);
