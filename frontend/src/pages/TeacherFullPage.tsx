import { useState, useReducer, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mic, MicOff, Volume2, VolumeX, X, MessageSquare, ChevronDown, ChevronRight,
  ArrowLeft, Lightbulb, Bug, BookOpen, Zap, BarChart2,
} from 'lucide-react';
import { AITeacherAvatar } from '@/features/ai-teacher/components/AITeacherAvatar';
import { AITeacherMessage } from '@/features/ai-teacher/components/AITeacherMessage';
import { useVoiceInput } from '@/features/ai-teacher/hooks/useVoiceInput';
import { useTeacherSpeech } from '@/features/ai-teacher/hooks/useTeacherSpeech';
import { sendTeacherMessage, buildTeacherContext } from '@/features/ai-teacher/services/aiTeacherService';
import type { TeacherMessage, TeacherAvatarState } from '@/features/ai-teacher/types/aiTeacher.types';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { MOCK_PROBLEM } from '@/features/workspace/data/mockProblem';
import { cn } from '@/lib/utils';

function generateId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ─── State ────────────────────────────────────────────────────────────────────

interface FullTeacherState {
  messages: TeacherMessage[];
  currentSpeech: string;
  avatarState: TeacherAvatarState;
  isLoading: boolean;
  isMuted: boolean;
  audioEnabled: boolean;
  error: string | null;
  mode: 'chat' | 'voice';
  problemOpen: boolean;
}

type FullAction =
  | { type: 'ADD_MSG'; payload: TeacherMessage }
  | { type: 'REPLACE_LOADING'; payload: { id: string; content: string } }
  | { type: 'SET_AVATAR'; payload: TeacherAvatarState }
  | { type: 'SET_SPEECH'; payload: string }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'TOGGLE_AUDIO' }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_MODE'; payload: 'chat' | 'voice' }
  | { type: 'TOGGLE_PROBLEM' };

function reducer(state: FullTeacherState, action: FullAction): FullTeacherState {
  switch (action.type) {
    case 'ADD_MSG':
      return { ...state, messages: [...state.messages, action.payload], isLoading: action.payload.isLoading === true };
    case 'REPLACE_LOADING': {
      const msgs = state.messages.map(m =>
        m.id === action.payload.id ? { ...m, content: action.payload.content, isLoading: false } : m,
      );
      return { ...state, messages: msgs, isLoading: false };
    }
    case 'SET_AVATAR': return { ...state, avatarState: action.payload };
    case 'SET_SPEECH': return { ...state, currentSpeech: action.payload };
    case 'TOGGLE_MUTE': return { ...state, isMuted: !state.isMuted };
    case 'TOGGLE_AUDIO': return { ...state, audioEnabled: !state.audioEnabled };
    case 'SET_ERROR': return { ...state, error: action.payload, isLoading: false, avatarState: 'idle' };
    case 'SET_MODE': return { ...state, mode: action.payload };
    case 'TOGGLE_PROBLEM': return { ...state, problemOpen: !state.problemOpen };
    default: return state;
  }
}

