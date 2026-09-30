import { cn } from '@/lib/utils';
import type { ProblemListItem } from '@/features/problems/types/problem-list.types';
import { ChevronRight, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProblemTableProps {
  problems: ProblemListItem[];
}

const difficultyStyle: Record<string, string> = {
  Easy:   'text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/20',
  Medium: 'text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/20',
  Hard:   'text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20',
};

export function ProblemTable({ problems }: ProblemTableProps) {
  const navigate = useNavigate();

  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center mb-4">
          <Lock size={24} className="text-[#444]" />
        </div>
        <p className="text-[#555] text-sm">No problems match your filters</p>
        <p className="text-[#3a3a3a] text-xs mt-1">Try adjusting the search or filters</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Table header */}
      <div className="grid grid-cols-[56px_1fr_120px_160px_100px_40px] gap-2 px-4 py-2.5 border-b border-[#1f1f1f] text-[11px] font-semibold uppercase tracking-wider text-[#444]">
        <span>#</span>
        <span>Problem</span>
        <span>Difficulty</span>
        <span>Topics</span>
        <span className="text-right">Acceptance</span>
        <span />
      </div>

      {/* Table rows */}
      <div className="divide-y divide-[#1a1a1a]">
        {problems.map((problem, index) => (
          <ProblemRow
            key={problem.problemId}
            problem={problem}
            index={index}
            onClick={() => navigate(`/codespace/${problem.problemId}`)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Problem Row ──────────────────────────────────────────────────────────────
interface ProblemRowProps {
  problem: ProblemListItem;
  index: number;
  onClick: () => void;
}

function ProblemRow({ problem, onClick }: ProblemRowProps) {
  return (
    <button
      onClick={onClick}
      className="grid grid-cols-[56px_1fr_120px_160px_100px_40px] gap-2 items-center w-full px-4 py-3.5 text-left hover:bg-white/[0.02] group transition-colors duration-100 cursor-pointer"
    >
      {/* ID */}
      <span className="text-sm text-[#3a3a3a] font-mono group-hover:text-[#555] transition-colors">
        {problem.problemId}
      </span>

      {/* Title */}
      <span className="text-sm font-medium text-[#ccc] group-hover:text-amber-400 transition-colors truncate pr-2">
        {problem.title}
      </span>

      {/* Difficulty badge */}
      <span>
        <span className={cn('inline-flex text-xs font-semibold px-2 py-0.5 rounded-full', difficultyStyle[problem.difficulty])}>
          {problem.difficulty}
        </span>
      </span>

      {/* Topic pill */}
      <span className="flex flex-wrap gap-1 min-w-0">
        <span className="inline-flex text-xs font-medium px-2 py-0.5 rounded-full bg-[#1f1f1f] border border-[#2a2a2a] text-[#777] truncate max-w-[140px]">
          {problem.topic}
        </span>
      </span>

      {/* Acceptance rate */}
      <span className="text-sm text-[#555] text-right group-hover:text-[#777] transition-colors">
        {(problem.acceptance * 100).toFixed(1)}%
      </span>

      {/* Arrow */}
      <span className="flex items-center justify-center">
        <ChevronRight
          size={14}
          className="text-[#333] group-hover:text-amber-500/60 transition-colors"
        />
      </span>
    </button>
  );
}
