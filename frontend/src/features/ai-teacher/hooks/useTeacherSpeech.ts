import { useState, useCallback, useRef } from 'react';
import { textToSpeechService, type TtsGender } from '../services/textToSpeechService';

export interface UseTeacherSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string, gender?: TtsGender) => void;
  stop: () => void;
}

export function useTeacherSpeech(
  onSpeakStart?: () => void,
  onSpeakEnd?: () => void,
): UseTeacherSpeechReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakStartRef = useRef(onSpeakStart);
  const speakEndRef = useRef(onSpeakEnd);
  speakStartRef.current = onSpeakStart;
  speakEndRef.current = onSpeakEnd;

  const speak = useCallback((text: string, gender: TtsGender = 'MALE') => {
    if (!textToSpeechService.isSupported) return;
    setIsSpeaking(true);
    textToSpeechService.speak(
      text,
      gender,
      () => {
        setIsSpeaking(true);
        speakStartRef.current?.();
      },
      () => {
        setIsSpeaking(false);
        speakEndRef.current?.();
      },
    );
  }, []);

  const stop = useCallback(() => {
    textToSpeechService.stop();
    setIsSpeaking(false);
    speakEndRef.current?.();
  }, []);

  return {
    isSpeaking,
    isSupported: textToSpeechService.isSupported,
    speak,
    stop,
  };
}
