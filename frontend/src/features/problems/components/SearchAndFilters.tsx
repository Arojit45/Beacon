import { Search, RotateCcw, ChevronDown, List, Grid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';
import type { DifficultyFilter, SortByOption } from '@/features/problems/types/problem-list.types';

// Static topic list for the dropdown filter
const ALL_TOPICS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Binary Search',
  'Two Pointers', 'Linked List', 'Stack', 'Heap', 'Backtracking', 'Math',
  'Graph', 'Tree', 'Greedy', 'Sorting', 'Sliding Window', 'Bit Manipulation',
];

const SORT_OPTIONS: { label: string; value: SortByOption }[] = [
  { label: 'Created Date', value: 'createdAt' },
  { label: 'Problem ID', value: 'id' },
];

interface SearchAndFiltersProps {
  search: string;
  difficulty: DifficultyFilter;
  topic: string;
  sortBy: SortByOption;
  onSearchChange: (v: string) => void;
  onSearch: () => void;          // called when user submits search
  onDifficultyChange: (v: DifficultyFilter) => void;
  onTopicChange: (v: string) => void;
  onSortByChange: (v: SortByOption) => void;
  onReset: () => void;
  viewMode: 'list' | 'grid';
  onViewModeChange: (v: 'list' | 'grid') => void;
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
  sortBy,
  onSearchChange,
  onSearch,
  onDifficultyChange,
  onTopicChange,
  onSortByChange,
  onReset,
  viewMode,
  onViewModeChange,
}: SearchAndFiltersProps) {
  const [diffOpen, setDiffOpen] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const diffRef = useRef<HTMLDivElement>(null);
  const topicRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (diffRef.current && !diffRef.current.contains(e.target as Node)) setDiffOpen(false);
      if (topicRef.current && !topicRef.current.contains(e.target as Node)) setTopicOpen(false);
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const activeSortLabel = SORT_OPTIONS.find(s => s.value === sortBy)?.label ?? 'Created Date';

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-2">

      <div className="flex flex-wrap items-center gap-3 flex-1">
        {/* Search input + button */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:border-[#333] transition-all min-w-[200px] flex-1 max-w-[280px] focus-within:border-amber-500/40">
          <button
            onClick={onSearch}
            title="Search"
            className="text-[#666] hover:text-amber-400 flex-shrink-0 transition-colors cursor-pointer"
          >
            <Search size={15} />
          </button>
          <input
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
            placeholder="Search here.."
            className="flex-1 bg-transparent text-sm text-[#eee] placeholder:text-[#555] outline-none"
          />
        </div>

        {/* Difficulty dropdown */}
        <div ref={diffRef} className="relative">
          <button
            onClick={() => { setDiffOpen(o => !o); setTopicOpen(false); setSortOpen(false); }}
            className={cn(
              'flex items-center gap-6 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer',
              diffOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#1f1f1f] bg-[#141414] hover:border-[#333]',
            )}
          >
            <span className={cn(difficultyColor[difficulty], 'text-[13px]')}>{difficulty === 'All' ? 'Difficulty' : difficulty}</span>
            <ChevronDown size={14} className={cn('text-[#555] transition-transform', diffOpen && 'rotate-180')} />
          </button>
          {diffOpen && (
            <div className="absolute top-full mt-1.5 left-0 w-40 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-hidden">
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
            onClick={() => { setTopicOpen(o => !o); setDiffOpen(false); setSortOpen(false); }}
            className={cn(
              'flex items-center gap-6 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer',
              topicOpen ? 'border-amber-500/40 bg-[#1a1a1a]' : 'border-[#1f1f1f] bg-[#141414] hover:border-[#333]',
            )}
          >
            <span className="text-[#aaa] text-[13px]">{topic === 'All' ? 'Topics' : topic}</span>
            <ChevronDown size={14} className={cn('text-[#555] transition-transform', topicOpen && 'rotate-180')} />
          </button>
          {topicOpen && (
            <div className="absolute top-full mt-1.5 left-0 w-52 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto max-h-64">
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

        {/* Reset button – only shown when filters are active */}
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

      {/* Right side: Sort dropdown + View Toggles */}
      <div className="flex items-center gap-4">
        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-[#666]">Sort by</span>
          <div ref={sortRef} className="relative">
            <button
              onClick={() => { setSortOpen(o => !o); setDiffOpen(false); setTopicOpen(false); }}
              className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <span className="text-[#ddd] text-[13px] font-medium">{activeSortLabel}</span>
              <ChevronDown size={13} className={cn('text-[#666] transition-transform', sortOpen && 'rotate-180')} />
            </button>
            {sortOpen && (
              <div className="absolute top-full right-0 mt-1.5 w-44 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-hidden">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { onSortByChange(opt.value); setSortOpen(false); }}
                    className={cn(
                      'flex items-center w-full px-4 py-2.5 text-sm transition-colors hover:bg-white/5',
                      sortBy === opt.value ? 'text-amber-500 bg-amber-500/5' : 'text-[#888]',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>



        <div className="flex items-center bg-[#141414] border border-[#1f1f1f] rounded-lg p-0.5">
          <button
            onClick={() => onViewModeChange('list')}
            className={cn(
              'p-1.5 rounded-md transition-colors cursor-pointer',
              viewMode === 'list'
                ? 'bg-[#2a2a2a] text-[#eee] shadow-sm'
                : 'hover:bg-[#2a2a2a] text-[#888] hover:text-[#eee]'
            )}
          >
            <List size={16} />
          </button>
          <button
            onClick={() => onViewModeChange('grid')}
            className={cn(
              'p-1.5 rounded-md transition-colors cursor-pointer',
              viewMode === 'grid'
                ? 'bg-[#2a2a2a] text-[#eee] shadow-sm'
                : 'hover:bg-[#2a2a2a] text-[#888] hover:text-[#eee]'
            )}
          >
            <Grid size={16} />
          </button>
        </div>
      </div>

    </div>
  );
}
