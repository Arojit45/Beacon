import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchAndFilters } from '@/features/problems/components/SearchAndFilters';
import { TopicTabs } from '@/features/problems/components/TopicTabs';
import { ProblemTable } from '@/features/problems/components/ProblemTable';
import { ProblemGrid } from '@/features/problems/components/ProblemGrid';
import { Pagination } from '@/features/problems/components/Pagination';
import { DailyStreakCalendar } from '@/features/problems/components/DailyStreakCalendar';
import { ProblemStats } from '@/features/problems/components/ProblemStats';
import { fetchProblems } from '@/features/problems/api/problemsApi';
import { fetchDashProfile } from '@/features/problems/api/dashboardApi';
import { fetchBookmarkStatuses } from '@/features/problems/api/bookmarkApi';
import type { DashProfile } from '@/features/problems/api/dashboardApi';
import type { ProblemListItem, DifficultyFilter, SortByOption } from '@/features/problems/types/problem-list.types';
import { DIFFICULTY_TO_API } from '@/features/problems/types/problem-list.types';
import { ArrowRight, Trophy, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getFriendlyErrorMessage } from '@/utils/errorUtils';

const PAGE_SIZE = 10;

export function ProblemsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [topic, setTopic] = useState('All');
  const [sortBy, setSortBy] = useState<SortByOption>('id');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const [problems, setProblems] = useState<ProblemListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkMap, setBookmarkMap] = useState<Record<string, boolean>>({});

  // Dashboard profile state (streak + problem stats)
  const [dashProfile, setDashProfile] = useState<DashProfile | null>(null);

  // committedSearch is what was actually submitted — search state is just the input value
  const [committedSearch, setCommittedSearch] = useState('');
  // Incrementing this re-triggers the useEffect even if other deps didn't change
  const [searchTrigger, setSearchTrigger] = useState(0);

  // Fetch dashboard profile once on mount (cached — safe on reloads)
  useEffect(() => {
    fetchDashProfile()
      .then(setDashProfile)
      .catch(err => console.warn('[ProblemsPage] Could not load dash profile:', err));
  }, []);

  // Fire API whenever filters/page change (but search is debounced below)
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        console.log('[ProblemsPage] Fetching problems…', {
          title: committedSearch || undefined,
          difficulty,
          topic,
          page,
          sortBy,
        });

        const result = await fetchProblems({
          title: committedSearch || undefined,
          difficulty: difficulty !== 'All' ? DIFFICULTY_TO_API[difficulty] : undefined,
          topic: topic !== 'All' ? topic : undefined,
          pageNo: page - 1,
          pageSize: PAGE_SIZE,
          sortBy,
          sortdir: 'asc',
        });

        if (cancelled) return;

        const diffMap: Record<string, ProblemListItem['difficulty']> = {
          EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard',
        };

        const mapped = result.content.map(p => ({
            problemId: p.problemId,
            title: p.title,
            topic: p.topic,
            difficulty: diffMap[p.difficulty] ?? 'Easy',
            acceptance: p.acceptance,
          })) as ProblemListItem[];
        setProblems(mapped);
        setTotalPages(result.totalPages);
        setTotalItems(result.totalElements);

        // Fetch bookmark statuses for visible problems
        const ids = mapped.map(p => p.problemId);
        if (ids.length > 0) {
          fetchBookmarkStatuses(ids)
            .then(statusMap => { if (!cancelled) setBookmarkMap(statusMap); })
            .catch(() => {}); // silent — bookmark status is non-critical
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load problems';
          if (msg.includes('401') || msg.includes('403')) {
            navigate('/');
            return;
          }
          setError(msg);
          setProblems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, topic, page, sortBy, searchTrigger]);

  // Called only when user clicks Search or presses Enter
  const handleSearchChange = (val: string) => setSearch(val);

  const submitSearch = () => {
    setCommittedSearch(search);
    setPage(1);
    setSearchTrigger(t => t + 1);
  };

  const handleTopicChange = (t: string) => { setTopic(t); setPage(1); };
  const handleDifficulty  = (d: DifficultyFilter) => { setDifficulty(d); setPage(1); };
  const handleSortBy      = (s: SortByOption) => { setSortBy(s); setPage(1); };
  const handleReset = () => {
    setSearch('');
    setCommittedSearch('');
    setDifficulty('All');
    setTopic('All');
    setPage(1);
    setSearchTrigger(t => t + 1);
  };

  const retry = () => {
    // Force a re-render of the effect by toggling page
    setPage(p => p);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader />

        <div className="flex flex-1 min-h-0 overflow-hidden">

          <main className="flex-1 min-w-0 overflow-y-auto px-8 py-6">

            {/* Hero Banner */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#121212] border border-[#1f1f1f] shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#111] to-[#1a1a1a] z-0"></div>
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-500/10 to-transparent z-0"></div>
              <div className="relative z-10 px-10 py-14 flex flex-col justify-center">
                <span className="text-xs font-bold tracking-[0.2em] text-[#666] uppercase mb-4">
                  {(() => {
                    const welcomeName = dashProfile?.name || user?.name || user?.username;
                    return welcomeName ? `Welcome back, ${welcomeName.split(' ')[0]}` : 'Problems';
                  })()}
                </span>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 leading-tight tracking-tight">
                  Sharpen Your <br/>
                  <span className="text-amber-400">Problem Solving</span> Skills
                </h1>
                <p className="text-[#888] max-w-md text-sm mt-2 leading-relaxed">
                  Tackle curated problems, track your progress, and become a better developer every day.
                </p>
              </div>
            </div>

            {/* Topic tabs */}
            <TopicTabs activeTopic={topic} onTopicChange={handleTopicChange} />

            {/* Search + filters */}
            <div className="mt-2 mb-4 bg-[#0a0a0a]">
              <SearchAndFilters
                search={search}
                difficulty={difficulty}
                topic={topic}
                sortBy={sortBy}
                onSearchChange={handleSearchChange}
                onSearch={submitSearch}
                onDifficultyChange={handleDifficulty}
                onTopicChange={handleTopicChange}
                onSortByChange={handleSortBy}
                onReset={handleReset}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            </div>

            {/* Table card */}
            <div className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-2xl overflow-hidden shadow-lg">

              {loading && (
                <div className="flex flex-col items-center justify-center py-24 gap-3 text-[#555]">
                  <Loader2 size={28} className="animate-spin text-amber-500" />
                  <p className="text-sm">Loading problems…</p>
                </div>
              )}

              {!loading && error && (
                <div className="flex flex-col items-center justify-center py-24 gap-3">
                  <AlertCircle size={28} className="text-red-500" />
                  <p className="text-sm font-semibold text-red-400">{getFriendlyErrorMessage(error).title}</p>
                  <p className="text-xs text-[#555] max-w-xs text-center">
                    {getFriendlyErrorMessage(error).description}
                  </p>
                  <button
                    onClick={retry}
                    className="mt-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!loading && !error && (
                <>
                  {viewMode === 'list' ? (
                    <ProblemTable
                      problems={problems}
                      bookmarkMap={bookmarkMap}
                      onBookmarkToggled={(id, val) =>
                        setBookmarkMap(prev => ({ ...prev, [String(id)]: val }))
                      }
                    />
                  ) : (
                    <ProblemGrid
                      problems={problems}
                      bookmarkMap={bookmarkMap}
                      onBookmarkToggled={(id, val) =>
                        setBookmarkMap(prev => ({ ...prev, [String(id)]: val }))
                      }
                    />
                  )}
                  <div className="px-4 border-t border-[#1f1f1f]">
                    <Pagination
                      currentPage={page}
                      totalPages={totalPages}
                      totalItems={totalItems}
                      pageSize={PAGE_SIZE}
                      onPageChange={setPage}
                    />
                  </div>
                </>
              )}
            </div>
          </main>

          {/* Right sidebar */}
          <aside className="w-[320px] flex-shrink-0 border-l border-[#1f1f1f] overflow-y-auto px-6 pt-6 pb-12 hidden xl:flex flex-col gap-5 bg-[#0d0d0d]">
            <DailyStreakCalendar
              activeDates={dashProfile?.ActiveDate ?? []}
              currentStreak={dashProfile?.currentSteak ?? 0}
              longestStreak={dashProfile?.longestSteak ?? 0}
              registerAt={dashProfile?.registerAt}
            />
            <ProblemStats
              easy={dashProfile?.easy ?? 0}
              medium={dashProfile?.medium ?? 0}
              hard={dashProfile?.hard ?? 0}
            />

            <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-5 flex items-start gap-4 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0 mt-1">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#eee] mb-1">Keep Going</h4>
                <p className="text-xs text-[#888] leading-relaxed">Small consistent steps lead to big results.</p>
              </div>
            </div>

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