// ─── Quick actions ────────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { label: 'Give me a hint', icon: <Lightbulb size={13} />, prompt: 'Can you give me a hint without revealing the full solution?' },
  { label: 'Debug my code', icon: <Bug size={13} />, prompt: 'Help me debug my current code.' },
  { label: 'Explain concept', icon: <BookOpen size={13} />, prompt: 'Explain the key concept for this problem.' },
  { label: 'Analyze approach', icon: <Zap size={13} />, prompt: 'Analyze my current approach.' },
  { label: 'Time complexity', icon: <BarChart2 size={13} />, prompt: 'What is the time and space complexity of my solution?' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export function TeacherFullPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as any) ?? {};

  const initialMessages: TeacherMessage[] = locationState.messages ?? [];
  const problemTitle: string = locationState.problemTitle ?? MOCK_PROBLEM.title;
  const language: string = locationState.language ?? 'Java';

  const [local, dispatch] = useReducer(reducer, {
    messages: initialMessages,
    currentSpeech: '',
    avatarState: 'idle',
    isLoading: false,
    isMuted: false,
    audioEnabled: locationState.audioEnabled ?? false,
    error: null,
    mode: 'voice',
    problemOpen: false,
  });

  const [textInput, setTextInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const lastSentRef = useRef('');
  const stateRef = useRef(local);
  stateRef.current = local;

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [local.messages.length]);

  // TTS
  const { speak, stop: stopSpeech, isSpeaking } = useTeacherSpeech(
    () => dispatch({ type: 'SET_AVATAR', payload: 'speaking' }),
    () => dispatch({ type: 'SET_AVATAR', payload: 'idle' }),
  );

  // STT
  const { isRecording, isSupported: micSupported, interimTranscript, startRecording, stopRecording } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        handleSend(finalText);
      }
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });
    });

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || stateRef.current.isLoading) return;

    stopSpeech();
    lastSentRef.current = trimmed;
    setTextInput('');

    const studentMsg: TeacherMessage = {
      id: generateId(), role: 'student', content: trimmed, timestamp: new Date(),
    };
    dispatch({ type: 'ADD_MSG', payload: studentMsg });

    const loadingId = generateId();
    dispatch({ type: 'ADD_MSG', payload: { id: loadingId, role: 'teacher', content: '', timestamp: new Date(), isLoading: true } });
    dispatch({ type: 'SET_AVATAR', payload: 'thinking' });
    dispatch({ type: 'SET_SPEECH', payload: '' });

    const conversation = stateRef.current.messages
      .filter(m => !m.isLoading)
      .map(m => ({ role: m.role, content: m.content }));

    const ctx = buildTeacherContext({
      problem: MOCK_PROBLEM,
      code: '',
      language: language.toUpperCase(),
      userMessage: trimmed,
      conversation,
      submissionResult: null,
    });

    try {
      const response = await sendTeacherMessage(ctx);
      dispatch({ type: 'REPLACE_LOADING', payload: { id: loadingId, content: response } });
      dispatch({ type: 'SET_SPEECH', payload: response });
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });

      if (stateRef.current.audioEnabled && !stateRef.current.isMuted) {
        speak(response);
      }
    } catch {
      dispatch({ type: 'REPLACE_LOADING', payload: { id: loadingId, content: '' } });
      dispatch({ type: 'SET_ERROR', payload: "Couldn't connect. Please try again." });
    }
  }, [speak, stopSpeech, language]);

  const handleMicToggle = () => {
    if (isRecording) {
      stopRecording();
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });
    } else {
      dispatch({ type: 'SET_AVATAR', payload: 'listening' });
      startRecording();
    }
  };

  const handleBack = () => {
    stopSpeech();
    navigate('/codespace');
  };

  return (
    <div className="fixed inset-0 bg-[#08080f] flex flex-col overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* ── Top Nav ── */}
      <header className="h-14 flex items-center justify-between px-5 border-b border-[#1a1a2a] flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <BeaconLogo size={26} variant="gradient" />
          <span className="text-[#e8e8e8] font-bold text-base hidden sm:block">beacon</span>
          <span className="text-[#2a2a3a] hidden sm:block">·</span>
          <span className="text-sm text-[#555] hidden sm:block">AI Teacher</span>
        </div>

        <button
          id="teacher-back-btn"
          onClick={handleBack}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-[#888]
            border border-[#1f1f2f] hover:text-[#ddd] hover:border-[#2a2a3a]
            transition-all duration-150 cursor-pointer"
          aria-label="Return to Codespace"
        >
          <ArrowLeft size={14} />
          Back to Codespace
        </button>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── LEFT: Problem context (collapsible) ── */}
        <div className={cn(
          'flex-shrink-0 border-r border-[#1a1a2a] transition-all duration-300 overflow-hidden flex flex-col',
          local.problemOpen ? 'w-72' : 'w-0',
        )}>
          <div className="p-4 overflow-y-auto flex-1 min-h-0">
            <div className="mb-3">
              <span className="text-[10px] uppercase tracking-widest text-[#444] font-medium">Current Problem</span>
            </div>
            <h3 className="text-sm font-bold text-[#e8e8e8] mb-1">{problemTitle}</h3>
            <span className="inline-block px-2 py-0.5 text-[10px] rounded-full bg-green-500/10 text-green-400 border border-green-500/20 mb-3">Easy</span>
            <p className="text-xs text-[#666] leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: MOCK_PROBLEM.description }} />

            {/* Quick actions */}
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-widest text-[#333] font-medium mb-2">Quick Actions</p>
              {QUICK_ACTIONS.map((qa) => (
                <button
                  key={qa.label}
                  onClick={() => handleSend(qa.prompt)}
                  disabled={local.isLoading}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#666]
                    border border-[#1e1e2a] hover:bg-violet-900/15 hover:border-violet-700/40 hover:text-violet-400
                    disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer text-left"
                >
                  <span className="text-violet-600">{qa.icon}</span>
                  {qa.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Problem toggle tab ── */}
        <button
          id="teacher-problem-toggle-btn"
          onClick={() => dispatch({ type: 'TOGGLE_PROBLEM' })}
          aria-label={local.problemOpen ? 'Hide problem panel' : 'Show problem panel'}
          className="flex-shrink-0 w-7 border-r border-[#1a1a2a] flex items-center justify-center
            text-[#333] hover:text-[#666] hover:bg-white/3 transition-all duration-150 cursor-pointer"
        >
          {local.problemOpen ? <ChevronDown size={12} className="-rotate-90" /> : <ChevronRight size={12} />}
        </button>

        {/* ── CENTER: Avatar + speech ── */}
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 py-6 min-w-0">
          {/* Avatar */}
          <div className="relative">
            <AITeacherAvatar state={isSpeaking ? 'speaking' : local.avatarState} size="lg" />
          </div>

          {/* Current speech text */}
          <div className="text-center max-w-lg min-h-[60px] flex items-center justify-center px-4">
            {local.currentSpeech ? (
              <p className="text-base text-[#ccc] leading-relaxed animate-[fadeIn_0.3s_ease-out]">
                "{local.currentSpeech}"
              </p>
            ) : local.isLoading ? (
              <div className="flex items-center gap-2 text-sm text-[#444]">
                <span className="inline-flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500/50 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '300ms' }} />
                </span>
                AI Teacher is thinking…
              </div>
            ) : local.messages.length === 0 ? (
              <div className="text-center space-y-1">
                <p className="text-lg font-medium text-[#ccc]">Let's solve this together!</p>
                <p className="text-sm text-[#444]">I'm here to help you think, not just give answers.</p>
              </div>
            ) : null}
          </div>

          {/* Voice waveform (when recording) */}
          {isRecording && (
            <div className="flex items-end gap-1 h-8">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-blue-500/60 rounded-full animate-[wave-bar_0.6s_ease-in-out_infinite]"
                  style={{
                    height: `${Math.random() * 80 + 20}%`,
                    animationDelay: `${i * 60}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Transcript preview */}
          {isRecording && interimTranscript && (
            <p className="text-sm text-blue-400/70 italic max-w-sm text-center">
              {interimTranscript}
            </p>
          )}

          {/* Mode toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111118] border border-[#1e1e2a]">
            <button
              id="teacher-mode-chat-btn"
              onClick={() => dispatch({ type: 'SET_MODE', payload: 'chat' })}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer',
                local.mode === 'chat'
                  ? 'bg-[#1e1e2e] text-[#ddd] shadow-sm'
                  : 'text-[#555] hover:text-[#888]',
              )}
              aria-label="Switch to chat mode"
            >
              <MessageSquare size={12} />
              Chat
            </button>
            <button
              id="teacher-mode-voice-btn"
              onClick={() => dispatch({ type: 'SET_MODE', payload: 'voice' })}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer',
                local.mode === 'voice'
                  ? 'bg-violet-600 text-white shadow-[0_0_8px_rgba(139,92,246,0.3)]'
                  : 'text-[#555] hover:text-[#888]',
              )}
              aria-label="Switch to voice mode"
            >
              <Mic size={12} />
              Voice
            </button>
          </div>

          {/* Voice Controls */}
          {local.mode === 'voice' && (
            <div className="flex items-center gap-4">
              {/* Mute toggle */}
              <button
                id="teacher-mute-btn"
                onClick={() => dispatch({ type: 'TOGGLE_MUTE' })}
                aria-label={local.isMuted ? 'Unmute' : 'Mute'}
                title={local.isMuted ? 'Unmute' : 'Mute'}
                className="w-11 h-11 flex items-center justify-center rounded-full
                  bg-[#141420] border border-[#2a2a3a] text-[#666]
                  hover:border-[#3a3a4a] hover:text-[#aaa] transition-all duration-150 cursor-pointer"
              >
                {local.isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>

              {/* Main mic button */}
              <button
                id="teacher-voice-mic-btn"
                onClick={handleMicToggle}
                disabled={!micSupported || local.isLoading}
                aria-label={isRecording ? 'Stop speaking' : 'Click to speak'}
                title={isRecording ? 'Click to stop' : 'Click to speak (or press Space)'}
                className={cn(
                  'w-16 h-16 flex items-center justify-center rounded-full border-2 transition-all duration-200 cursor-pointer',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  isRecording
                    ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] animate-[pulse_1.2s_ease-in-out_infinite]'
                    : 'bg-violet-600 border-violet-400 text-white hover:bg-violet-500 shadow-[0_0_16px_rgba(139,92,246,0.35)]',
                )}
              >
                {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
              </button>

              {/* Stop TTS */}
              <button
                id="teacher-stop-btn"
                onClick={() => { stopSpeech(); dispatch({ type: 'SET_AVATAR', payload: 'idle' }); }}
                aria-label="Stop speaking"
                title="Stop teacher audio"
                className="w-11 h-11 flex items-center justify-center rounded-full
                  bg-[#141420] border border-[#2a2a3a] text-[#666]
                  hover:border-red-500/50 hover:text-red-400 hover:bg-red-900/10 transition-all duration-150 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Keyboard hint */}
          {local.mode === 'voice' && micSupported && (
            <p className="text-[11px] text-[#333]">
              Click to speak <span className="px-1.5 py-0.5 rounded bg-[#1a1a2a] border border-[#2a2a3a] font-mono ml-1">Space</span>
            </p>
          )}

          {!micSupported && local.mode === 'voice' && (
            <p className="text-xs text-[#444] text-center max-w-xs">
              Voice not supported in this browser. Use the Chat tab instead.
            </p>
          )}
        </div>

        {/* ── RIGHT: Chat history panel ── */}
        <div className="w-80 flex-shrink-0 border-l border-[#1a1a2a] flex flex-col">
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a2a] flex-shrink-0">
            <span className="text-xs font-semibold text-[#888]">Conversation</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400/80" />
              <span className="text-[10px] text-[#555]">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
            {local.messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-center px-4">
                <MessageSquare size={24} className="text-[#2a2a3a]" />
                <p className="text-xs text-[#444]">Your conversation will appear here</p>
              </div>
            )}
            {local.messages.map((msg) => (
              <AITeacherMessage key={msg.id} message={msg} />
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Text input (visible in chat mode) */}
          {local.mode === 'chat' && (
            <div className="border-t border-[#1a1a2a] p-3 flex-shrink-0">
              {/* Quick actions */}
              <div className="flex flex-wrap gap-1 mb-2">
                {QUICK_ACTIONS.slice(0, 3).map((qa) => (
                  <button
                    key={qa.label}
                    onClick={() => handleSend(qa.prompt)}
                    disabled={local.isLoading}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] text-[#555]
                      border border-[#1e1e2a] hover:bg-violet-900/15 hover:border-violet-700/40 hover:text-violet-400
                      disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
                  >
                    <span className="text-violet-700">{qa.icon}</span>
                    {qa.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  id="teacher-full-text-input"
                  type="text"
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey && textInput.trim()) {
                      e.preventDefault();
                      handleSend(textInput);
                    }
                  }}
                  placeholder="Type a message…"
                  disabled={local.isLoading}
                  aria-label="Message to AI Teacher"
                  className="flex-1 bg-[#111118] border border-[#2a2a3a] rounded-xl px-3 py-2 text-xs text-[#ddd]
                    placeholder:text-[#333] outline-none focus:border-violet-600/50 transition-all duration-150
                    disabled:opacity-50"
                />
                <button
                  id="teacher-full-send-btn"
                  onClick={() => { if (textInput.trim()) handleSend(textInput); }}
                  disabled={local.isLoading || !textInput.trim()}
                  aria-label="Send message"
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-600 text-white
                    hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer self-end"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {local.error && (
            <div className="mx-3 mb-3 p-2.5 rounded-xl bg-red-950/20 border border-red-900/30 text-xs text-red-300 flex-shrink-0">
              {local.error}
            </div>
          )}
        </div>
      </div>

      {/* ── Space key voice shortcut ── */}
      <SpaceKeyListener
        mode={local.mode}
        isRecording={isRecording}
        isLoading={local.isLoading}
        micSupported={micSupported}
        onStart={() => { dispatch({ type: 'SET_AVATAR', payload: 'listening' }); startRecording(); }}
        onStop={stopRecording}
      />
    </div>
  );
}

// ─── Space key shortcut ────────────────────────────────────────────────────────
function SpaceKeyListener({
  mode, isRecording, isLoading, micSupported, onStart, onStop,
}: {
  mode: string; isRecording: boolean; isLoading: boolean; micSupported: boolean;
  onStart: () => void; onStop: () => void;
}) {
  useEffect(() => {
    if (mode !== 'voice' || !micSupported) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if focus is in an input
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Space' && !isRecording && !isLoading) {
        e.preventDefault();
        onStart();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Space' && isRecording) {
        e.preventDefault();
        onStop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [mode, isRecording, isLoading, micSupported, onStart, onStop]);

  return null;
}
