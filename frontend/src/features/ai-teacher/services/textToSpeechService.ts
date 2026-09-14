// ─────────────────────────────────────────────────────────────────────────────
// Text-to-Speech Service
//
// Wraps the browser Web Speech Synthesis API.
// Can be replaced with a backend TTS service (e.g., ElevenLabs, Google TTS)
// without changing any component code.
//
// TODO (Backend Integration):
//   Replace speechSynthesis calls with your backend TTS service:
//   1. POST text to your TTS endpoint
//   2. Receive audio URL or base64
//   3. Play via HTMLAudioElement
// ─────────────────────────────────────────────────────────────────────────────

export interface TextToSpeechService {
  isSupported: boolean;
  speak: (text: string, onStart?: () => void, onEnd?: () => void) => void;
  stop: () => void;
  isSpeaking: () => boolean;
}

function createTextToSpeechService(): TextToSpeechService {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  if (!synth) {
    return {
      isSupported: false,
      speak: (_text, _onStart, onEnd) => { onEnd?.(); },
      stop: () => {},
      isSpeaking: () => false,
    };
  }

  // Preferred voice selection — pick a natural-sounding English voice if available
  let preferredVoice: SpeechSynthesisVoice | null = null;

  function pickVoice() {
    const voices = synth.getVoices();
    const preferred = [
      'Google US English',
      'Microsoft David Desktop',
      'Alex',
      'Daniel',
    ];
    for (const name of preferred) {
      const found = voices.find((v) => v.name === name);
      if (found) { preferredVoice = found; return; }
    }
    // Fallback: first English voice
    preferredVoice = voices.find((v) => v.lang.startsWith('en')) ?? null;
  }

  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = pickVoice;
  }
  pickVoice();

  return {
    isSupported: true,

    speak(text: string, onStart?: () => void, onEnd?: () => void) {
      // Cancel any ongoing speech
      synth.cancel();

      // Split into chunks (synthesis has a character limit per utterance)
      const chunks = text.match(/.{1,200}[.!?,\s]/g) ?? [text];

      let chunkIndex = 0;

      function speakChunk() {
        if (chunkIndex >= chunks.length) {
          onEnd?.();
          return;
        }
        const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
        if (preferredVoice) utter.voice = preferredVoice;
        utter.rate = 0.95;
        utter.pitch = 1.0;
        utter.volume = 1.0;

        if (chunkIndex === 0) {
          utter.onstart = () => onStart?.();
        }

        utter.onend = () => {
          chunkIndex++;
          speakChunk();
        };

        utter.onerror = () => {
          onEnd?.();
        };

        synth.speak(utter);
      }

      speakChunk();
    },

    stop() {
      synth.cancel();
    },

    isSpeaking() {
      return synth.speaking;
    },
  };
}

export const textToSpeechService = createTextToSpeechService();
