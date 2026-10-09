// ─────────────────────────────────────────────────────────────────────────────
// Text-to-Speech Service
//
// Wraps the google-tts-api library for Google Translate's unofficial TTS.
// ─────────────────────────────────────────────────────────────────────────────

import * as googleTTS from 'google-tts-api';

export type TtsGender = 'MALE' | 'FEMALE';

export interface TextToSpeechService {
  isSupported: boolean;
  speak: (text: string, gender?: TtsGender, onStart?: () => void, onEnd?: () => void) => void;
  stop: () => void;
  isSpeaking: () => boolean;
}

function createTextToSpeechService(): TextToSpeechService {
  let isCurrentlySpeaking = false;
  let currentUtterance: SpeechSynthesisUtterance | null = null;

  return {
    isSupported: 'speechSynthesis' in window,

    speak(text: string, gender: TtsGender = 'MALE', onStart?: () => void, onEnd?: () => void) {
      this.stop();

      // Clean text: remove code blocks, markdown symbols, and newlines
      const cleanText = text
        .replace(/```[\s\S]*?```/g, ' [code snippet] ')
        .replace(/`[^`]+`/g, ' [code] ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // link text only
        .replace(/[#*_~-]/g, ' ')
        .replace(/\n+/g, '. ')
        .replace(/\s{2,}/g, ' ')
        .trim();

      if (!cleanText || !this.isSupported) {
        onEnd?.();
        return;
      }

      currentUtterance = new SpeechSynthesisUtterance(cleanText);
      
      // Try to find an appropriate voice
      const voices = window.speechSynthesis.getVoices();
      let selectedVoice = null;
      
      if (gender === 'FEMALE') {
        const preferred = ['Microsoft Aria Online', 'Microsoft Jenny Online', 'Google US English', 'Google UK English Female', 'Microsoft Zira'];
        selectedVoice = voices.find(v => preferred.some(p => v.name.includes(p))) 
          || voices.find(v => v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('samantha'));
      } else {
        const preferred = ['Microsoft Guy Online', 'Microsoft Brian Online', 'Google UK English Male', 'Microsoft David'];
        selectedVoice = voices.find(v => preferred.some(p => v.name.includes(p)))
          || voices.find(v => v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('mark'));
      }
      if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith('en'));
      
      if (selectedVoice) {
        currentUtterance.voice = selectedVoice;
      }
      
      currentUtterance.rate = 1.0;
      currentUtterance.pitch = gender === 'FEMALE' ? 1.2 : 0.9;

      currentUtterance.onstart = () => {
        isCurrentlySpeaking = true;
        onStart?.();
      };

      currentUtterance.onend = () => {
        isCurrentlySpeaking = false;
        currentUtterance = null;
        onEnd?.();
      };

      currentUtterance.onerror = (e) => {
        console.error("Speech synthesis error", e);
        isCurrentlySpeaking = false;
        currentUtterance = null;
        onEnd?.();
      };

      window.speechSynthesis.speak(currentUtterance);
    },

    stop() {
      if (this.isSupported) {
        window.speechSynthesis.cancel();
      }
      isCurrentlySpeaking = false;
      currentUtterance = null;
    },

    isSpeaking() {
      return isCurrentlySpeaking;
    },
  };
}

export const textToSpeechService = createTextToSpeechService();
