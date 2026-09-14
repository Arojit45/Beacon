import { useState, useCallback, useRef } from 'react';
import { speechToTextService } from '../services/speechToTextService';

export interface UseVoiceInputReturn {
  isRecording: boolean;
  isSupported: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  startRecording: () => void;
  stopRecording: () => void;
  clearTranscript: () => void;
}

export function useVoiceInput(onFinalTranscript?: (text: string) => void): UseVoiceInputReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const finalRef = useRef('');

  const startRecording = useCallback(() => {
    setError(null);
    setTranscript('');
    setInterimTranscript('');
    finalRef.current = '';
    setIsRecording(true);

    speechToTextService.start({
      onResult(text, isFinal) {
        if (isFinal) {
          finalRef.current += text + ' ';
          setTranscript(finalRef.current.trim());
          setInterimTranscript('');
        } else {
          setInterimTranscript(text);
        }
      },
      onError(err) {
        setError(err);
        setIsRecording(false);
        setInterimTranscript('');
      },
      onEnd() {
        setIsRecording(false);
        setInterimTranscript('');
        const final = finalRef.current.trim();
        if (final && onFinalTranscript) {
          onFinalTranscript(final);
        }
      },
    });
  }, [onFinalTranscript]);

  const stopRecording = useCallback(() => {
    speechToTextService.stop();
    setIsRecording(false);
    setInterimTranscript('');
    const final = finalRef.current.trim();
    if (final && onFinalTranscript) {
      onFinalTranscript(final);
    }
  }, [onFinalTranscript]);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    finalRef.current = '';
  }, []);

  return {
    isRecording,
    isSupported: speechToTextService.isSupported,
    transcript,
    interimTranscript,
    error,
    startRecording,
    stopRecording,
    clearTranscript,
  };
}
