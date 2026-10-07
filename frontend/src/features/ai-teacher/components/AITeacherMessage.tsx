import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import type { TeacherMessage, VoiceArtist } from '../types/aiTeacher.types';

interface AITeacherMessageProps {
  message: TeacherMessage;
  avatarGender?: VoiceArtist;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const avatarSrc = (gender?: VoiceArtist) =>
  gender === 'FEMALE' ? '/ai-teacher-avatar-female.jpg' : '/ai-teacher-avatar.jpg';

export function AITeacherMessage({ message, avatarGender }: AITeacherMessageProps) {
  const isTeacher = message.role === 'teacher';

  if (message.isLoading) {
    return (
      <div className="flex items-start gap-2 animate-[fadeIn_0.2s_ease-out]">
        {/* Teacher avatar dot */}
        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-violet-500/30 mt-0.5">
          <img src={avatarSrc(avatarGender)} alt="" className="w-full h-full object-cover object-top" />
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
          <img src={avatarSrc(avatarGender)} alt="AI Teacher" className="w-full h-full object-cover object-top" />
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
          {isTeacher ? (
            // Teacher messages — render markdown (bold, lists, code, etc.)
            <div className="prose prose-invert prose-sm max-w-none
              prose-p:my-1 prose-p:leading-relaxed
              prose-ul:my-1 prose-ul:pl-4 prose-li:my-0.5
              prose-ol:my-1 prose-ol:pl-4
              prose-code:bg-[#0e0e1e] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-violet-300 prose-code:text-xs prose-code:font-mono
              prose-pre:bg-[#0e0e1e] prose-pre:border prose-pre:border-[#2a2a3a] prose-pre:rounded-lg prose-pre:my-2
              prose-strong:text-[#e8e8e8] prose-strong:font-semibold
              prose-headings:text-[#ddd]
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            message.content
          )}
        </div>

        {/* Footer: timestamp + audio badge */}
        <div className={cn('flex items-center gap-1.5 px-1', !isTeacher && 'flex-row-reverse')}>
          <span className="text-[10px] text-[#3a3a3a]">{formatTime(message.timestamp)}</span>
          {isTeacher && message.isAudio && (
            <span className="flex items-center gap-0.5 text-[9px] text-violet-500/60">
              <span>🔊</span>
              <span>Audio</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
