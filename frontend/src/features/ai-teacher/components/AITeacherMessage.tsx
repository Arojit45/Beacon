import { cn } from '@/lib/utils';
import type { TeacherMessage } from '../types/aiTeacher.types';

interface AITeacherMessageProps {
  message: TeacherMessage;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function AITeacherMessage({ message }: AITeacherMessageProps) {
  const isTeacher = message.role === 'teacher';

  if (message.isLoading) {
    return (
      <div className="flex items-start gap-2 animate-[fadeIn_0.2s_ease-out]">
        {/* Teacher avatar dot */}
        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-violet-500/30 mt-0.5">
          <img src="/ai-teacher-avatar.jpg" alt="" className="w-full h-full object-cover object-top" />
        </div>
        <div className="flex flex-col gap-1 max-w-[85%]">
          <div className="px-3 py-2.5 rounded-2xl rounded-tl-sm bg-[#1a1525] border border-violet-800/30 text-sm">
            {/* Typing dots */}
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '300ms' }} />
            </span>
          </div>
          <span className="text-[10px] text-[#444] pl-1">AI Teacher is thinking…</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-end gap-2 animate-[fadeIn_0.2s_ease-out]',
        !isTeacher && 'flex-row-reverse',
      )}
    >
      {/* Avatar dot */}
      {isTeacher ? (
        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-violet-500/30 mb-4">
          <img src="/ai-teacher-avatar.jpg" alt="AI Teacher" className="w-full h-full object-cover object-top" />
        </div>
      ) : (
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-[10px] flex-shrink-0 mb-4">
          U
        </div>
      )}

      <div className={cn('flex flex-col gap-0.5 max-w-[85%]', !isTeacher && 'items-end')}>
        <div
          className={cn(
            'px-3 py-2 text-sm leading-relaxed rounded-2xl',
            isTeacher
              ? 'rounded-tl-sm bg-[#1a1525] border border-violet-800/30 text-[#ddd]'
              : 'rounded-tr-sm bg-[#1f1f1f] border border-[#2a2a2a] text-[#ccc]',
          )}
        >
          {message.content}
        </div>
        <span className="text-[10px] text-[#3a3a3a] px-1">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  );
}
