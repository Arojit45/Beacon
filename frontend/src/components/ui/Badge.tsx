import { cn } from '@/lib/utils';
import type { Difficulty } from '@/features/workspace/types/workspace.types';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  className?: string;
}

const difficultyConfig: Record<
  Difficulty,
  { label: string; className: string }
> = {
  Easy: {
    label: 'Easy',
    className: 'text-easy bg-easy border border-green-500/20',
  },
  Medium: {
    label: 'Medium',
    className: 'text-medium bg-medium border border-amber-500/20',
  },
  Hard: {
    label: 'Hard',
    className: 'text-hard bg-hard border border-red-500/20',
  },
};

export function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  const config = difficultyConfig[difficulty];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium',
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}

// ─── Generic Badge ────────────────────────────────────────────────────────────
interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'success' | 'error' | 'warning';
}

const badgeVariants: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-white/5 text-[#888] border border-white/10',
  success: 'bg-green-500/10 text-green-400 border border-green-500/20',
  error: 'bg-red-500/10 text-red-400 border border-red-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
};

export function Badge({ children, className, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        badgeVariants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
