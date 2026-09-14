import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AITeacherState, AITeacherActions } from '../types/aiTeacher.types';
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
  language: string;
  lastMessageContent?: string;
}

export function AITeacherFloatingWindow({
  state,
  actions,
  problemTitle,
  language,
  lastMessageContent,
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

  // Voice input — when transcript finalized, send it
  const { isRecording, isSupported: micSupported, interimTranscript, startRecording, stopRecording } =
    useVoiceInput((finalText) => {
      if (finalText.trim()) {
        actions.setInput(finalText);
        actions.sendMessage(finalText);
        lastSentRef.current = finalText;
      }
      actions.setRecording(false);
    });

  const handleMicToggle = () => {
    if (isRecording) {
      stopRecording();
      actions.setRecording(false);
    } else {
      actions.setRecording(true);
      startRecording();
    }
  };

  const handleExpand = () => {
    navigate('/teacher', {
      state: {
        messages: state.messages,
        sessionId: state.sessionId,
        problemTitle,
        language,
        audioEnabled: state.audioEnabled,
      },
    });
  };

  const emptyState = (
    <div className="flex flex-col items-center gap-3 py-4 px-2">
      <AITeacherAvatar state={state.avatarState} size="md" />
      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-[#ddd]">Hi! I'm your AI Teacher 👋</p>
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
        'w-[340px] max-h-[520px]',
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
      <AITeacherHeader onClose={actions.close} onExpand={handleExpand} />

      {/* Context badge */}
      <AITeacherContextBadge problemTitle={problemTitle} language={language} />

      {/* Chat area */}
      <AITeacherChat
        messages={state.messages}
        error={state.error}
        onRetry={() => {
          if (lastSentRef.current) {
            actions.sendMessage(lastSentRef.current);
          }
        }}
        onClearError={actions.clearError}
        emptyStateNode={emptyState}
      />

      {/* Quick actions — only when there are messages */}
      {state.messages.length > 0 && (
        <AITeacherQuickActions
          onAction={(prompt) => {
            actions.sendMessage(prompt);
            lastSentRef.current = prompt;
          }}
          disabled={state.isLoading}
        />
      )}

      {/* Input */}
      <AITeacherInput
        value={state.input}
        onChange={actions.setInput}
        onSend={(text) => {
          lastSentRef.current = text;
          actions.sendMessage(text);
        }}
        onMicToggle={handleMicToggle}
        onToggleAudio={actions.toggleAudio}
        onSwitchToVoice={handleExpand}
        isLoading={state.isLoading}
        isRecording={isRecording}
        audioEnabled={state.audioEnabled}
        micSupported={micSupported}
        interimTranscript={interimTranscript}
      />
    </div>,
    document.body,
  );
}
