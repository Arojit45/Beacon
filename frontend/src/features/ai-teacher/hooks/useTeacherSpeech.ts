import { useState, useCallback, useRef } from 'react';
import { textToSpeechService } from '../services/textToSpeechService';

export interface UseTeacherSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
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

  const speak = useCallback((text: string) => {
    if (!textToSpeechService.isSupported) return;
    setIsSpeaking(true);
    textToSpeechService.speak(
      text,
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
