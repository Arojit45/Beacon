import { useState, useMemo } from 'react';
import { Code2, Bookmark } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchAndFilters } from '@/features/problems/components/SearchAndFilters';
import { TopicTabs } from '@/features/problems/components/TopicTabs';
import { ProblemTable } from '@/features/problems/components/ProblemTable';
import { Pagination } from '@/features/problems/components/Pagination';
import { DailyStreakCalendar } from '@/features/problems/components/DailyStreakCalendar';
import { ProblemStats } from '@/features/problems/components/ProblemStats';
import { StudyProgress } from '@/features/problems/components/StudyProgress';
import { MOCK_PROBLEMS } from '@/features/problems/data/mockProblems';
import type { DifficultyFilter } from '@/features/problems/types/problem-list.types';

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
    <div className="flex h-screen overflow-hidden bg-[#0d0d0d]">
      {/* ── Collapsible Sidebar ──────────────── */}
      <Sidebar />

      {/* ── Main area ───────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Global navbar */}
        <AppHeader showSearch={false} />

        {/* Body: problem list + right panel */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* ── Problem list column ─────────── */}
          <main className="flex-1 min-w-0 overflow-y-auto px-6 py-4">
            {/* Page title */}
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <Code2 size={15} className="text-amber-400" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[#e8e8e8] leading-tight">Problem List</h1>
                  <p className="text-xs text-[#444]">Solve problems, improve skills, and level up!</p>
                </div>
              </div>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg text-[#444] hover:text-[#888] hover:bg-white/5 transition-all cursor-pointer">
                <Bookmark size={16} />
              </button>
            </div>

            {/* Search + filters */}
            <SearchAndFilters
              search={search}
              difficulty={difficulty}
              topic={topic}
              onSearchChange={handleSearch}
              onDifficultyChange={handleDifficulty}
              onTopicChange={handleTopicChange}
              onReset={handleReset}
            />

            {/* Topic tabs */}
            <TopicTabs activeTopic={topic} onTopicChange={handleTopicChange} />

            {/* Table card */}
            <div className="mt-3 bg-[#0f0f0f] border border-[#1f1f1f] rounded-2xl overflow-hidden">
              <ProblemTable problems={paged} />
              <div className="px-4">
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
          <aside className="w-[280px] flex-shrink-0 border-l border-[#1f1f1f] overflow-y-auto px-4 py-4 hidden xl:flex flex-col gap-4">
            <DailyStreakCalendar />
            <ProblemStats />
            <StudyProgress />
          </aside>
        </div>
      </div>
    </div>
  );
}
