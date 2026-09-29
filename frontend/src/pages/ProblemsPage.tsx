import { useState, useMemo } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchAndFilters } from '@/features/problems/components/SearchAndFilters';
import { TopicTabs } from '@/features/problems/components/TopicTabs';
import { ProblemTable } from '@/features/problems/components/ProblemTable';
import { Pagination } from '@/features/problems/components/Pagination';
import { DailyStreakCalendar } from '@/features/problems/components/DailyStreakCalendar';
import { ProblemStats } from '@/features/problems/components/ProblemStats';
import { MOCK_PROBLEMS } from '@/features/problems/data/mockProblems';
import type { DifficultyFilter } from '@/features/problems/types/problem-list.types';
import { ArrowRight, Trophy, Sparkles } from 'lucide-react';

const PAGE_SIZE = 100;

export function ProblemsPage() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [topic, setTopic] = useState('All');
  const [page, setPage] = useState(1);

  const handleTopicChange = (t: string) => {
    setTopic(t);
    setPage(1);
  };
  const handleSearch = (v: string) => { setSearch(v); setPage(1); };
  const handleDifficulty = (d: DifficultyFilter) => { setDifficulty(d); setPage(1); };
  const handleReset = () => { setSearch(''); setDifficulty('All'); setTopic('All'); setPage(1); };

  // Filter
  const filtered = useMemo(() => {
    return MOCK_PROBLEMS.filter(p => {
      const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
      const matchDiff = difficulty === 'All' || p.difficulty === difficulty;
      const matchTopic = topic === 'All' || p.topic === topic;
      return matchSearch && matchDiff && matchTopic;
    });
  }, [search, difficulty, topic]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      {/* ── Collapsible Sidebar ──────────────── */}
      <Sidebar />

      {/* ── Main area ───────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Global navbar - enable search to match design */}
        <AppHeader showSearch={true} />

        {/* Body: problem list + right panel */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* ── Problem list column ─────────── */}
          <main className="flex-1 min-w-0 overflow-y-auto px-8 py-6">
            
            {/* Hero Banner */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#121212] border border-[#1f1f1f] shadow-2xl">
              {/* Fallback pattern / gradient if image not available */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#111] to-[#1a1a1a] z-0"></div>
              {/* Decorative elements simulating the desk light */}
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-500/10 to-transparent z-0"></div>
              
              <div className="relative z-10 px-10 py-14 flex flex-col justify-center">
                <span className="text-xs font-bold tracking-[0.2em] text-[#666] uppercase mb-4">Problems</span>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 leading-tight tracking-tight">
                  Sharpen Your <br/>
                  <span className="text-amber-400">Problem Solving</span> Skills
                </h1>
                <p className="text-[#888] max-w-md text-sm mt-2 leading-relaxed">
                  Tackle curated problems, track your progress, and become a better developer every day.
                </p>
              </div>
            </div>

            {/* Topic tabs (Large Cards) */}
            <TopicTabs activeTopic={topic} onTopicChange={handleTopicChange} />

            {/* Search + filters (Above Table) */}
            <div className="mt-2 mb-4 bg-[#0a0a0a]">
              <SearchAndFilters
                search={search}
                difficulty={difficulty}
                topic={topic}
                onSearchChange={handleSearch}
                onDifficultyChange={handleDifficulty}
                onTopicChange={handleTopicChange}
                onReset={handleReset}
              />
            </div>

            {/* Table card */}
            <div className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-2xl overflow-hidden shadow-lg">
              <ProblemTable problems={paged} />
              <div className="px-4 border-t border-[#1f1f1f]">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  totalItems={filtered.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              </div>
            </div>
          </main>

          {/* ── Right sidebar widgets ────────── */}
          <aside className="w-[320px] flex-shrink-0 border-l border-[#1f1f1f] overflow-y-auto px-6 pt-6 pb-12 hidden xl:flex flex-col gap-5 bg-[#0d0d0d]">
            <DailyStreakCalendar />
            
            <ProblemStats />
            
            {/* Keep Going Card */}
            <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-5 flex items-start gap-4 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0 mt-1">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#eee] mb-1">Keep Going</h4>
                <p className="text-xs text-[#888] leading-relaxed">Small consistent steps lead to big results.</p>
              </div>
            </div>

            {/* Ready to Compete Card */}
            <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-5 flex items-start gap-4 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0 mt-1">
                <Trophy size={20} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-[#eee] mb-1">Ready to compete?</h4>
                <p className="text-xs text-[#888] leading-relaxed mb-3">Join a contest and challenge yourself with the community.</p>
              </div>
              <button className="w-8 h-8 rounded-full bg-amber-400 text-black flex items-center justify-center flex-shrink-0 hover:bg-amber-300 transition-colors cursor-pointer mt-1">
                <ArrowRight size={16} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
