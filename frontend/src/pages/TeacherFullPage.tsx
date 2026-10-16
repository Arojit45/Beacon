import { useState, useReducer, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mic, MicOff, Volume2, VolumeX, X, MessageSquare, ChevronDown, ChevronRight,
  ArrowLeft, Lightbulb, Bug, BookOpen, Zap, BarChart2, Send, Lock,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AITeacherAvatar, getAvatarName } from '@/features/ai-teacher/components/AITeacherAvatar';
import { AITeacherMessage } from '@/features/ai-teacher/components/AITeacherMessage';
import { MicPermissionModal } from '@/features/ai-teacher/components/MicPermissionModal';
import { useVoiceInput, checkMicPermission, requestMicAccess } from '@/features/ai-teacher/hooks/useVoiceInput';
import { useTeacherSpeech } from '@/features/ai-teacher/hooks/useTeacherSpeech';
import { sendTeacherMessage, buildTeacherRequest, RateLimitError, getTodayRateLimit } from '@/features/ai-teacher/services/aiTeacherService';
import type { TeacherMessage, TeacherAvatarState, VoiceArtist } from '@/features/ai-teacher/types/aiTeacher.types';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { cn } from '@/lib/utils';

function generateId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ─── State ────────────────────────────────────────────────────────────────────

interface FullTeacherState {
  messages: TeacherMessage[];
  currentSpeech: string;
  avatarState: TeacherAvatarState;
  avatarGender: VoiceArtist;
  isLoading: boolean;
  audioEnabled: boolean;
  error: string | null;
  mode: 'chat' | 'voice';
  problemOpen: boolean;
  isRateLimited: boolean;
  rateLimitMessage: string | null;
}

type FullAction =
  | { type: 'ADD_MSG'; payload: TeacherMessage }
  | { type: 'REPLACE_LOADING'; payload: { id: string; content: string; isAudio?: boolean; voiceArtist?: VoiceArtist } }
  | { type: 'SET_AVATAR'; payload: TeacherAvatarState }
  | { type: 'SET_SPEECH'; payload: string }
  | { type: 'TOGGLE_AUDIO' }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_MODE'; payload: 'chat' | 'voice' }
  | { type: 'TOGGLE_PROBLEM' }
  | { type: 'SET_AVATAR_GENDER'; payload: VoiceArtist }
  | { type: 'SET_RATE_LIMITED'; payload: { message: string } };

function reducer(state: FullTeacherState, action: FullAction): FullTeacherState {
  switch (action.type) {
    case 'ADD_MSG':
      return { ...state, messages: [...state.messages, action.payload], isLoading: action.payload.isLoading === true };
    case 'REPLACE_LOADING': {
      const msgs = state.messages.map(m =>
        m.id === action.payload.id
          ? { ...m, content: action.payload.content, isLoading: false, isAudio: action.payload.isAudio, voiceArtist: action.payload.voiceArtist }
          : m,
      );
      return { ...state, messages: msgs, isLoading: false };
    }
    case 'SET_AVATAR': return { ...state, avatarState: action.payload };
    case 'SET_SPEECH': return { ...state, currentSpeech: action.payload };
    case 'TOGGLE_AUDIO': return { ...state, audioEnabled: !state.audioEnabled };
    case 'SET_ERROR': return { ...state, error: action.payload, isLoading: false, avatarState: 'idle' };
    case 'SET_MODE': return { ...state, mode: action.payload };
    case 'TOGGLE_PROBLEM': return { ...state, problemOpen: !state.problemOpen };
    case 'SET_AVATAR_GENDER': return { ...state, avatarGender: action.payload };
    case 'SET_RATE_LIMITED':
      return {
        ...state,
        isRateLimited: true,
        rateLimitMessage: action.payload.message,
        isLoading: false,
        avatarState: 'idle',
      };
    default: return state;
  }
}

