import { useReducer, useCallback, useRef } from 'react';
import type {
  AITeacherState,
  AITeacherActions,
  TeacherMode,
  TeacherMessage,
  TeacherAvatarState,
  VoiceArtist,
} from '../types/aiTeacher.types';
import { sendTeacherMessage, buildTeacherRequest, RateLimitError, getTodayRateLimit } from '../services/aiTeacherService';
import { useTeacherSpeech } from './useTeacherSpeech';
import type { Problem, Language } from '@/features/workspace/types/workspace.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function generateSessionId(): string {
  return `session-${Date.now()}`;
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'EXPAND' }
  | { type: 'COLLAPSE' }
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'SET_MODE'; payload: TeacherMode }
  | { type: 'SET_RECORDING'; payload: boolean }
  | { type: 'TOGGLE_AUDIO' }
  | { type: 'ADD_MESSAGE'; payload: TeacherMessage }
  | { type: 'REPLACE_LOADING_MESSAGE'; payload: { id: string; content: string; isAudio?: boolean; voiceArtist?: VoiceArtist } }
  | { type: 'SET_AVATAR'; payload: TeacherAvatarState }
  | { type: 'SET_SPEAKING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_AVATAR_GENDER'; payload: VoiceArtist }
  | { type: 'SET_LAST_INPUT_AUDIO'; payload: boolean }
  | { type: 'SET_RATE_LIMITED'; payload: { message: string } };

const initialLimit = getTodayRateLimit();

const initialState: AITeacherState = {
  isOpen: false,
  isExpanded: false,
  messages: [],
  input: '',
  isLoading: false,
  isRecording: false,
  isSpeaking: false,
  isListening: false,
  audioEnabled: true,
  mode: 'text',
  avatarState: 'idle',
  avatarGender: 'FEMALE',       // Myra is the default avatar
  lastInputWasAudio: false,
  error: null,
  isRateLimited: initialLimit.isLimited,
  rateLimitMessage: initialLimit.isLimited ? initialLimit.message : null,
  sessionId: generateSessionId(),
};

function reducer(state: AITeacherState, action: Action): AITeacherState {
  switch (action.type) {
    case 'OPEN':
      return { ...state, isOpen: true };
    case 'CLOSE':
      return { ...state, isOpen: false, isExpanded: false };
    case 'EXPAND':
      return { ...state, isExpanded: true };
    case 'COLLAPSE':
      return { ...state, isExpanded: false };
    case 'SET_INPUT':
      return { ...state, input: action.payload };
    case 'SET_MODE':
      return { ...state, mode: action.payload };
    case 'SET_RECORDING':
      return {
        ...state,
        isRecording: action.payload,
        isListening: action.payload,
        avatarState: action.payload ? 'listening' : 'idle',
      };
    case 'TOGGLE_AUDIO':
      return { ...state, audioEnabled: !state.audioEnabled };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        isLoading: action.payload.isLoading === true,
        avatarState: action.payload.isLoading ? 'thinking' : state.avatarState,
      };
    case 'REPLACE_LOADING_MESSAGE': {
      const updated = state.messages.map((m) =>
        m.id === action.payload.id
          ? {
              ...m,
              content: action.payload.content,
              isLoading: false,
              isAudio: action.payload.isAudio,
              voiceArtist: action.payload.voiceArtist,
            }
          : m,
      );
      return { ...state, messages: updated, isLoading: false };
    }
    case 'SET_AVATAR':
      return { ...state, avatarState: action.payload };
    case 'SET_SPEAKING':
      return { ...state, isSpeaking: action.payload, avatarState: action.payload ? 'speaking' : 'idle' };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false, avatarState: 'idle' };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_AVATAR_GENDER':
      return { ...state, avatarGender: action.payload };
    case 'SET_LAST_INPUT_AUDIO':
      return { ...state, lastInputWasAudio: action.payload };
    case 'SET_RATE_LIMITED':
      return {
        ...state,
        isRateLimited: true,
        rateLimitMessage: action.payload.message,
        isLoading: false,
        isRecording: false,
        avatarState: 'idle',
      };
    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseAITeacherParams {
  problem: Problem;
  code: string;
  language: Language;
  submissionResult?: null;
  /** Pre-populated messages when expanding from codespace (optional) */
  initialMessages?: TeacherMessage[];
  /** Pre-populated avatar gender when expanding from codespace (optional) */
  initialAvatarGender?: VoiceArtist;
}

