import { Search, RotateCcw, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';
import type { DifficultyFilter } from '@/features/problems/types/problem-list.types';
import { ALL_TOPICS } from '@/features/problems/data/mockProblems';

interface SearchAndFiltersProps {
  search: string;
  difficulty: DifficultyFilter;
  topic: string;
  onSearchChange: (v: string) => void;
  onDifficultyChange: (v: DifficultyFilter) => void;
  onTopicChange: (v: string) => void;
  onReset: () => void;
}

const DIFFICULTIES: DifficultyFilter[] = ['All', 'Easy', 'Medium', 'Hard'];

const difficultyColor: Record<string, string> = {
  All: 'text-[#888]',
  Easy: 'text-[#22c55e]',
  Medium: 'text-[#f59e0b]',
  Hard: 'text-[#ef4444]',
};

export function SearchAndFilters({
  search,
  difficulty,
  topic,
  onSearchChange,
  onDifficultyChange,
  onTopicChange,
  onReset,
}: SearchAndFiltersProps) {
  const [diffOpen, setDiffOpen] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const diffRef = useRef<HTMLDivElement>(null);
  const topicRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (diffRef.current && !diffRef.current.contains(e.target as Node)) setDiffOpen(false);
      if (topicRef.current && !topicRef.current.contains(e.target as Node)) setTopicOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const hasActiveFilter = search || difficulty !== 'All' || topic !== 'All';

  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      {/* Search input */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2a2a2a] bg-[#141414] hover:border-[#3a3a3a] focus-within:border-amber-500/40 transition-all min-w-[220px] flex-1 max-w-[360px]">
        <Search size={14} className="text-[#555] flex-shrink-0" />
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search problems by title or keyword..."
          className="flex-1 bg-transparent text-sm text-[#ccc] placeholder:text-[#444] outline-none"
        />
      </div>

      {/* Difficulty dropdown */}
      <div ref={diffRef} className="relative">
        <button
          onClick={() => { setDiffOpen(o => !o); setTopicOpen(false); }}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-150 cursor-pointer',
            diffOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#2a2a2a] bg-[#141414] hover:border-[#3a3a3a]',
          )}
        >
          <span className={difficultyColor[difficulty]}>{difficulty === 'All' ? 'All Difficulty' : difficulty}</span>
          <ChevronDown size={14} className={cn('text-[#555] transition-transform', diffOpen && 'rotate-180')} />
        </button>
        {diffOpen && (
          <div className="absolute top-full mt-1.5 left-0 w-40 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-hidden fade-in">
            {DIFFICULTIES.map(d => (
              <button
                key={d}
                onClick={() => { onDifficultyChange(d); setDiffOpen(false); }}
                className={cn(
                  'flex items-center w-full px-3.5 py-2 text-sm transition-colors hover:bg-white/5',
                  difficulty === d ? 'text-amber-500 bg-amber-500/5' : difficultyColor[d],
                )}
              >
                {d === 'All' ? 'All Difficulty' : d}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Topic dropdown */}
      <div ref={topicRef} className="relative">
        <button
          onClick={() => { setTopicOpen(o => !o); setDiffOpen(false); }}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-150 cursor-pointer',
            topicOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#2a2a2a] bg-[#141414] hover:border-[#3a3a3a]',
          )}
        >
          <span className="text-[#888]">{topic === 'All' ? 'All Topics' : topic}</span>
          <ChevronDown size={14} className={cn('text-[#555] transition-transform', topicOpen && 'rotate-180')} />
        </button>
        {topicOpen && (
          <div className="absolute top-full mt-1.5 left-0 w-52 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto max-h-64 fade-in">
            {['All', ...ALL_TOPICS].map(t => (
              <button
                key={t}
                onClick={() => { onTopicChange(t); setTopicOpen(false); }}
                className={cn(
                  'flex items-center w-full px-3.5 py-2 text-sm transition-colors hover:bg-white/5',
                  topic === t ? 'text-amber-500 bg-amber-500/5' : 'text-[#888]',
                )}
              >
                {t === 'All' ? 'All Topics' : t}
              </button>
            ))}
          </div>
        )}
      </div>


      {/* Reset */}
      {hasActiveFilter && (
        <button
          onClick={onReset}
          title="Reset filters"
          className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#2a2a2a] bg-[#141414] hover:border-amber-500/30 text-[#555] hover:text-amber-400 transition-all cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>
      )}
    </div>
  );
}
