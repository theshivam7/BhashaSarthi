import { Keyboard } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import ErrorCard from '../components/ErrorCard';
import InputCard from '../components/InputCard';
import LanguageBar from '../components/LanguageBar';
import ResultCard from '../components/ResultCard';
import TranslationSkeleton from '../components/TranslationSkeleton';
import Appear from '../components/ui/Appear';
import Button from '../components/ui/Button';
import Screen from '../components/ui/Screen';
import { useTranslator } from '../hooks/useTranslator';
import useVoiceRecorder from '../hooks/useVoiceRecorder';

export default function HomeScreen({ navigation }) {
  const { pair, text, result, error, isLoading, consent, ...actions } = useTranslator();
  const isFocused = useIsFocused();

  const recorder = useVoiceRecorder(actions.translateRecording, () =>
    actions.setError({ title: 'Voice input failed', message: 'The recording could not be used. Please try again.' }),
  );
  const isBusy = isLoading || recorder.isRecording;

  // Nothing is recorded or sent until the user has agreed.
  const withConsent = (action) => () => {
    Keyboard.dismiss();
    if (consent) action();
    else navigation.navigate('Consent');
  };
  const translate = withConsent(actions.translate);

  // Ignore the keyboard of a sheet on top, which would leave this screen scrolled.
  return (
    <Screen automaticallyAdjustKeyboardInsets={isFocused}>
      <LanguageBar
        pair={pair}
        detected={result?.auto ? result.from : null}
        disabled={isBusy}
        onSwap={actions.swap}
        onPick={(side) => navigation.navigate('LanguageSelect', { side })}
      />
      <InputCard
        text={text}
        onChangeText={actions.setText}
        onClear={actions.clear}
        recorder={{ ...recorder, start: withConsent(recorder.start) }}
        disabled={isLoading}
      />
      {!recorder.isRecording && (
        <Button
          title="Translate"
          icon="translate"
          busy={isLoading}
          disabled={text.trim() === ''}
          onPress={translate}
        />
      )}

      {isLoading && <TranslationSkeleton />}
      {!isLoading && error && (
        <Appear>
          <ErrorCard error={error} onRetry={translate} onDismiss={() => actions.setError(null)} />
        </Appear>
      )}
      {!isLoading && !error && result && (
        <Appear key={`${result.timestamp}-${result.to}`}>
          <ResultCard result={result} />
        </Appear>
      )}
    </Screen>
  );
}
