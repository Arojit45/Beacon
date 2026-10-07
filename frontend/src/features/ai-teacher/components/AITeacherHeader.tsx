import { X, Maximize2 } from 'lucide-react';
import type { VoiceArtist } from '../types/aiTeacher.types';
import { getAvatarName } from './AITeacherAvatar';
import { cn } from '@/lib/utils';

interface AITeacherHeaderProps {
  onClose: () => void;
  onExpand: () => void;
  avatarGender?: VoiceArtist;
  onGenderToggle?: () => void;
}

export function AITeacherHeader({ onClose, onExpand, avatarGender = 'MALE', onGenderToggle }: AITeacherHeaderProps) {
  const avatarSrc = avatarGender === 'FEMALE' ? '/ai-teacher-avatar-female.jpg' : '/ai-teacher-avatar.jpg';
  const avatarName = getAvatarName(avatarGender);

  return (
    <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#1e1e2a] flex-shrink-0 bg-[#0e0e18]">
      {/* Left: Avatar + title + status */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full overflow-hidden border border-violet-500/40 flex-shrink-0">
          <img src={avatarSrc} alt={avatarName} className="w-full h-full object-cover object-top" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-xs font-semibold text-[#e8e8e8]">{avatarName}</span>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-[pulse_3s_ease-in-out_infinite]" />
            <span className="text-[10px] text-[#555]">AI Teacher · Online</span>
          </div>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-0.5">
        {/* Gender toggle pill */}
        {onGenderToggle && (
          <button
            id="teacher-gender-toggle-btn"
            onClick={onGenderToggle}
            title={`Switch to ${avatarGender === 'MALE' ? 'Myra (Female)' : 'Jit (Male)'}`}
            aria-label={`Switch avatar to ${avatarGender === 'MALE' ? 'Myra' : 'Jit'}`}
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium border transition-all duration-150 cursor-pointer mr-1',
              avatarGender === 'FEMALE'
                ? 'bg-pink-900/20 border-pink-500/30 text-pink-400 hover:border-pink-500/50'
                : 'bg-violet-900/20 border-violet-500/30 text-violet-400 hover:border-violet-500/50',
            )}
          >
            {avatarGender === 'MALE' ? '♂ Jit' : '♀ Myra'}
          </button>
        )}

        {/* Expand to full view */}
        <button
          id="teacher-expand-btn"
          onClick={onExpand}
          aria-label="Expand teacher view"
          title="Open full teacher experience"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-[#444]
            hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
        >
          <Maximize2 size={13} />
        </button>

        {/* Close */}
        <button
          id="teacher-close-btn"
          onClick={onClose}
          aria-label="Close AI Teacher"
          title="Close"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-[#444]
            hover:text-red-400 hover:bg-red-900/10 transition-all duration-150 cursor-pointer"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
