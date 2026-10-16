// ─── Avatar Gender (persona) ───────────────────────────────────────────────────
export type VoiceArtist = 'MALE' | 'FEMALE';

// ─── Avatar States ─────────────────────────────────────────────────────────────
export type TeacherAvatarState = 'idle' | 'thinking' | 'listening' | 'speaking' | 'happy';

// ─── Interaction Mode ──────────────────────────────────────────────────────────
export type TeacherMode = 'text' | 'voice';

// ─── Message ───────────────────────────────────────────────────────────────────
export type MessageRole = 'teacher' | 'student';

export interface TeacherMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isLoading?: boolean;
  isAudio?: boolean;          // whether this message was audio-responded
  voiceArtist?: VoiceArtist;  // which avatar persona spoke
}

// ─── Quick Action ──────────────────────────────────────────────────────────────
export type QuickActionType =
  | 'hint'
  | 'explain-mistake'
  | 'explain-concept'
  | 'analyze-approach'
  | 'help-complexity';

export interface QuickAction {
  type: QuickActionType;
  label: string;
  icon: string;
  prompt: string;
}

// ─── API Request / Response DTOs ──────────────────────────────────────────────

/** Matches backend TeacherAiReqDto */
export interface TeacherApiReqDto {
  problemId: number;
  sourceCode: string;    // inner body of class Solution {} only
  lang: string;          // e.g. "JAVA", "PYTHON"
  userMessage: string;
  isAudio: boolean;      // true when user sent via voice
  voiceArtist: VoiceArtist;
}

/** Matches backend response */
export interface TeacherApiResponse {
  role: 'Teacher';
  message: string;
  isAudio: boolean;
  voiceArtist: VoiceArtist;
}

export interface ApiRateLimitErrorDto {
  apiPath?: string;
  message: string;
  httpStatus: string;
  timestamp?: string;
}

// ─── AI Teacher State ──────────────────────────────────────────────────────────
export interface AITeacherState {
  isOpen: boolean;
  isExpanded: boolean;
  messages: TeacherMessage[];
  input: string;
  isLoading: boolean;
  isRecording: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  audioEnabled: boolean;
  mode: TeacherMode;
  avatarState: TeacherAvatarState;
  avatarGender: VoiceArtist;   // 'MALE' = Jit (default), 'FEMALE' = Myra
  lastInputWasAudio: boolean;  // tracks whether last sent msg was via voice
  error: string | null;
  isRateLimited: boolean;
  rateLimitMessage: string | null;
  sessionId: string;
}

// ─── Teacher Context (legacy / internal — kept for compatibility) ──────────────
export interface TeacherContext {
  problem: {
    id: number;
    slug: string;
    title: string;
    difficulty: string;
    description: string;
    constraints: { id: number; text: string }[];
    examples: { id: number; input: string; output: string; explanation?: string }[];
    topicTags: { id: string; name: string; slug: string }[];
  };
  code: string;
  language: string;
  userMessage: string;
  conversation: { role: MessageRole; content: string }[];
  submissionResult: {
    status: string;
    runtimeMs: number;
    memoryMb: number;
    caseResults: { label: string; status: string }[];
  } | null;
}

// ─── AI Teacher Actions ────────────────────────────────────────────────────────
export interface AITeacherActions {
  open: () => void;
  close: () => void;
  expand: () => void;
  collapse: () => void;
  sendMessage: (text: string, isVoice?: boolean) => void;
  setInput: (text: string) => void;
  setMode: (mode: TeacherMode) => void;
  toggleAudio: () => void;
  clearError: () => void;
  setRecording: (recording: boolean) => void;
  setAvatarGender: (gender: VoiceArtist) => void;
}
