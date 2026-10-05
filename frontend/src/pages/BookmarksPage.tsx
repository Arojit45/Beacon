import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight, Bookmark as BookmarkIcon, CheckCircle2, Circle,
  Clock, Loader2, AlertCircle, ChevronLeft, ChevronRight as ChevronRightIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchBookmarkedProblems, toggleBookmark } from '@/features/problems/api/bookmarkApi';
import type { BookmarkedProblem } from '@/features/problems/api/bookmarkApi';
import { BeaconLogo } from '@/components/ui/BeaconLogo';

// ─── Constants ─────────────────────────────────────────────────────────────────
const PAGE_LIMIT = 5;

// ─── Helpers ───────────────────────────────────────────────────────────────────
const difficultyStyle: Record<string, string> = {
  EASY: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  MEDIUM: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  HARD: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const difficultyLabel: Record<string, string> = {
  EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard',
};

function StatusBadge({ status }: { status: string }) {
  if (status === 'Solved') {
    return (
      <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
        <CheckCircle2 size={13} className="drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
        Solved
      </span>
    );
  }
  if (status === 'Attempted') {
    return (
      <span className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
        <Clock size={13} />
        Attempted
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5 text-[#555] text-xs font-medium">
      <Circle size={13} />
      Unsolved
    </span>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export function BookmarksPage() {
  const navigate = useNavigate();

  const [problems, setProblems] = useState<BookmarkedProblem[]>([]);
  const [page, setPage] = useState(0);          // 0-indexed
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  // Derived total pages — see explanation:
  // If pageNo=0 gives 5 results, totalCount=5; if pageNo=1 gives 5 results, totalCount=10; etc.
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_LIMIT));

  const load = useCallback(async (pageNo: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBookmarkedProblems(pageNo, PAGE_LIMIT);
      setProblems(data);
      // Update total count estimate: if we got a full page, there's at least one more page.
      // We track total by knowing: pages so far * PAGE_LIMIT + current page items
      setTotalCount(prev => {
        const minByCurrentPage = pageNo * PAGE_LIMIT + data.length;
        // If this page is full, there might be more — count is at least (pageNo+1)*PAGE_LIMIT
        const estimate = data.length === PAGE_LIMIT
          ? (pageNo + 1) * PAGE_LIMIT
          : pageNo * PAGE_LIMIT + data.length;
        // Never decrease the total we've seen
        return Math.max(prev, estimate, minByCurrentPage);
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(page); }, [load, page]);

  const handleRemoveBookmark = async (e: React.MouseEvent, problemId: number) => {
    e.stopPropagation();
    if (removingId !== null) return;
    setRemovingId(problemId);
    try {
      await toggleBookmark(problemId, true); // toggles off (removes)
      // Remove from current list and adjust total
      setProblems(prev => prev.filter(p => p.problemId !== problemId));
      setTotalCount(prev => Math.max(0, prev - 1));
    } catch {
      // silent — just reload on failure
      load(page);
    } finally {
      setRemovingId(null);
    }
  };

  const goToPage = (p: number) => {
    if (p < 0 || p >= totalPages || p === page) return;
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#050505]">
      <Sidebar activeItem="bookmarks" />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">

        {/* Ambient glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-amber-600/5 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/5 blur-[120px] pointer-events-none" />
        <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-blue-600/5 blur-[100px] pointer-events-none" />

        <AppHeader showSearch={false} />

        <main className="flex-1 min-w-0 overflow-y-auto px-8 py-10 relative z-10">
          <div className="max-w-4xl mx-auto">

            {/* ── Action Bar ─────────────────────────────────────────────── */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
                  <BookmarkIcon size={16} className="text-amber-500" fill="currentColor" />
                  <span className="text-amber-100">
                    {totalCount} Bookmark{totalCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              <button className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/30 text-amber-400 text-sm font-semibold transition-all duration-300 flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:shadow-[0_0_25px_rgba(245,158,11,0.2)] cursor-pointer">
                <div className="flex translate-y-[-1px]"><BeaconLogo size={16} variant="gold" showRings={false} glow="none" /></div>
                Practice Mode
              </button>
            </div>

            {/* ── Loading ─────────────────────────────────────────────────── */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-32 gap-4">
                <Loader2 size={32} className="animate-spin text-amber-500" />
                <p className="text-sm text-[#555]">Loading bookmarks…</p>
              </div>
            )}

            {/* ── Error ───────────────────────────────────────────────────── */}
            {!loading && error && (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <AlertCircle size={32} className="text-red-500" />
                <p className="text-sm text-red-400">{error}</p>
                <button
                  onClick={() => load(page)}
                  className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* ── Empty State ─────────────────────────────────────────────── */}
            {!loading && !error && problems.length === 0 && page === 0 && (
              <div className="flex flex-col items-center justify-center py-24 px-4 text-center mt-8 rounded-[2rem] bg-[#0a0a0a]/80 backdrop-blur-sm border border-dashed border-[#2a2a2a] relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                <div className="w-24 h-24 mb-8 rounded-full bg-[#111] flex items-center justify-center relative shadow-[0_0_50px_rgba(245,158,11,0.05)] border border-[#222]">
                  <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-[ping_3s_ease-in-out_infinite]" />
                  <BookmarkIcon size={36} className="text-[#555] group-hover:text-amber-400 transition-colors duration-500" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">No saved problems yet</h3>
                <p className="text-[#777] max-w-md mb-10 leading-relaxed text-sm">
                  You haven't bookmarked any challenges yet. Browse problems and click the
                  <BookmarkIcon size={13} className="inline mx-1 text-amber-400" />
                  icon to save them here.
                </p>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-8 py-3.5 rounded-2xl bg-[#141414] border border-[#333] hover:border-amber-500/50 hover:bg-[#1a1a1a] text-[#eee] font-semibold transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="flex translate-y-[-1px]"><BeaconLogo size={18} variant="gold" showRings={false} glow="none" /></div>
                  Explore Problems
                </button>
              </div>
            )}

            {/* ── Bookmark List ───────────────────────────────────────────── */}
            {!loading && !error && problems.length > 0 && (
              <>
                <div className="space-y-4">
                  {problems.map((problem, index) => (
                    <BookmarkCard
                      key={problem.problemId}
                      problem={problem}
                      index={page * PAGE_LIMIT + index}
                      hovered={hoveredId === problem.problemId}
                      removing={removingId === problem.problemId}
                      onHover={() => setHoveredId(problem.problemId)}
                      onLeave={() => setHoveredId(null)}
                      onNavigate={() => navigate(`/codespace/${problem.problemId}`)}
                      onRemove={(e) => handleRemoveBookmark(e, problem.problemId)}
                    />
                  ))}
                </div>

                {/* ── Pagination ────────────────────────────────────────── */}
                <div className="mt-10 flex items-center justify-between text-sm text-[#555]">
                  <span>
                    Showing{' '}
                    <span className="text-amber-400 font-semibold">
                      {page * PAGE_LIMIT + 1}–{page * PAGE_LIMIT + problems.length}
                    </span>{' '}
                    of{' '}
                    <span className="text-amber-400 font-semibold">{totalCount}</span>{' '}
                    bookmarks
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => goToPage(page - 1)}
                      disabled={page === 0}
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-200',
                        page === 0
                          ? 'border-[#1a1a1a] text-[#333] cursor-not-allowed'
                          : 'border-[#2a2a2a] text-[#888] hover:border-amber-500/40 hover:text-amber-400 cursor-pointer'
                      )}
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {/* Page numbers */}
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => goToPage(i)}
                        className={cn(
                          'w-9 h-9 rounded-xl flex items-center justify-center border text-sm font-medium transition-all duration-200 cursor-pointer',
                          i === page
                            ? 'bg-amber-500 border-amber-500 text-black shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                            : 'border-[#2a2a2a] text-[#888] hover:border-amber-500/40 hover:text-amber-400'
                        )}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => goToPage(page + 1)}
                      disabled={page >= totalPages - 1 || problems.length < PAGE_LIMIT}
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-200',
                        page >= totalPages - 1 || problems.length < PAGE_LIMIT
                          ? 'border-[#1a1a1a] text-[#333] cursor-not-allowed'
                          : 'border-[#2a2a2a] text-[#888] hover:border-amber-500/40 hover:text-amber-400 cursor-pointer'
                      )}
                    >
                      <ChevronRightIcon size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

// ─── Bookmark Card ─────────────────────────────────────────────────────────────
interface BookmarkCardProps {
  problem: BookmarkedProblem;
  index: number;
  hovered: boolean;
  removing: boolean;
  onHover: () => void;
  onLeave: () => void;
  onNavigate: () => void;
  onRemove: (e: React.MouseEvent) => void;
}

function BookmarkCard({
  problem, index, hovered, removing, onHover, onLeave, onNavigate, onRemove,
}: BookmarkCardProps) {
  return (
    <div
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onNavigate}
      className="group relative flex items-center justify-between p-5 md:p-6 rounded-3xl bg-[#0a0a0a]/80 backdrop-blur-sm border border-[#1a1a1a] hover:border-amber-500/30 hover:bg-[#111111]/90 transition-all duration-300 cursor-pointer overflow-hidden isolate"
      style={{
        transform: hovered ? 'translateY(-2px) scale(1.003)' : 'translateY(0) scale(1)',
        boxShadow: hovered
          ? '0 20px 40px -15px rgba(0,0,0,0.5), 0 0 20px 0 rgba(245,158,11,0.05) inset'
          : '0 4px 20px -10px rgba(0,0,0,0.5)',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      }}
    >
      {/* Hover gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />

      {/* Left accent bar */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full transition-all duration-500"
        style={{
          height: hovered ? '50%' : '0%',
          background: hovered ? '#f59e0b' : 'transparent',
          boxShadow: hovered ? '0 0 10px rgba(245,158,11,0.5)' : 'none',
        }}
      />

      {/* Content */}
      <div className="flex items-center gap-5 ml-2 min-w-0">
        {/* Index badge */}
        <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#141414] border border-[#222] items-center justify-center text-[#555] font-mono text-sm flex-shrink-0 group-hover:text-amber-500/50 group-hover:border-amber-500/20 transition-colors">
          {String(index + 1).padStart(2, '0')}
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <h3 className="text-lg md:text-xl font-semibold text-[#e8e8e8] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-amber-200 transition-all duration-300 truncate">
            {problem.title}
          </h3>
          <div className="flex items-center gap-3 text-xs flex-wrap">
            <StatusBadge status={problem.status} />
            {/* Only show time if problem was solved (submitAt is not null) */}
            {problem.submitAt && (
              <>
                <span className="text-[#333]">•</span>
                <span className="flex items-center gap-1 text-[#555]">
                  <Clock size={11} />
                  {formatDate(problem.submitAt)}
                </span>
              </>
            )}
            <span className="text-[#333]">•</span>
            <span className="px-2 py-0.5 rounded-full bg-[#1a1a1a] border border-[#252525] text-[#666] font-medium">
              {problem.topic}
            </span>
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 md:gap-4 flex-shrink-0 ml-4">
        {/* Difficulty */}
        <span className={cn(
          'px-3 py-1 rounded-full text-xs font-bold border tracking-wide uppercase',
          difficultyStyle[problem.difficulty]
        )}>
          {difficultyLabel[problem.difficulty] ?? problem.difficulty}
        </span>

        {/* Remove bookmark button */}
        <button
          onClick={onRemove}
          disabled={removing}
          title="Remove bookmark"
          className={cn(
            'w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-200',
            removing
              ? 'border-[#1a1a1a] text-[#333] cursor-not-allowed'
              : 'border-amber-500/30 text-amber-400 bg-amber-400/10 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 cursor-pointer'
          )}
        >
          {removing
            ? <Loader2 size={14} className="animate-spin" />
            : <BookmarkIcon size={14} fill="currentColor" />
          }
        </button>

        {/* Navigate arrow */}
        <div className={cn(
          'w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-500',
          hovered
            ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)] scale-110'
            : 'bg-[#141414] text-[#666] border border-[#2a2a2a]'
        )}>
          <ChevronRight size={18} className={cn(
            'transition-transform duration-300',
            hovered ? 'translate-x-0.5' : ''
          )} />
        </div>
      </div>
    </div>
  );
}

// ─── Utils ─────────────────────────────────────────────────────────────────────
function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}h ago`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}
