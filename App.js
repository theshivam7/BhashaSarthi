import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Navigator from './navigation/Navigator';
import { TranslatorProvider } from './hooks/useTranslator';
import { useTheme } from './theme';
import { applyAppearance } from './utils/appearance';
import { loadAppearance } from './utils/storage';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [ready, setReady] = useState(false);
  const { scheme } = useTheme();

  // Apply the saved light or dark choice before the first frame is shown.
  useEffect(() => {
    loadAppearance()
      .then(applyAppearance)
      .catch((error) => console.warn('Could not load appearance:', error.message))
      .finally(() => {
        setReady(true);
        SplashScreen.hideAsync();
      });
  }, []);

  if (!ready) return null;

  return (
    <TranslatorProvider>
      {/* Follow the app's theme, which can differ from the phone's. */}
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Navigator />
    </TranslatorProvider>
  );
}
