import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Navigator from './navigation/Navigator';
import { TranslatorProvider } from './hooks/useTranslator';
import { applyAppearance } from './utils/appearance';
import { loadAppearance } from './utils/storage';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [ready, setReady] = useState(false);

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
      <StatusBar style="auto" />
      <Navigator />
    </TranslatorProvider>
  );
}
