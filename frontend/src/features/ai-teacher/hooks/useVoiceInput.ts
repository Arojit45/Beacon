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
  checkMicPermission: () => Promise<'granted' | 'prompt' | 'denied'>;
}

/**
 * Check browser microphone permission state.
 * Returns 'granted', 'prompt', or 'denied'.
 * Falls back to 'prompt' on browsers that don't support the Permissions API.
 */
export async function checkMicPermission(): Promise<'granted' | 'prompt' | 'denied'> {
  try {
    if (!navigator.permissions) return 'prompt';
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state as 'granted' | 'prompt' | 'denied';
  } catch {
    // Permissions API not supported for microphone in this browser — assume prompt
    return 'prompt';
  }
}

/**
 * Request microphone access from the browser.
 * Returns true if access was granted, false if denied/error.
 */
export async function requestMicAccess(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Immediately stop all tracks — we just needed the permission prompt
    stream.getTracks().forEach((t) => t.stop());
    return true;
  } catch {
    return false;
  }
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
    checkMicPermission,
  };
}
