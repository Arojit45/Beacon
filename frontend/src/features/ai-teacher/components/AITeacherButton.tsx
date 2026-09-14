import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AITeacherButtonProps {
  onClick: () => void;
  isOpen?: boolean;
  className?: string;
}

export function AITeacherButton({ onClick, isOpen, className }: AITeacherButtonProps) {
  return (
    <button
      id="ask-teacher-btn"
      onClick={onClick}
      aria-label="Ask AI Teacher"
      title="Ask AI Teacher"
      className={cn(
        'relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium',
        'transition-all duration-200 cursor-pointer select-none',
        'border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50',
        isOpen
          ? 'bg-violet-600/20 border-violet-500/50 text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.25)]'
          : 'bg-[#1a1525] border-violet-700/40 text-violet-300 hover:bg-violet-600/20 hover:border-violet-500/60 hover:shadow-[0_0_10px_rgba(139,92,246,0.2)]',
        className,
      )}
    >
      {/* Animated glow ring when open */}
      {isOpen && (
        <span className="absolute inset-0 rounded-lg ring-1 ring-violet-500/30 animate-[pulse_2s_ease-in-out_infinite]" />
      )}
      <Sparkles size={12} className={cn('flex-shrink-0', isOpen && 'text-violet-400')} />
      <span>Ask Teacher</span>
    </button>
  );
}
