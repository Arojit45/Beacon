import { useReducer, useCallback, useRef } from 'react';
import type {
  AITeacherState,
  AITeacherActions,
  TeacherMode,
  TeacherMessage,
  TeacherAvatarState,
} from '../types/aiTeacher.types';
import { sendTeacherMessage, buildTeacherContext } from '../services/aiTeacherService';
import { useTeacherSpeech } from './useTeacherSpeech';
import type { Problem, SubmissionResult, Language } from '@/features/workspace/types/workspace.types';

// ─── State shape ──────────────────────────────────────────────────────────────

function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function generateSessionId(): string {
  return `session-${Date.now()}`;
}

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
  | { type: 'REPLACE_LOADING_MESSAGE'; payload: { id: string; content: string } }
  | { type: 'SET_AVATAR'; payload: TeacherAvatarState }
  | { type: 'SET_SPEAKING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

const initialState: AITeacherState = {
  isOpen: false,
  isExpanded: false,
  messages: [],
  input: '',
  isLoading: false,
  isRecording: false,
  isSpeaking: false,
  isListening: false,
  audioEnabled: false,
  mode: 'text',
  avatarState: 'idle',
  error: null,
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
          ? { ...m, content: action.payload.content, isLoading: false }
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
    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseAITeacherParams {
  problem: Problem;
  code: string;
  language: Language;
  submissionResult: SubmissionResult | null;
}

export function useAITeacher({ problem, code, language, submissionResult }: UseAITeacherParams) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Provide code/problem/language/submission refs so sendMessage closure always has latest values
  const problemRef = useRef(problem);
  const codeRef = useRef(code);
  const languageRef = useRef(language);
  const submissionRef = useRef(submissionResult);
  problemRef.current = problem;
  codeRef.current = code;
  languageRef.current = language;
  submissionRef.current = submissionResult;

  // TTS hook
  const { speak, stop: stopSpeech } = useTeacherSpeech(
    () => dispatch({ type: 'SET_SPEAKING', payload: true }),
    () => dispatch({ type: 'SET_SPEAKING', payload: false }),
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || stateRef.current.isLoading) return;

      // Stop any ongoing speech
      stopSpeech();

      // Add student message
      const studentMessage: TeacherMessage = {
        id: generateId(),
        role: 'student',
        content: trimmed,
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: studentMessage });
      dispatch({ type: 'SET_INPUT', payload: '' });

      // Add loading placeholder for teacher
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

      // Build context from current refs
      const conversation = stateRef.current.messages
        .filter((m) => !m.isLoading)
        .map((m) => ({ role: m.role, content: m.content }));

      const ctx = buildTeacherContext({
        problem: problemRef.current,
        code: codeRef.current,
        language: languageRef.current.id.toUpperCase(),
        userMessage: trimmed,
        conversation,
        submissionResult: submissionRef.current
          ? {
              status: submissionRef.current.status,
              runtimeMs: submissionRef.current.runtimeMs,
              memoryMb: submissionRef.current.memoryMb,
              caseResults: submissionRef.current.caseResults.map((c) => ({
                label: c.label,
                status: c.status,
              })),
            }
          : null,
      });

      try {
        const response = await sendTeacherMessage(ctx);
        dispatch({ type: 'REPLACE_LOADING_MESSAGE', payload: { id: loadingId, content: response } });
        dispatch({ type: 'SET_AVATAR', payload: 'idle' });

        // TTS if audio enabled
        if (stateRef.current.audioEnabled) {
          speak(response);
        }
      } catch (err) {
        dispatch({ type: 'REPLACE_LOADING_MESSAGE', payload: { id: loadingId, content: '' } });
        dispatch({
          type: 'SET_ERROR',
          payload: "Couldn't connect to your teacher. Please try again.",
        });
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
  };

  return { state, actions, stopSpeech };
}
