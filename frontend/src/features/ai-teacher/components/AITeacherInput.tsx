import { useRef, type KeyboardEvent } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AITeacherInputProps {
  value: string;
  onChange: (text: string) => void;
  onSend: (text: string) => void;
  onMicToggle: () => void;
  onToggleAudio: () => void;
  onSwitchToVoice: () => void;
  isLoading: boolean;
  isRecording: boolean;
  audioEnabled: boolean;
  micSupported: boolean;
  interimTranscript?: string;
}

export function AITeacherInput({
  value,
  onChange,
  onSend,
  onMicToggle,
  onToggleAudio,
  onSwitchToVoice,
  isLoading,
  isRecording,
  audioEnabled,
  micSupported,
  interimTranscript,
}: AITeacherInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSend(value);
      }
    }
  };

  const handleSend = () => {
    if (!isLoading && value.trim()) {
      onSend(value);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex-shrink-0">
      {/* Voice mode switch row */}
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-[#1e1e2a]">
        <button
          id="teacher-switch-voice-btn"
          onClick={onSwitchToVoice}
          className="flex items-center gap-1.5 text-[10px] text-[#555] hover:text-violet-400 transition-colors duration-150 cursor-pointer"
          aria-label="Switch to voice mode"
        >
          <Mic size={10} />
          <span>Talk instead</span>
        </button>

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
            placeholder={isRecording ? 'Listening…' : 'Type your question here…'}
            disabled={isLoading}
            aria-label="Message to AI Teacher"
            className={cn(
              'w-full bg-[#141420] border rounded-xl px-3 py-2 text-xs text-[#ddd]',
              'placeholder:text-[#333] outline-none transition-all duration-150',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isRecording
                ? 'border-blue-500/40 bg-[#0d1220]'
                : 'border-[#2a2a3a] focus:border-violet-600/50 focus:bg-[#141428]',
            )}
          />
        </div>

        {/* Mic button */}
        {micSupported && (
          <button
            id="teacher-mic-btn"
            onClick={onMicToggle}
            disabled={isLoading}
            aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
            title={isRecording ? 'Stop recording' : 'Start voice input'}
            className={cn(
              'w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-150 cursor-pointer flex-shrink-0',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              isRecording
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
          disabled={isLoading || !value.trim()}
          aria-label="Send message"
          title="Send message (Enter)"
          className={cn(
            'w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer flex-shrink-0',
            'disabled:opacity-30 disabled:cursor-not-allowed',
            value.trim() && !isLoading
              ? 'bg-violet-600 border-violet-500 text-white hover:bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.3)]'
              : 'bg-[#141420] border-[#2a2a3a] text-[#444]',
          )}
        >
          <Send size={13} />
        </button>
      </div>
    </div>
  );
}
