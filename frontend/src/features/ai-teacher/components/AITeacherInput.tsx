import { useRef, useState, type KeyboardEvent } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MicPermissionModal } from './MicPermissionModal';
import { checkMicPermission, requestMicAccess } from '../hooks/useVoiceInput';

interface AITeacherInputProps {
  value: string;
  onChange: (text: string) => void;
  onSend: (text: string, isVoice?: boolean) => void;
  onMicStart: () => void;   // called when recording actually starts
  onMicStop: () => void;    // called when recording stops
  onToggleAudio: () => void;
  isLoading: boolean;
  isRecording: boolean;
  audioEnabled: boolean;
  micSupported: boolean;
  interimTranscript?: string;
  isRateLimited?: boolean;
  rateLimitMessage?: string | null;
}

export function AITeacherInput({
  value,
  onChange,
  onSend,
  onMicStart,
  onMicStop,
  onToggleAudio,
  isLoading,
  isRecording,
  audioEnabled,
  micSupported,
  interimTranscript,
  isRateLimited = false,
  rateLimitMessage,
}: AITeacherInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [micModal, setMicModal] = useState<null | 'prompt' | 'denied'>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && !isRateLimited && value.trim()) {
        onSend(value, false); // typed = isVoice: false
      }
    }
  };

  const handleSend = () => {
    if (!isLoading && !isRateLimited && value.trim()) {
      onSend(value, false);
      inputRef.current?.focus();
    }
  };

  /** Handle mic button click — check permission first */
  const handleMicClick = async () => {
    if (isRecording) {
      onMicStop();
      return;
    }

    const perm = await checkMicPermission();

    if (perm === 'granted') {
      // Permission already granted — start recording
      onMicStart();
    } else if (perm === 'denied') {
      // Blocked — show info modal
      setMicModal('denied');
    } else {
      // 'prompt' — show our custom prompt before triggering the browser dialog
      setMicModal('prompt');
    }
  };

  /** User clicked "Allow" in our modal — trigger browser permission then start */
  const handleModalAllow = async () => {
    setMicModal(null);
    const granted = await requestMicAccess();
    if (granted) {
      onMicStart();
    } else {
      // If denied after our prompt, show blocked info next time they click
      // Just close silently for now
    }
  };

  return (
    <div className="flex-shrink-0">
      {/* Mic permission modal */}
      {micModal && (
        <MicPermissionModal
          permissionState={micModal}
          onAllow={handleModalAllow}
          onCancel={() => setMicModal(null)}
        />
      )}

      {/* Rate limit banner OR Controls row */}
      {isRateLimited ? (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border-t border-amber-500/20 text-amber-300 text-[11px] font-medium">
          <Lock size={11} className="text-amber-400 flex-shrink-0" />
          <span className="truncate">{rateLimitMessage || 'Daily limit reached • Resets tomorrow'}</span>
        </div>
      ) : (
        <div className="flex items-center justify-between px-3 py-1.5 border-t border-[#1e1e2a]">
          {/* Talk label — subtle, no navigate */}
          <span className="flex items-center gap-1.5 text-[10px] text-[#444]">
            <Mic size={10} />
            <span>Use mic to speak</span>
          </span>

          {/* Audio toggle */}
          <button
            id="teacher-audio-toggle-btn"
            onClick={onToggleAudio}
            title={audioEnabled ? 'Mute teacher voice' : 'Enable teacher voice'}
            className="flex items-center gap-1 text-[10px] text-[#444] hover:text-[#888] transition-colors duration-150 cursor-pointer"
            aria-label={audioEnabled ? 'Mute teacher voice' : 'Enable teacher voice'}
          >
            {audioEnabled ? <Volume2 size={11} /> : <VolumeX size={11} />}
            <span>{audioEnabled ? 'Voice on' : 'Voice off'}</span>
          </button>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-center gap-2 px-3 py-2 border-t border-[#1e1e2a] bg-[#0e0e18]">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            id="teacher-text-input"
            type="text"
            value={isRecording ? (interimTranscript ?? value) : value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRateLimited
                ? 'Daily limit reached • Resets tomorrow'
                : isRecording
                ? 'Listening…'
                : 'Type your question here…'
            }
            disabled={isLoading || isRateLimited}
            aria-label="Message to AI Teacher"
            className={cn(
              'w-full bg-[#141420] border rounded-xl px-3 py-2 text-xs text-[#ddd]',
              'placeholder:text-[#333] outline-none transition-all duration-150',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isRateLimited
                ? 'border-amber-500/20 bg-[#16120e] text-[#888] placeholder:text-amber-400/60'
                : isRecording
                ? 'border-blue-500/40 bg-[#0d1220]'
                : 'border-[#2a2a3a] focus:border-violet-600/50 focus:bg-[#141428]',
            )}
          />
        </div>

        {/* Mic button — only if speech is supported */}
        {micSupported && (
          <button
            id="teacher-mic-btn"
            onClick={handleMicClick}
            disabled={isLoading || isRateLimited}
            aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
            title={isRateLimited ? 'Daily limit reached' : isRecording ? 'Stop recording' : 'Start voice input'}
            className={cn(
              'w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-150 cursor-pointer flex-shrink-0',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              isRateLimited
                ? 'bg-[#141420] border-[#222] text-[#444]'
                : isRecording
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-400 animate-[pulse_1s_ease-in-out_infinite]'
                : 'bg-[#141420] border-[#2a2a3a] text-[#555] hover:border-[#444] hover:text-[#aaa]',
            )}
          >
            {isRecording ? <MicOff size={13} /> : <Mic size={13} />}
          </button>
        )}

        {/* Send button */}
        <button
          id="teacher-send-btn"
          onClick={handleSend}
          disabled={isLoading || isRateLimited || !value.trim()}
          aria-label="Send message"
          title={isRateLimited ? 'Daily limit reached' : 'Send message (Enter)'}
          className={cn(
            'w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer flex-shrink-0',
            'disabled:opacity-30 disabled:cursor-not-allowed',
            value.trim() && !isLoading && !isRateLimited
              ? 'bg-violet-600 border-violet-500 text-white hover:bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.3)]'
              : 'bg-[#141420] border-[#2a2a3a] text-[#444]',
          )}
        >
          {isRateLimited ? <Lock size={12} /> : <Send size={13} />}
        </button>
      </div>
    </div>
  );
}
