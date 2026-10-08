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
  let currentAudio: HTMLAudioElement | null = null;
  let isCurrentlySpeaking = false;

  return {
    isSupported: true,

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

      if (!cleanText) {
        onEnd?.();
        return;
      }

      // google-tts-api doesn't support gender directly. We can use different dialects.
      const lang = gender === 'MALE' ? 'en-GB' : 'en-US';

      try {
        const results = googleTTS.getAllAudioUrls(cleanText, {
          lang,
          slow: false,
          host: 'https://translate.google.com',
          splitPunct: ',.?',
        });

        if (results.length === 0) {
          onEnd?.();
          return;
        }

        let currentIndex = 0;
        isCurrentlySpeaking = true;
        onStart?.();

        const playNext = () => {
          if (!isCurrentlySpeaking) return; // stopped
          if (currentIndex >= results.length) {
            isCurrentlySpeaking = false;
            onEnd?.();
            return;
          }

          currentAudio = new Audio(results[currentIndex].url);
          currentAudio.preservesPitch = false;
          // Note: HTML5 Audio doesn't allow changing gender.
          
          currentAudio.onended = () => {
            currentIndex++;
            playNext();
          };
          
          currentAudio.onerror = (e) => {
            console.error("Audio playback error", e);
            currentIndex++;
            playNext();
          };

          currentAudio.play().catch(e => {
            console.error("Audio play failed:", e);
            currentIndex++;
            playNext();
          });
        };

        playNext();

      } catch (err) {
        console.error("TTS generation error", err);
        isCurrentlySpeaking = false;
        onEnd?.();
      }
    },

    stop() {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.src = '';
        currentAudio = null;
      }
      isCurrentlySpeaking = false;
    },

    isSpeaking() {
      return isCurrentlySpeaking;
    },
  };
}

export const textToSpeechService = createTextToSpeechService();
