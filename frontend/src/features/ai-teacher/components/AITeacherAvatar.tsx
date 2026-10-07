import { cn } from '@/lib/utils';
import type { TeacherAvatarState, VoiceArtist } from '../types/aiTeacher.types';

interface AITeacherAvatarProps {
  state: TeacherAvatarState;
  gender?: VoiceArtist;   // 'MALE' = Jit (default) | 'FEMALE' = Myra
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: { wrapper: 'w-16 h-16', img: 'w-14 h-14', ring: 'w-16 h-16' },
  md: { wrapper: 'w-24 h-24', img: 'w-20 h-20', ring: 'w-24 h-24' },
  lg: { wrapper: 'w-52 h-52', img: 'w-44 h-44', ring: 'w-52 h-52' },
};

/** Avatar image src by gender */
function getAvatarSrc(gender: VoiceArtist = 'MALE'): string {
  return gender === 'FEMALE' ? '/ai-teacher-avatar-female.jpg' : '/ai-teacher-avatar.png';
}

/** Display name by gender */
export function getAvatarName(gender: VoiceArtist = 'MALE'): string {
  return gender === 'FEMALE' ? 'Myra' : 'Jit';
}

export function AITeacherAvatar({ state, gender = 'MALE', size = 'md' }: AITeacherAvatarProps) {
  const sz = sizeMap[size];
  const avatarSrc = getAvatarSrc(gender);

  return (
    <div className={cn('relative flex items-center justify-center flex-shrink-0', sz.wrapper)}>
      {/* Outer glow ring — always present, intensity varies by state */}
      <div
        className={cn(
          'absolute inset-0 rounded-full transition-all duration-500',
          state === 'idle' && 'bg-violet-500/5',
          state === 'thinking' && 'bg-violet-500/10',
          state === 'listening' && 'bg-blue-500/10',
          state === 'speaking' && 'bg-violet-600/15',
          state === 'happy' && 'bg-amber-500/15',
        )}
        style={{ filter: 'blur(8px)' }}
      />

      {/* Animated ring for LISTENING */}
      {state === 'listening' && (
        <>
          <div className="absolute inset-0 rounded-full border-2 border-blue-400/40 animate-[ping_1.2s_ease-in-out_infinite]" />
          <div className="absolute inset-[-6px] rounded-full border border-blue-400/20 animate-[ping_1.8s_ease-in-out_infinite]" />
        </>
      )}

      {/* Animated ring for SPEAKING */}
      {state === 'speaking' && (
        <div className="absolute inset-[-4px] rounded-full border border-violet-400/50 animate-[pulse_1s_ease-in-out_infinite]" />
      )}

      {/* Thinking orbit ring */}
      {state === 'thinking' && (
        <div className="absolute inset-[-2px] rounded-full border border-dashed border-violet-400/30 animate-[spin_3s_linear_infinite]" />
      )}

      {/* Happy ring */}
      {state === 'happy' && (
        <div className="absolute inset-[-4px] rounded-full border-2 border-amber-400/40 animate-[pulse_0.8s_ease-in-out_infinite]" />
      )}

      {/* Avatar image */}
      <div
        className={cn(
          'relative rounded-full overflow-hidden border-2 transition-all duration-500',
          state === 'idle' && 'border-violet-700/30 animate-[teacher-breathe_4s_ease-in-out_infinite]',
          state === 'thinking' && 'border-violet-500/50',
          state === 'listening' && 'border-blue-400/60',
          state === 'speaking' && 'border-violet-400/60 animate-[teacher-speaking_0.5s_ease-in-out_infinite]',
          state === 'happy' && 'border-amber-400/60 animate-[teacher-happy_0.4s_ease-in-out_3]',
          sz.img,
        )}
      >
        <img
          src={avatarSrc}
          alt={getAvatarName(gender)}
          className="w-full h-full object-cover object-top"
          draggable={false}
        />

        {/* State overlay tint */}
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-300',
            state === 'thinking' && 'bg-violet-900/20',
            state === 'listening' && 'bg-blue-900/10',
            state === 'speaking' && 'bg-violet-900/10',
            state === 'idle' && 'opacity-0',
          )}
        />
      </div>

      {/* State indicator badge */}
      {state === 'thinking' && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#1a1a2e] border border-violet-500/30 text-[10px] text-violet-400 whitespace-nowrap">
          <span className="inline-flex gap-0.5">
            <span className="w-1 h-1 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '0ms' }} />
            <span className="w-1 h-1 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '150ms' }} />
            <span className="w-1 h-1 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '300ms' }} />
          </span>
        </div>
      )}

      {state === 'listening' && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0d1a2e] border border-blue-500/40 text-[10px] text-blue-400 whitespace-nowrap">
          Listening…
        </div>
      )}

      {state === 'speaking' && size !== 'sm' && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1a1a2e] border border-violet-500/40 text-[10px] text-violet-300 whitespace-nowrap">
          <span className="flex items-end gap-[2px] h-3">
            {[1, 2, 3, 2, 1].map((h, i) => (
              <span
                key={i}
                className="w-[3px] bg-violet-400 rounded-full animate-[wave-bar_0.8s_ease-in-out_infinite]"
                style={{ height: `${h * 4}px`, animationDelay: `${i * 100}ms` }}
              />
            ))}
          </span>
          Speaking
        </div>
      )}

      {state === 'happy' && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#1a160a] border border-amber-500/40 text-[10px] text-amber-400 whitespace-nowrap">
          Great job! 🎉
        </div>
      )}
    </div>
  );
}
