import { useCallback, useState } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { t } from '../utils/i18n';

export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);

  const startRecording = useCallback(async (): Promise<void> => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      throw new Error(t('voiceUnsupported'));
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });

    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecording(true);
  }, [recorder]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    try {
      await recorder.stop();
    } finally {
      setRecording(false);
    }
    return recorder.uri;
  }, [recorder]);

  return {
    recording,
    startRecording,
    stopRecording,
  };
}