export function useAITeacher({
  problem,
  code,
  language,
  initialMessages,
  initialAvatarGender,
}: UseAITeacherParams) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    messages: initialMessages ?? [],
    avatarGender: initialAvatarGender ?? 'FEMALE',
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  // Keep latest prop values in refs so sendMessage closure always has current values
  const problemRef = useRef(problem);
  const codeRef = useRef(code);
  const languageRef = useRef(language);
  problemRef.current = problem;
  codeRef.current = code;
  languageRef.current = language;

  // TTS hook — gender-aware
  const { speak, stop: stopSpeech } = useTeacherSpeech(
    () => dispatch({ type: 'SET_SPEAKING', payload: true }),
    () => dispatch({ type: 'SET_SPEAKING', payload: false }),
  );

  const sendMessage = useCallback(
    async (text: string, isVoice = false) => {
      const trimmed = text.trim();
      if (!trimmed || stateRef.current.isLoading || stateRef.current.isRateLimited) return;

      // Stop any ongoing speech
      stopSpeech();

      // Track whether this input came from voice
      dispatch({ type: 'SET_LAST_INPUT_AUDIO', payload: isVoice });

      // Add student message
      const studentMessage: TeacherMessage = {
        id: generateId(),
        role: 'student',
        content: trimmed,
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: studentMessage });
      dispatch({ type: 'SET_INPUT', payload: '' });

      // Add loading placeholder for teacher response
      const loadingId = generateId();
      const loadingMessage: TeacherMessage = {
        id: loadingId,
        role: 'teacher',
        content: '',
        timestamp: new Date(),
        isLoading: true,
      };
      dispatch({ type: 'ADD_MESSAGE', payload: loadingMessage });
      dispatch({ type: 'SET_AVATAR', payload: 'thinking' });

      // Build the API request
      const req = buildTeacherRequest({
        problemId: problemRef.current.id,
        fullCode: codeRef.current,
        language: languageRef.current.id,
        userMessage: trimmed,
        isAudio: isVoice,
        voiceArtist: stateRef.current.avatarGender,
      });

      try {
        const response = await sendTeacherMessage(req);

        dispatch({
          type: 'REPLACE_LOADING_MESSAGE',
          payload: {
            id: loadingId,
            content: response.message,
            isAudio: response.isAudio,
            voiceArtist: response.voiceArtist,
          },
        });
        dispatch({ type: 'SET_AVATAR', payload: 'idle' });

        // Play TTS only if backend says isAudio: true
        if (response.isAudio) {
          speak(response.message, stateRef.current.avatarGender);
        }
      } catch (err) {
        if (err instanceof RateLimitError) {
          const limitMsg = err.message || "You've reached your daily AI Teacher limit. Please try again tomorrow.";
          dispatch({
            type: 'REPLACE_LOADING_MESSAGE',
            payload: {
              id: loadingId,
              content: `⚠️ ${limitMsg}`,
            },
          });
          dispatch({
            type: 'SET_RATE_LIMITED',
            payload: { message: limitMsg },
          });
        } else {
          dispatch({ type: 'REPLACE_LOADING_MESSAGE', payload: { id: loadingId, content: '' } });
          dispatch({
            type: 'SET_ERROR',
            payload: "Couldn't connect to your teacher. Please try again.",
          });
        }
      }
    },
    [speak, stopSpeech],
  );

  const actions: AITeacherActions = {
    open: useCallback(() => dispatch({ type: 'OPEN' }), []),
    close: useCallback(() => {
      stopSpeech();
      dispatch({ type: 'CLOSE' });
    }, [stopSpeech]),
    expand: useCallback(() => dispatch({ type: 'EXPAND' }), []),
    collapse: useCallback(() => dispatch({ type: 'COLLAPSE' }), []),
    sendMessage,
    setInput: useCallback((text: string) => dispatch({ type: 'SET_INPUT', payload: text }), []),
    setMode: useCallback((mode: TeacherMode) => dispatch({ type: 'SET_MODE', payload: mode }), []),
    toggleAudio: useCallback(() => dispatch({ type: 'TOGGLE_AUDIO' }), []),
    clearError: useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []),
    setRecording: useCallback(
      (recording: boolean) => dispatch({ type: 'SET_RECORDING', payload: recording }),
      [],
    ),
    setAvatarGender: useCallback(
      (gender: VoiceArtist) => dispatch({ type: 'SET_AVATAR_GENDER', payload: gender }),
      [],
    ),
  };

  return { state, actions, stopSpeech };
}
