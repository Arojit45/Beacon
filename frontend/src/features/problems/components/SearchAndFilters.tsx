import { Search, RotateCcw, ChevronDown, List, Grid } from 'lucide-react';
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
  const [statusOpen, setStatusOpen] = useState(false);
  const diffRef = useRef<HTMLDivElement>(null);
  const topicRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (diffRef.current && !diffRef.current.contains(e.target as Node)) setDiffOpen(false);
      if (topicRef.current && !topicRef.current.contains(e.target as Node)) setTopicOpen(false);
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) setStatusOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-2">
      
      <div className="flex flex-wrap items-center gap-3 flex-1">
        {/* Search input */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:border-[#333] transition-all min-w-[200px] flex-1 max-w-[260px]">
          <Search size={15} className="text-[#666] flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search problems..."
            className="flex-1 bg-transparent text-sm text-[#eee] placeholder:text-[#555] outline-none"
          />
        </div>

        {/* Difficulty dropdown */}
        <div ref={diffRef} className="relative">
          <button
            onClick={() => { setDiffOpen(o => !o); setTopicOpen(false); setStatusOpen(false); }}
            className={cn(
              'flex items-center gap-6 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer',
              diffOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#1f1f1f] bg-[#141414] hover:border-[#333]',
            )}
          >
            <span className={cn(difficultyColor[difficulty], 'text-[13px]')}>{difficulty === 'All' ? 'Difficulty' : difficulty}</span>
            <ChevronDown size={14} className={cn('text-[#555] transition-transform', diffOpen && 'rotate-180')} />
          </button>
          {diffOpen && (
            <div className="absolute top-full mt-1.5 left-0 w-40 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-hidden fade-in">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  onClick={() => { onDifficultyChange(d); setDiffOpen(false); }}
                  className={cn(
                    'flex items-center w-full px-4 py-2.5 text-sm transition-colors hover:bg-white/5',
                    difficulty === d ? 'text-amber-500 bg-amber-500/5' : difficultyColor[d],
                  )}
                >
                  {d === 'All' ? 'Difficulty' : d}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Topic dropdown */}
        <div ref={topicRef} className="relative">
          <button
            onClick={() => { setTopicOpen(o => !o); setDiffOpen(false); setStatusOpen(false); }}
            className={cn(
              'flex items-center gap-6 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer',
              topicOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#1f1f1f] bg-[#141414] hover:border-[#333]',
            )}
          >
            <span className="text-[#aaa] text-[13px]">{topic === 'All' ? 'Topics' : topic}</span>
            <ChevronDown size={14} className={cn('text-[#555] transition-transform', topicOpen && 'rotate-180')} />
          </button>
          {topicOpen && (
            <div className="absolute top-full mt-1.5 left-0 w-52 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto max-h-64 fade-in">
              {['All', ...ALL_TOPICS].map(t => (
                <button
                  key={t}
                  onClick={() => { onTopicChange(t); setTopicOpen(false); }}
                  className={cn(
                    'flex items-center w-full px-4 py-2.5 text-sm transition-colors hover:bg-white/5',
                    topic === t ? 'text-amber-500 bg-amber-500/5' : 'text-[#888]',
                  )}
                >
                  {t === 'All' ? 'Topics' : t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status dropdown (Mock) */}
        <div ref={statusRef} className="relative hidden md:block">
          <button
            onClick={() => { setStatusOpen(o => !o); setDiffOpen(false); setTopicOpen(false); }}
            className={cn(
              'flex items-center gap-6 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer',
              statusOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#1f1f1f] bg-[#141414] hover:border-[#333]',
            )}
          >
            <span className="text-[#aaa] text-[13px]">Status</span>
            <ChevronDown size={14} className={cn('text-[#555] transition-transform', statusOpen && 'rotate-180')} />
          </button>
          {statusOpen && (
            <div className="absolute top-full mt-1.5 left-0 w-40 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto fade-in">
              {['Status', 'Solved', 'Attempted', 'Todo'].map(t => (
                <button
                  key={t}
                  onClick={() => setStatusOpen(false)}
                  className="flex items-center w-full px-4 py-2.5 text-sm transition-colors hover:bg-white/5 text-[#888]"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Reset */}
        {(search || difficulty !== 'All' || topic !== 'All') && (
          <button
            onClick={onReset}
            title="Reset filters"
            className="flex items-center justify-center w-9 h-9 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:border-amber-500/30 text-[#666] hover:text-amber-400 transition-all cursor-pointer ml-1"
          >
            <RotateCcw size={14} />
          </button>
        )}
      </div>

      {/* Right side: Sort and View Toggles */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-[#666]">Sort by</span>
          <button className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
             <span className="text-[#ddd] text-[13px] font-medium">Acceptance Rate</span>
             <ChevronDown size={13} className="text-[#666]" />
          </button>
        </div>

        <div className="flex items-center bg-[#141414] border border-[#1f1f1f] rounded-lg p-0.5">
          <button className="p-1.5 rounded-md hover:bg-[#2a2a2a] text-[#888] hover:text-[#eee] transition-colors cursor-pointer">
            <List size={16} />
          </button>
          <button className="p-1.5 rounded-md bg-[#2a2a2a] text-[#eee] shadow-sm transition-colors cursor-pointer">
            <Grid size={16} />
          </button>
        </div>
      </div>

    </div>
  );
}
