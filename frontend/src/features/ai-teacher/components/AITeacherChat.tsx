import { useEffect, useRef } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { TeacherMessage, VoiceArtist } from '../types/aiTeacher.types';
import { AITeacherMessage } from './AITeacherMessage';

interface AITeacherChatProps {
  messages: TeacherMessage[];
  error: string | null;
  avatarGender?: VoiceArtist;
  onRetry?: () => void;
  onClearError?: () => void;
  emptyStateNode?: React.ReactNode;
}

export function AITeacherChat({ messages, error, avatarGender, onRetry, onClearError, emptyStateNode }: AITeacherChatProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
      {/* Empty state */}
      {messages.length === 0 && !error && emptyStateNode}

      {/* Messages */}
      {messages.map((msg) => (
        <AITeacherMessage key={msg.id} message={msg} avatarGender={avatarGender} />
      ))}

      {/* Error state */}
      {error && (
        <div className="flex flex-col gap-2 p-3 rounded-xl bg-red-950/20 border border-red-900/30 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-start gap-2">
            <AlertCircle size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-300 leading-relaxed">{error}</p>
          </div>
          {onRetry && (
            <button
              id="teacher-retry-btn"
              onClick={() => {
                onClearError?.();
                onRetry();
              }}
              className="flex items-center gap-1.5 text-[11px] text-red-400 hover:text-red-300 transition-colors cursor-pointer"
              aria-label="Try again"
            >
              <RefreshCw size={11} />
              Try Again
            </button>
          )}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
