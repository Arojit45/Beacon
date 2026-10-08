import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ProblemListItem } from '@/features/problems/types/problem-list.types';
import { Bookmark, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toggleBookmark } from '@/features/problems/api/bookmarkApi';

interface ProblemGridProps {
  problems: ProblemListItem[];
  bookmarkMap?: Record<string, boolean>;
  onBookmarkToggled?: (problemId: number, isNowBookmarked: boolean) => void;
}

const difficultyStyle: Record<string, string> = {
  Easy:   'text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/20',
  Medium: 'text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/20',
  Hard:   'text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20',
};

export function ProblemGrid({ problems, bookmarkMap = {}, onBookmarkToggled }: ProblemGridProps) {
  const navigate = useNavigate();

  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-[#555] text-sm">No problems match your filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
      {problems.map((problem) => (
        <ProblemCard
          key={problem.problemId}
          problem={problem}
          isBookmarked={bookmarkMap[String(problem.problemId)] ?? false}
          onBookmarkToggled={onBookmarkToggled}
          onClick={() => navigate(`/codespace/${problem.problemId}`)}
        />
      ))}
    </div>
  );
}

interface ProblemCardProps {
  problem: ProblemListItem;
  isBookmarked: boolean;
  onBookmarkToggled?: (problemId: number, isNowBookmarked: boolean) => void;
  onClick: () => void;
}

function ProblemCard({ problem, isBookmarked, onBookmarkToggled, onClick }: ProblemCardProps) {
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [toggling, setToggling] = useState(false);

  const effectiveBookmarked = toggling ? bookmarked : isBookmarked;

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggling) return;
    setToggling(true);
    const next = !effectiveBookmarked;
    setBookmarked(next);
    try {
      const result = await toggleBookmark(problem.problemId, effectiveBookmarked);
      setBookmarked(result);
      onBookmarkToggled?.(problem.problemId, result);
    } catch {
      setBookmarked(effectiveBookmarked);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div 
      onClick={onClick}
      className="flex flex-col p-4 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:border-amber-500/30 hover:shadow-[0_0_15px_rgba(251,191,36,0.1)] transition-all cursor-pointer group h-full"
    >
      <div className="flex items-start justify-between mb-3">
        <span className={cn('inline-flex text-xs font-semibold px-2 py-0.5 rounded-full', difficultyStyle[problem.difficulty])}>
          {problem.difficulty}
        </span>
        <button
          onClick={handleBookmark}
          disabled={toggling}
          title={effectiveBookmarked ? 'Remove bookmark' : 'Bookmark this problem'}
          className={cn(
            'flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 cursor-pointer flex-shrink-0',
            effectiveBookmarked
              ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20'
              : 'text-[#555] hover:text-amber-400 hover:bg-amber-400/10',
            toggling && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Bookmark size={14} fill={effectiveBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <h3 className="text-[#eee] font-semibold text-[15px] leading-snug mb-2 group-hover:text-amber-400 transition-colors line-clamp-2" title={problem.title}>
        {problem.title}
      </h3>

      <div className="flex flex-wrap items-center gap-2 mb-4 mt-auto pt-2">
        <span className="inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#2a2a2a] text-[#888]">
          #{problem.problemId}
        </span>
        <span className="inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded border border-[#2a2a2a] text-[#777] truncate max-w-[120px]">
          {problem.topic}
        </span>
      </div>

      <div className="flex items-center justify-between border-t border-[#1f1f1f] pt-3 mt-auto">
        <div className="flex items-center gap-1.5 text-xs text-[#666]">
          <Target size={14} className="text-[#555]" />
          <span>{(problem.acceptance * 100).toFixed(1)}% Acc</span>
        </div>
      </div>
    </div>
  );
}
