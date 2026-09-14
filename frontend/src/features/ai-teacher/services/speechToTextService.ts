// ─────────────────────────────────────────────────────────────────────────────
// Speech-to-Text Service
//
// Wraps the browser Web Speech API (SpeechRecognition).
// Abstracts the implementation so it can be replaced with a backend STT service
// (e.g., Google Cloud STT, Whisper API) without changing any component code.
//
// TODO (Backend Integration):
//   Replace the SpeechRecognition calls with your backend STT service:
//   1. Capture audio via MediaRecorder
//   2. Send audio blob to your API endpoint
//   3. Return transcript text
// ─────────────────────────────────────────────────────────────────────────────

export interface SpeechToTextCallbacks {
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

export interface SpeechToTextService {
  isSupported: boolean;
  start: (callbacks: SpeechToTextCallbacks) => void;
  stop: () => void;
}

function createSpeechToTextService(): SpeechToTextService {
  // Check browser support
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      isSupported: false,
      start: (_callbacks) => {
        _callbacks.onError('Speech recognition is not supported in this browser. Please type your question instead.');
      },
      stop: () => {},
    };
  }

  let recognition: any = null;

  return {
    isSupported: true,

    start(callbacks: SpeechToTextCallbacks) {
      try {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
          let transcript = '';
          let isFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
            if (event.results[i].isFinal) isFinal = true;
          }
          callbacks.onResult(transcript, isFinal);
        };

        recognition.onerror = (event: any) => {
          const errorMessages: Record<string, string> = {
            'not-allowed': 'Microphone access was denied. Please allow microphone access and try again.',
            'no-speech': 'No speech was detected. Please try again.',
            'network': 'A network error occurred during speech recognition.',
            'audio-capture': 'No microphone was found. Please check your microphone and try again.',
            'aborted': 'Speech recognition was aborted.',
          };
          callbacks.onError(errorMessages[event.error] ?? `Speech recognition error: ${event.error}`);
        };

        recognition.onend = () => {
          callbacks.onEnd();
        };

        recognition.start();
      } catch (err) {
        callbacks.onError('Failed to start speech recognition. Please try again.');
      }
    },

    stop() {
      if (recognition) {
        try {
          recognition.stop();
        } catch {}
        recognition = null;
      }
    },
  };
}

// Singleton instance
export const speechToTextService = createSpeechToTextService();