// ─── Quick actions ────────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { label: 'Give me a hint', icon: <Lightbulb size={14} />, prompt: 'Can you give me a hint without revealing the full solution?' },
  { label: 'Debug my code', icon: <Bug size={14} />, prompt: 'Can you help me debug my current code? I think something is wrong with my logic.' },
  { label: 'Explain concept', icon: <BookOpen size={14} />, prompt: 'Can you explain the key concept or data structure I should use for this problem?' },
  { label: 'Analyze approach', icon: <Zap size={14} />, prompt: 'Can you analyze my current approach and tell me if I\'m on the right track?' },
  { label: 'Time complexity', icon: <BarChart2 size={14} />, prompt: 'What is the time and space complexity of my current solution? Can we do better?' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export function TeacherFullPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as any) ?? {};

  // ── Restore state from Codespace expand (if available) ──
  const initialMessages: TeacherMessage[] = locationState.messages ?? [];
  const problemTitle: string = locationState.problemTitle ?? 'Current Problem';
  const problemId: number = locationState.problemId ?? 0;
  const language: string = locationState.language ?? 'JAVA';
  const initialCode: string = locationState.code ?? '';
  const initialGender: VoiceArtist = locationState.avatarGender ?? 'FEMALE';
  const fromCodespace = Boolean(locationState.problemId);

  const todayLimit = getTodayRateLimit();
  const initialIsRateLimited = Boolean(locationState.isRateLimited ?? todayLimit.isLimited);
  const initialRateLimitMsg = locationState.rateLimitMessage ?? (todayLimit.isLimited ? todayLimit.message : null);

  const [local, dispatch] = useReducer(reducer, {
    messages: initialMessages,
    currentSpeech: '',
    avatarState: 'idle',
    avatarGender: initialGender,
    isLoading: false,
    audioEnabled: locationState.audioEnabled ?? true,
    error: null,
    mode: 'chat',
    problemOpen: false,
    isRateLimited: initialIsRateLimited,
    rateLimitMessage: initialRateLimitMsg,
  });

  const [textInput, setTextInput] = useState('');
  const [micModal, setMicModal] = useState<null | 'prompt' | 'denied'>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const lastSentRef = useRef('');
  const stateRef = useRef(local);
  stateRef.current = local;
  const codeRef = useRef(initialCode);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [local.messages.length]);

  // TTS — gender-aware
  const { speak, stop: stopSpeech, isSpeaking } = useTeacherSpeech(
    () => dispatch({ type: 'SET_AVATAR', payload: 'speaking' }),
    () => dispatch({ type: 'SET_AVATAR', payload: 'idle' }),
  );

  // STT
  const { isRecording, isSupported: micSupported, interimTranscript, startRecording, stopRecording } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        handleSend(finalText, true);
      }
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });
    });

  const handleSend = useCallback(async (text: string, isVoice = false) => {
    const trimmed = text.trim();
    if (!trimmed || stateRef.current.isLoading || stateRef.current.isRateLimited) return;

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

    const req = buildTeacherRequest({
      problemId,
      fullCode: codeRef.current,
      language: language.toUpperCase(),
      userMessage: trimmed,
      isAudio: isVoice,
      voiceArtist: stateRef.current.avatarGender,
    });

    try {
      const response = await sendTeacherMessage(req);
      dispatch({
        type: 'REPLACE_LOADING',
        payload: {
          id: loadingId,
          content: response.message,
          isAudio: response.isAudio,
          voiceArtist: response.voiceArtist,
        },
      });
      dispatch({ type: 'SET_SPEECH', payload: response.message });
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });

      // Enforce that audio only plays if the user actually used voice mode AND audio is enabled
      if (isVoice && response.isAudio !== false && stateRef.current.audioEnabled) {
        speak(response.message, stateRef.current.avatarGender);
      }
    } catch (err) {
      if (err instanceof RateLimitError) {
        const limitMsg = err.message || "You've reached your daily AI Teacher limit. Please try again tomorrow.";
        dispatch({
          type: 'REPLACE_LOADING',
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
        dispatch({ type: 'REPLACE_LOADING', payload: { id: loadingId, content: '' } });
        dispatch({ type: 'SET_ERROR', payload: "Couldn't connect to AI Teacher. Please try again." });
      }
    }
  }, [speak, stopSpeech, language, problemId]);

  const handleMicClick = async () => {
    if (stateRef.current.isRateLimited) return;
    if (isRecording) {
      stopRecording();
      dispatch({ type: 'SET_AVATAR', payload: 'idle' });
      return;
    }
    const perm = await checkMicPermission();
    if (perm === 'granted') {
      dispatch({ type: 'SET_AVATAR', payload: 'listening' });
      startRecording();
    } else if (perm === 'denied') {
      setMicModal('denied');
    } else {
      setMicModal('prompt');
    }
  };

  const handleModalAllow = async () => {
    setMicModal(null);
    const granted = await requestMicAccess();
    if (granted) {
      dispatch({ type: 'SET_AVATAR', payload: 'listening' });
      startRecording();
    }
  };

  const handleBack = () => {
    stopSpeech();
    if (fromCodespace && problemId) {
      navigate(`/codespace/${problemId}`);
    } else {
      navigate('/dashboard');
    }
  };

  const handleGenderToggle = () => {
    const next: VoiceArtist = local.avatarGender === 'MALE' ? 'FEMALE' : 'MALE';
    dispatch({ type: 'SET_AVATAR_GENDER', payload: next });
  };

  const avatarName = getAvatarName(local.avatarGender);

  return (
    <div className="fixed inset-0 bg-[#0d0d0d] flex flex-col overflow-hidden text-[#e8e8e8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {micModal && (
        <MicPermissionModal
          permissionState={micModal}
          onAllow={handleModalAllow}
          onCancel={() => setMicModal(null)}
        />
      )}

      {/* ── Top Nav ── */}
      <header className="h-14 flex items-center justify-between px-5 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <BeaconLogo size={28} variant="gradient" />
          <span className="text-[#e8e8e8] font-bold text-base tracking-tight hidden sm:block select-none">beacon</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleGenderToggle}
            title={`Switch to ${local.avatarGender === 'MALE' ? 'Myra (Female)' : 'Jit (Male)'}`}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 cursor-pointer',
              local.avatarGender === 'FEMALE'
                ? 'bg-pink-900/20 border-pink-500/30 text-pink-400 hover:border-pink-500/50'
                : 'bg-violet-900/20 border-violet-500/30 text-violet-400 hover:border-violet-500/50',
            )}
          >
            <span className="text-sm">{local.avatarGender === 'MALE' ? '♂' : '♀'}</span>
            <span>{avatarName}</span>
          </button>

          <button
            onClick={handleBack}
            className="group flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-[#aaa]
              bg-[#141414] border border-[#2a2a2a] hover:text-[#eee] hover:bg-[#1f1f1f] hover:border-[#3a3a3a]
              transition-all duration-150 cursor-pointer"
            aria-label="Return to Codespace"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            {fromCodespace ? 'Back to Codespace' : 'Dashboard'}
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative z-10">

        {/* ── LEFT: Problem context (collapsible) ── */}
        <div className={cn(
          'flex-shrink-0 border-r border-[#1f1f1f] bg-[#0d0d0d] transition-all duration-300 ease-out overflow-hidden flex flex-col',
          local.problemOpen ? 'w-[320px] opacity-100' : 'w-0 opacity-0',
        )}>
          <div className="p-6 overflow-y-auto flex-1 min-h-0 custom-scrollbar">
            <div className="mb-4 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
              <span className="text-[11px] uppercase tracking-widest text-[#888] font-semibold">Current Context</span>
            </div>
            <h3 className="text-lg font-bold text-[#eee] mb-2 leading-tight">{problemTitle}</h3>
            <p className="text-xs text-[#888] font-medium mb-6 bg-[#141414] inline-flex px-2 py-1 rounded-md border border-[#1f1f1f]">
              Language: <span className="text-[#ccc] ml-1">{language}</span>
            </p>

            {!fromCodespace && (
              <div className="p-4 rounded-xl bg-orange-950/30 border border-orange-900/50 mb-6">
                <p className="text-xs text-orange-200/80 leading-relaxed">
                  Navigate from a problem's Codespace to give the AI Teacher full context of your code.
                </p>
              </div>
            )}

            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span className="text-[11px] uppercase tracking-widest text-[#888] font-semibold">Quick Actions</span>
              </div>
              {QUICK_ACTIONS.map((qa) => (
                <button
                  key={qa.label}
                  onClick={() => handleSend(qa.prompt, false)}
                  disabled={local.isLoading || local.isRateLimited}
                  className="group flex items-start gap-3 p-3 rounded-xl bg-[#141414] border border-[#1f1f1f] 
                    hover:bg-[#1a1a2e] hover:border-violet-500/30 transition-all duration-150 cursor-pointer text-left w-full
                    disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="p-1.5 rounded-lg bg-[#1f1f1f] group-hover:bg-violet-900/40 group-hover:text-violet-400 text-[#666] transition-colors mt-0.5">
                    {qa.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-semibold text-[#aaa] group-hover:text-[#eee] transition-colors">{qa.label}</h4>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Problem toggle tab ── */}
        <div className={cn(
          "relative z-20 flex items-center h-full transition-all duration-300",
          local.problemOpen ? "-ml-4" : "ml-0"
        )}>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_PROBLEM' })}
            aria-label={local.problemOpen ? 'Hide problem panel' : 'Show problem panel'}
            className={cn(
              "flex items-center justify-center bg-[#141414] border border-[#1f1f1f] text-[#666]",
              "hover:text-[#eee] hover:bg-[#1f1f1f] hover:border-[#3a3a3a] hover:scale-105 transition-all duration-150 cursor-pointer shadow-md",
              local.problemOpen ? "w-8 h-8 rounded-full" : "w-6 h-12 rounded-r-xl border-l-0"
            )}
          >
            {local.problemOpen ? <ChevronDown size={14} className="-rotate-90" /> : <ChevronRight size={14} />}
          </button>
        </div>

        {/* ── CENTER: Avatar + speech ── */}
        <div className="flex-1 flex flex-col items-center justify-center gap-10 px-8 py-6 min-w-0">
          
          <div className="flex flex-col items-center gap-6">
            {/* Avatar with ambient pedestal */}
            <div className="relative group">
              {/* Soft, blurred glowing aura instead of a sharp bordered ring */}
              <div className="absolute inset-[-40px] rounded-full bg-violet-600/10 blur-2xl transition-all duration-700 group-hover:bg-violet-500/20 group-hover:blur-3xl" />
              <div className="absolute inset-[-10px] rounded-full border border-[#1f1f1f] bg-[#141414] shadow-inner transition-all duration-500 group-hover:border-violet-500/30" />
              
              <div className="relative z-10">
                <AITeacherAvatar
                  state={isSpeaking ? 'speaking' : local.avatarState}
                  gender={local.avatarGender}
                  size="lg"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <h2 className="text-xl font-bold text-[#eee] tracking-wide">
                {avatarName}
              </h2>
              {local.isLoading ? (
                <span className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-violet-900/30 border border-violet-500/30 text-[11px] font-semibold text-violet-300 uppercase tracking-widest animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  Analyzing...
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[#666] uppercase tracking-widest mt-1">AI Tutor</span>
              )}
            </div>
          </div>

          {/* Mode toggle (Segmented Control style) */}
          <div className="flex items-center p-1 rounded-xl bg-[#0a0a0a] border border-[#1f1f1f] shadow-inner">
            <button
              onClick={() => dispatch({ type: 'SET_MODE', payload: 'chat' })}
              className={cn(
                'flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer',
                local.mode === 'chat'
                  ? 'bg-[#1f1f1f] text-[#eee] shadow-sm'
                  : 'text-[#666] hover:text-[#aaa] hover:bg-[#141414]',
              )}
            >
              <MessageSquare size={14} />
              Chat Mode
            </button>
            <button
              onClick={() => dispatch({ type: 'SET_MODE', payload: 'voice' })}
              className={cn(
                'flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer',
                local.mode === 'voice'
                  ? 'bg-violet-600 text-[#fff] shadow-sm'
                  : 'text-[#666] hover:text-[#aaa] hover:bg-[#141414]',
              )}
            >
              <Mic size={14} />
              Voice Mode
            </button>
          </div>

          {/* Voice Controls Area */}
          {local.mode === 'voice' && (
            <div className="flex flex-col items-center gap-6 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => dispatch({ type: 'TOGGLE_AUDIO' })}
                  title={local.audioEnabled ? 'Mute AI Teacher' : 'Unmute AI Teacher'}
                  className={cn(
                    "w-12 h-12 flex items-center justify-center rounded-2xl border transition-all duration-300 cursor-pointer shadow-lg",
                    local.audioEnabled 
                      ? "bg-white/10 border-white/20 text-white hover:bg-white/15" 
                      : "bg-black/40 border-white/5 text-white/40 hover:text-white/70 hover:bg-white/5"
                  )}
                >
                  {local.audioEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>

                <button
                  onClick={handleMicClick}
                  disabled={!micSupported || local.isLoading || local.isRateLimited}
                  title={local.isRateLimited ? 'Daily limit reached' : isRecording ? 'Stop recording' : 'Start voice input'}
                  className={cn(
                    'w-20 h-20 flex items-center justify-center rounded-full border-2 transition-all duration-300 cursor-pointer',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                    local.isRateLimited
                      ? 'bg-[#181818] border-[#333] text-[#555]'
                      : isRecording
                      ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_30px_rgba(59,130,246,0.6)] animate-[pulse_1.5s_ease-in-out_infinite] scale-105'
                      : 'bg-violet-600 border-violet-400/50 text-white hover:bg-violet-500 hover:scale-105 shadow-[0_0_24px_rgba(139,92,246,0.4)]',
                  )}
                >
                  {local.isRateLimited ? <Lock size={28} /> : isRecording ? <MicOff size={30} /> : <Mic size={30} />}
                </button>

                <button
                  onClick={() => { stopSpeech(); dispatch({ type: 'SET_AVATAR', payload: 'idle' }); }}
                  title="Stop AI speech"
                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black/40 border border-white/5 text-white/40
                    hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300 cursor-pointer shadow-lg"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="h-10 flex flex-col items-center justify-center mt-2">
                {isRecording ? (
                  <div className="flex items-end gap-1.5 h-6">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div
                        key={i}
                        className="w-1.5 bg-blue-400/80 rounded-full animate-[wave-bar_0.7s_ease-in-out_infinite]"
                        style={{ height: `${Math.random() * 80 + 20}%`, animationDelay: `${i * 40}ms` }}
                      />
                    ))}
                  </div>
                ) : local.isRateLimited ? (
                  <p className="text-xs font-medium text-amber-400/90 tracking-wide uppercase flex items-center gap-1.5">
                    <Lock size={12} />
                    <span>Daily limit reached • Resets tomorrow</span>
                  </p>
                ) : micSupported ? (
                  <p className="text-xs font-medium text-white/40 tracking-wide uppercase">
                    Click mic or press <span className="px-2 py-1 rounded-md bg-white/10 text-white/80 mx-1">Space</span> to speak
                  </p>
                ) : (
                  <p className="text-xs font-medium text-red-400/80">Voice not supported in this browser.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Chat history panel ── */}
        <div className="w-[360px] flex-shrink-0 border-l border-[#1f1f1f] bg-[#0d0d0d] flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
          {/* Panel header */}
          <div className="h-14 flex items-center justify-between px-5 border-b border-[#1f1f1f] flex-shrink-0 bg-[#0f0f0f]">
            <span className="text-sm font-bold text-[#eee] tracking-wide">Conversation</span>
            <div className="flex items-center gap-2 bg-green-950/30 px-2.5 py-1 rounded-full border border-green-900/50">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)] animate-[pulse_2s_ease-in-out_infinite]" />
              <span className="text-[10px] font-bold text-green-500 uppercase tracking-wider">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0 custom-scrollbar">
            {local.messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6 opacity-60">
                <div className="w-16 h-16 rounded-full bg-[#141414] border border-[#1f1f1f] flex items-center justify-center">
                  <MessageSquare size={28} className="text-[#666]" />
                </div>
                <p className="text-sm text-[#888] font-medium">Your conversation history will appear here.</p>
              </div>
            )}
            {local.messages.map((msg) => (
              <AITeacherMessage key={msg.id} message={msg} avatarGender={local.avatarGender} />
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Text input — visible in chat mode */}
          {local.mode === 'chat' && (
            <div className="p-4 bg-[#0f0f0f] border-t border-[#1f1f1f] flex-shrink-0">
              {local.isRateLimited && (
                <div className="flex items-center gap-2.5 mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium animate-[fadeIn_0.2s_ease-out]">
                  <Lock size={14} className="text-amber-400 flex-shrink-0" />
                  <span className="leading-snug">{local.rateLimitMessage || "You've reached your daily AI Teacher limit. Please try again tomorrow."}</span>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey && textInput.trim() && !local.isRateLimited) {
                      e.preventDefault();
                      handleSend(textInput, false);
                    }
                  }}
                  placeholder={local.isRateLimited ? 'Daily limit reached • Resets tomorrow' : 'Ask a question...'}
                  disabled={local.isLoading || local.isRateLimited}
                  className={cn(
                    'flex-1 border rounded-xl px-4 py-3 text-sm outline-none transition-all duration-150 disabled:opacity-50',
                    local.isRateLimited
                      ? 'bg-[#141210] border-amber-500/20 text-[#888] placeholder:text-amber-400/50'
                      : 'bg-[#141414] border-[#2a2a2a] text-[#eee] placeholder:text-[#666] focus:border-violet-500/50 focus:bg-[#1a1a1a] focus:ring-2 focus:ring-violet-500/10',
                  )}
                />
                <button
                  onClick={() => { if (textInput.trim() && !local.isRateLimited) handleSend(textInput, false); }}
                  disabled={local.isLoading || local.isRateLimited || !textInput.trim()}
                  title={local.isRateLimited ? 'Daily limit reached' : 'Send message'}
                  className="w-12 h-12 flex items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm
                    hover:bg-violet-500 disabled:opacity-30 disabled:hover:shadow-none 
                    disabled:cursor-not-allowed transition-all duration-150 cursor-pointer self-end"
                >
                  {local.isRateLimited ? <Lock size={16} /> : <Send size={18} className="ml-0.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {local.error && (
            <div className="mx-4 mb-4 p-3 rounded-xl bg-red-950/30 border border-red-900/50 text-xs text-red-300 font-medium flex-shrink-0">
              {local.error}
            </div>
          )}
        </div>
      </div>

      <SpaceKeyListener
        mode={local.mode}
        isRecording={isRecording}
        isLoading={local.isLoading}
        isRateLimited={local.isRateLimited}
        micSupported={micSupported}
        onStart={handleMicClick}
        onStop={stopRecording}
      />
    </div>
  );
}

function SpaceKeyListener({
  mode, isRecording, isLoading, isRateLimited, micSupported, onStart, onStop,
}: {
  mode: string; isRecording: boolean; isLoading: boolean; isRateLimited: boolean; micSupported: boolean;
  onStart: () => void; onStop: () => void;
}) {
  useEffect(() => {
    if (mode !== 'voice' || !micSupported || isRateLimited) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Space' && !isRecording && !isLoading && !isRateLimited) {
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
  }, [mode, isRecording, isLoading, isRateLimited, micSupported, onStart, onStop]);
  return null;
}

