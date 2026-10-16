import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AITeacherState, AITeacherActions, VoiceArtist } from '../types/aiTeacher.types';
import { AITeacherHeader } from './AITeacherHeader';
import { AITeacherAvatar } from './AITeacherAvatar';
import { AITeacherChat } from './AITeacherChat';
import { AITeacherInput } from './AITeacherInput';
import { AITeacherQuickActions } from './AITeacherQuickActions';
import { AITeacherContextBadge } from './AITeacherContextBadge';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { cn } from '@/lib/utils';

interface AITeacherFloatingWindowProps {
  state: AITeacherState;
  actions: AITeacherActions;
  problemTitle: string;
  problemId: number;
  language: string;
  code: string;
  lastMessageContent?: string;
}

export function AITeacherFloatingWindow({
  state,
  actions,
  problemTitle,
  problemId,
  language,
  code,
}: AITeacherFloatingWindowProps) {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const lastSentRef = useRef('');

  // Animate in
  useEffect(() => {
    if (state.isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [state.isOpen]);

  // Voice input — when transcript finalized, send as voice message
  const { isRecording, isSupported: micSupported, interimTranscript, startRecording, stopRecording } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        actions.setInput(finalText);
        actions.sendMessage(finalText, true); // isVoice = true
        lastSentRef.current = finalText;
      }
      actions.setRecording(false);
    });

  const handleMicStart = () => {
    if (state.isRateLimited) return;
    actions.setRecording(true);
    startRecording();
  };

  const handleMicStop = () => {
    stopRecording();
    actions.setRecording(false);
  };

  /** Toggle avatar gender between Jit (MALE) and Myra (FEMALE) */
  const handleGenderToggle = () => {
    const next: VoiceArtist = state.avatarGender === 'MALE' ? 'FEMALE' : 'MALE';
    actions.setAvatarGender(next);
  };

  /** Expand: pass current chat state + context to the full teacher page */
  const handleExpand = () => {
    navigate('/teacher', {
      state: {
        messages: state.messages,
        sessionId: state.sessionId,
        problemTitle,
        problemId,
        language,
        code,
        avatarGender: state.avatarGender,
        audioEnabled: state.audioEnabled,
        isRateLimited: state.isRateLimited,
        rateLimitMessage: state.rateLimitMessage,
      },
    });
  };

  const emptyState = (
    <div className="flex flex-col items-center gap-3 py-4 px-2">
      <AITeacherAvatar state={state.avatarState} gender={state.avatarGender} size="md" />
      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-[#ddd]">
          Hi! I'm your AI Teacher 👋
        </p>
        <p className="text-xs text-[#555] leading-relaxed">
          Stuck on this problem?<br />Ask me anything!
        </p>
      </div>
    </div>
  );

  if (!state.isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-label="AI Teacher"
      aria-modal="false"
      className={cn(
        'fixed bottom-4 right-4 z-[9999]',
        'w-[340px] max-h-[540px]',
        'flex flex-col',
        'rounded-2xl overflow-hidden',
        'border border-[#2a2a3a]',
        'bg-[#0e0e1a]',
        'shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_0_1px_rgba(139,92,246,0.08)]',
        'transition-all duration-300 ease-out',
        visible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-4 scale-[0.97]',
      )}
    >
      {/* Header */}
      <AITeacherHeader
        onClose={actions.close}
        onExpand={handleExpand}
        avatarGender={state.avatarGender}
        onGenderToggle={handleGenderToggle}
      />

      {/* Context badge */}
      <AITeacherContextBadge problemTitle={problemTitle} language={language} />

      {/* Chat area */}
      <AITeacherChat
        messages={state.messages}
        error={state.error}
        avatarGender={state.avatarGender}
        onRetry={() => {
          if (lastSentRef.current) {
            actions.sendMessage(lastSentRef.current);
          }
        }}
        onClearError={actions.clearError}
        emptyStateNode={emptyState}
      />

      {/* Quick actions — show when chat is empty OR always at top after first message */}
      <AITeacherQuickActions
        onAction={(prompt) => {
          actions.sendMessage(prompt, false); // quick actions = chat (not voice)
          lastSentRef.current = prompt;
        }}
        disabled={state.isLoading || state.isRateLimited}
      />

      {/* Input */}
      <AITeacherInput
        value={state.input}
        onChange={actions.setInput}
        onSend={(text, isVoice) => {
          lastSentRef.current = text;
          actions.sendMessage(text, isVoice);
        }}
        onMicStart={handleMicStart}
        onMicStop={handleMicStop}
        onToggleAudio={actions.toggleAudio}
        isLoading={state.isLoading}
        isRecording={isRecording}
        audioEnabled={state.audioEnabled}
        micSupported={micSupported}
        interimTranscript={interimTranscript}
        isRateLimited={state.isRateLimited}
        rateLimitMessage={state.rateLimitMessage}
      />
    </div>,
    document.body,
  );
}
