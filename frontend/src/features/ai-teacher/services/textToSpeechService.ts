// ─────────────────────────────────────────────────────────────────────────────
// Text-to-Speech Service
//
// Wraps the browser Web Speech Synthesis API.
// Selects gender-appropriate voice for Jit (MALE) and Myra (FEMALE).
// ─────────────────────────────────────────────────────────────────────────────

export type TtsGender = 'MALE' | 'FEMALE';

export interface TextToSpeechService {
  isSupported: boolean;
  speak: (text: string, gender?: TtsGender, onStart?: () => void, onEnd?: () => void) => void;
  stop: () => void;
  isSpeaking: () => boolean;
}

function createTextToSpeechService(): TextToSpeechService {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  if (!synth) {
    return {
      isSupported: false,
      speak: (_text, _gender, _onStart, onEnd) => { onEnd?.(); },
      stop: () => {},
      isSpeaking: () => false,
    };
  }

  // ─── Voice selection ────────────────────────────────────────────────────────

  // Jit — male voice preferences (in priority order)
  const MALE_VOICE_NAMES = [
    'Google US English',
    'Microsoft David Desktop - English (United States)',
    'Microsoft David - English (United States)',
    'Alex',
    'Daniel',
    'Fred',
  ];

  // Myra — female voice preferences (in priority order)
  const FEMALE_VOICE_NAMES = [
    'Google UK English Female',
    'Microsoft Zira Desktop - English (United States)',
    'Microsoft Zira - English (United States)',
    'Google US English Female',
    'Samantha',
    'Victoria',
    'Moira',
  ];

  let maleVoice: SpeechSynthesisVoice | null = null;
  let femaleVoice: SpeechSynthesisVoice | null = null;

  function pickVoices() {
    const voices = synth.getVoices();

    // Pick male voice
    for (const name of MALE_VOICE_NAMES) {
      const found = voices.find((v) => v.name === name);
      if (found) { maleVoice = found; break; }
    }
    if (!maleVoice) {
      // Fallback: first English male voice or any English voice
      maleVoice = voices.find((v) => v.lang.startsWith('en') && /male|david|alex|daniel|fred/i.test(v.name))
        ?? voices.find((v) => v.lang.startsWith('en'))
        ?? null;
    }

    // Pick female voice
    for (const name of FEMALE_VOICE_NAMES) {
      const found = voices.find((v) => v.name === name);
      if (found) { femaleVoice = found; break; }
    }
    if (!femaleVoice) {
      // Fallback: first English female voice or second English voice
      femaleVoice = voices.find((v) => v.lang.startsWith('en') && /female|zira|samantha|victoria|moira/i.test(v.name))
        ?? voices.find((v) => v.lang.startsWith('en') && v !== maleVoice)
        ?? voices.find((v) => v.lang.startsWith('en'))
        ?? null;
    }
  }

  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = pickVoices;
  }
  pickVoices();

  return {
    isSupported: true,

    speak(text: string, gender: TtsGender = 'MALE', onStart?: () => void, onEnd?: () => void) {
      // Cancel any ongoing speech
      synth.cancel();

      const voice = gender === 'FEMALE' ? femaleVoice : maleVoice;

      // Split into manageable chunks (synthesis has a character limit per utterance)
      const chunks = text.match(/.{1,200}(?:[.!?,\s]|$)/g) ?? [text];

      let chunkIndex = 0;

      function speakChunk() {
        if (chunkIndex >= chunks.length) {
          onEnd?.();
          return;
        }
        const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
        if (voice) utter.voice = voice;
        utter.rate = gender === 'FEMALE' ? 1.0 : 0.95;
        utter.pitch = gender === 'FEMALE' ? 1.1 : 0.95;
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
