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
  error: string | null;
  sessionId: string;
}

// ─── Teacher Context (sent to backend) ────────────────────────────────────────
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
  sendMessage: (text: string) => void;
  setInput: (text: string) => void;
  setMode: (mode: TeacherMode) => void;
  toggleAudio: () => void;
  clearError: () => void;
  setRecording: (recording: boolean) => void;
}
