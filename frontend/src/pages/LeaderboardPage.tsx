import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { cn } from '@/lib/utils';
import {
  Trophy, Flame, Code2, Crown, ArrowUp, Minus, Star, TrendingUp,
  Zap, Loader2, User, WifiOff, ServerCrash, RefreshCcw, Search, X,
  ArrowUpDown, ArrowDown01, AArrowDown,
} from 'lucide-react';
import { fetchLeaderboard } from '@/features/leaderboard/api/leaderboardApi';
import type { UsersInfoForLeaderBoardDto, LeaderboardResponse } from '@/features/leaderboard/api/leaderboardApi';

/* ─────────────────────────────────────────────────────────────────────────────
   RANK COLOURS — top-3 get special treatment, rest grey
───────────────────────────────────────────────────────────────────────────── */
const RANK_COLORS: Record<number, { color: string; glow: string; emoji: string; label: string }> = {
  1: { color: '#f59e0b', glow: 'rgba(245,158,11,0.55)',  emoji: '🥇', label: '1ST' },
  2: { color: '#9ca3af', glow: 'rgba(156,163,175,0.4)',  emoji: '🥈', label: '2ND' },
  3: { color: '#f97316', glow: 'rgba(249,115,22,0.4)',   emoji: '🥉', label: '3RD' },
};
const DEFAULT_COLOR = { color: '#555', glow: 'rgba(85,85,85,0.25)', emoji: '', label: '' };
function rankStyle(rank: number) { return RANK_COLORS[rank] ?? DEFAULT_COLOR; }

const PODIUM_HEIGHTS: Record<number, string> = { 1: '180px', 2: '140px', 3: '110px' };
// Display order: 2nd left, 1st centre, 3rd right
const PODIUM_ORDER = [2, 1, 3];

type Period  = 'alltime' | 'week' | 'today';
type SortKey = 'rank' | 'name';

/* ─────────────────────────────────────────────────────────────────────────────
   ERROR STATE helpers
───────────────────────────────────────────────────────────────────────────── */
interface ErrorInfo { icon: React.ReactNode; headline: string; hint: string }

function parseErrorInfo(code: string): ErrorInfo {
  if (code === 'NETWORK_ERROR')
    return {
      icon: <WifiOff size={36} className="text-amber-400/60" />,
      headline: "Can't reach the leaderboard",
      hint: 'Check your internet connection and try again.',
    };
  if (code === 'UNEXPECTED_RESPONSE')
    return {
      icon: <ServerCrash size={36} className="text-amber-400/60" />,
      headline: 'Server returned an unexpected response',
      hint: 'The leaderboard service may be temporarily unavailable. Please retry in a moment.',
    };
  if (code.startsWith('HTTP_401') || code.startsWith('HTTP_403'))
    return {
      icon: <User size={36} className="text-amber-400/60" />,
      headline: 'Session expired',
      hint: 'Please log in again to view the leaderboard.',
    };
  if (code.startsWith('HTTP_5'))
    return {
      icon: <ServerCrash size={36} className="text-amber-400/60" />,
      headline: 'Leaderboard is taking a break',
      hint: "Our servers hit a snag. We'll be back soon — hang tight!",
    };
  return {
    icon: <ServerCrash size={36} className="text-amber-400/60" />,
    headline: 'Something went wrong',
    hint: 'Unable to load the leaderboard right now. Please try again.',
  };
}

/* ─────────────────────────────────────────────────────────────────────────────
   PODIUM CARD
───────────────────────────────────────────────────────────────────────────── */
function PodiumCard({ user, delay }: { user: UsersInfoForLeaderBoardDto; delay: number }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  const rs = rankStyle(user.rank);

  return (
    <div className="flex flex-col items-center"
      style={{ opacity: vis ? 1 : 0, transform: vis ? 'translateY(0)' : 'translateY(28px)', transition: 'opacity 0.65s ease, transform 0.65s ease' }}>
      <div className="flex flex-col items-center gap-1 mb-2">
        {user.rank === 1 && <Crown size={22} style={{ color: rs.color, filter: `drop-shadow(0 0 10px ${rs.glow})` }} />}

        <div className="relative" style={{ width: user.rank === 1 ? 68 : 56, height: user.rank === 1 ? 68 : 56 }}>
          <svg style={{ position: 'absolute', inset: 0, animation: 'lbSpin 9s linear infinite' }}
            viewBox="0 0 68 68" width={user.rank === 1 ? 68 : 56} height={user.rank === 1 ? 68 : 56}>
            <circle cx="34" cy="34" r="30" fill="none" stroke={rs.color} strokeWidth="1.5" strokeDasharray="8 4" opacity="0.55" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center rounded-full font-black text-black"
            style={{ margin: 6, background: `linear-gradient(135deg, ${rs.color}, ${rs.color}99)`, fontSize: user.rank === 1 ? 22 : 17, boxShadow: `0 0 24px ${rs.glow}, 0 0 48px ${rs.glow}` }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>

        <p className="text-xs font-bold text-[#e8e8e8] text-center max-w-[90px] truncate mt-1">{user.name}</p>
        <div className="px-2 py-0.5 rounded-full text-[10px] font-bold mt-0.5"
          style={{ background: `${rs.color}1e`, color: rs.color, border: `1px solid ${rs.color}44` }}>
          {user.totalProblemsSolved} solved
        </div>
      </div>

      {/* Block */}
      <div className="w-24 rounded-t-xl flex items-center justify-center font-black text-lg relative overflow-hidden"
        style={{ height: PODIUM_HEIGHTS[user.rank], background: `linear-gradient(to bottom, ${rs.color}2e, ${rs.color}0e)`, border: `1px solid ${rs.color}44`, borderBottom: 'none', boxShadow: `0 -6px 32px ${rs.glow}`, color: rs.color }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)', animation: 'lbShimmer 3.5s ease-in-out infinite' }} />
        {rs.label}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   LEADERBOARD ROW
───────────────────────────────────────────────────────────────────────────── */
function LeaderRow({ user, index, isCurrent }: { user: UsersInfoForLeaderBoardDto; index: number; isCurrent: boolean }) {
  const [vis, setVis] = useState(false);
  const rs = rankStyle(user.rank);
  useEffect(() => { const t = setTimeout(() => setVis(true), 30 * index); return () => clearTimeout(t); }, [index]);

  return (
    <div
      className={cn('group relative flex items-center gap-4 px-5 py-3.5 rounded-xl border transition-all duration-200',
        isCurrent ? 'hover:border-amber-500/40' : 'hover:border-white/10 hover:bg-white/[0.02]')}
      style={{
        borderColor: isCurrent ? 'rgba(245,158,11,0.35)' : user.rank <= 3 ? `${rs.color}1e` : '#1a1a1a',
        background:  isCurrent ? 'rgba(245,158,11,0.06)' : user.rank <= 3 ? `${rs.color}05` : 'transparent',
        opacity:   vis ? 1 : 0,
        transform: vis ? 'translateX(0)' : 'translateX(-16px)',
        transition: `opacity 0.4s ease ${30 * index}ms, transform 0.4s ease ${30 * index}ms, border-color 0.2s`,
      }}
    >
      {/* Left hover accent */}
      <div className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(to bottom, transparent, ${isCurrent ? 'rgba(245,158,11,0.7)' : rs.color === '#555' ? 'rgba(255,255,255,0.2)' : rs.color}, transparent)` }} />

      {/* Rank */}
      <div className="w-10 flex-shrink-0 flex flex-col items-center gap-0.5">
        <span className="text-sm font-black"
          style={{ color: user.rank <= 3 ? rs.color : isCurrent ? '#f59e0b' : user.rank <= 10 ? '#666' : '#333', textShadow: user.rank <= 3 ? `0 0 10px ${rs.glow}` : 'none' }}>
          #{user.rank}
        </span>
        {user.rank === 1 && <ArrowUp size={8} className="text-emerald-400" />}
        {user.rank > 1 && user.rank <= 3 && <Minus size={8} className="text-[#444]" />}
      </div>

      {/* Avatar initial */}
      <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
        style={{
          background: isCurrent
            ? 'linear-gradient(135deg, #f59e0b, #f97316)'
            : user.rank <= 3
              ? `linear-gradient(135deg, ${rs.color}, ${rs.color}99)`
              : 'linear-gradient(135deg, #2a2a2a, #1a1a1a)',
          color: user.rank <= 3 || isCurrent ? '#000' : '#888',
          boxShadow: user.rank <= 3 ? `0 0 12px ${rs.glow}` : isCurrent ? '0 0 12px rgba(245,158,11,0.4)' : 'none',
        }}>
        {user.name.charAt(0).toUpperCase()}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-semibold truncate', isCurrent ? 'text-amber-300' : 'text-[#e0e0e0]')}>
            {user.name}
          </span>
          {isCurrent && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0 bg-amber-500/20 text-amber-400 border border-amber-500/40">
              You
            </span>
          )}
          {user.rank <= 3 && !isCurrent && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
              style={{ background: `${rs.color}1e`, color: rs.color, border: `1px solid ${rs.color}44` }}>
              {rs.emoji}
            </span>
          )}
        </div>
      </div>

      {/* Problems solved */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Code2 size={10} className="text-[#444]" />
        <span className="text-sm font-black"
          style={{ color: user.rank <= 3 ? rs.color : isCurrent ? '#f59e0b' : '#888', textShadow: user.rank <= 3 ? `0 0 8px ${rs.glow}` : 'none' }}>
          {user.totalProblemsSolved}
        </span>
        <span className="text-[9px] text-[#3a3a3a]">solved</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export function LeaderboardPage() {
  const [period,    setPeriod]    = useState<Period>('alltime');
  const [headerVis, setHeaderVis] = useState(false);
  const [data,      setData]      = useState<LeaderboardResponse | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  // Filter state
  const [search,  setSearch]  = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('rank');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => { const t = setTimeout(() => setHeaderVis(true), 60); return () => clearTimeout(t); }, []);

  /* ── Fetch ───────────────────────────────────────────────────── */
  const doFetch = useCallback(() => {
    setLoading(true);
    setErrorCode(null);
    fetchLeaderboard()
      .then(d => { setData(d); })
      .catch((e: Error) => setErrorCode(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { doFetch(); }, [doFetch]);
  // NOTE: period filter is client-side only for now (backend doesn't support it yet)

  /* ── Particle canvas ─────────────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    type Pt = { x:number; y:number; vx:number; vy:number; sz:number; op:number; dc:number };
    const pts: Pt[] = Array.from({ length: 60 }, () => ({
      x: Math.random()*window.innerWidth, y: Math.random()*window.innerHeight,
      vx: (Math.random()-0.5)*0.3, vy: -(Math.random()*0.45+0.1),
      sz: Math.random()*1.6+0.4, op: Math.random()*0.35+0.06, dc: Math.random()*0.0018+0.001,
    }));
    let id: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.op -= p.dc;
        if (p.op <= 0 || p.y < 0) { p.x = Math.random()*canvas.width; p.y = canvas.height; p.op = Math.random()*0.35+0.06; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI*2);
        ctx.fillStyle = `rgba(245,158,11,${p.op})`; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize); };
  }, []);

  const periods: { id: Period; label: string; icon: React.ReactNode }[] = [
    { id: 'alltime', label: 'All Time',  icon: <Star size={12}/> },
    { id: 'week',    label: 'This Week', icon: <TrendingUp size={12}/> },
    { id: 'today',   label: 'Today',     icon: <Zap size={12}/> },
  ];

  const rawList = data?.usersInfoForLeaderBoardDtos ?? [];

  /* ── Client-side filtering + sorting ───────────────────────── */
  const filteredList = useMemo(() => {
    let list = [...rawList];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(u => u.name.toLowerCase().includes(q));
    }
    if (sortKey === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => a.rank - b.rank); // default: rank ascending
    }
    return list;
  }, [rawList, search, sortKey]);

  // Top-3 always from raw list (not filtered), in podium order: 2, 1, 3
  const top3 = [...rawList].filter(u => u.rank <= 3).sort((a, b) => a.rank - b.rank);
  const podiumOrdered = PODIUM_ORDER.map(r => top3.find(u => u.rank === r)).filter(Boolean) as UsersInfoForLeaderBoardDto[];

  const errorInfo = errorCode ? parseErrorInfo(errorCode) : null;

  return (
    <>
      <style>{`
        @keyframes lbBeam   {0%,100%{transform:rotate(-9deg) scaleY(1);opacity:.5}50%{transform:rotate(9deg) scaleY(1.1);opacity:.9}}
        @keyframes lbShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}
        @keyframes lbSpin   {from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes lbGlow   {0%,100%{box-shadow:0 0 22px rgba(245,158,11,.13)}50%{box-shadow:0 0 46px rgba(245,158,11,.35)}}
        @keyframes lbFloat  {0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes lbScan   {0%{top:-2px;opacity:0}5%{opacity:1}92%{opacity:.4}100%{top:100%;opacity:0}}
        @keyframes lbPulse  {0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.3)}50%{box-shadow:0 0 0 8px rgba(245,158,11,0)}}
      `}</style>

      <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <AppHeader />
          <div className="flex-1 min-h-0 overflow-y-auto relative">

            {/* Particle canvas */}
            <canvas ref={canvasRef} className="pointer-events-none" style={{ position:'fixed', inset:0, zIndex:0, opacity:0.5 }} />

            {/* Beacon beams */}
            <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 z-0" style={{ width:640, height:330 }}>
              {[['50%','290px','0s'],['35%','210px','0.9s'],['65%','230px','1.5s'],['20%','155px','0.4s'],['80%','175px','2.0s']].map(([l,h,d],i) => (
                <div key={i} style={{ position:'absolute', left:l, top:0, width:2, height:h, background:'linear-gradient(to bottom,rgba(245,158,11,0.65) 0%,rgba(245,158,11,0.1) 65%,transparent 100%)', transformOrigin:'top center', animation:'lbBeam 4.2s ease-in-out infinite', animationDelay:d }} />
              ))}
            </div>

            {/* Scan line */}
            <div className="pointer-events-none fixed left-0 right-0 z-0"
              style={{ height:2, background:'linear-gradient(90deg,transparent,rgba(245,158,11,0.13),transparent)', animation:'lbScan 9s linear infinite' }} />

            <main className="relative z-10 px-6 py-6 max-w-5xl mx-auto">

              {/* ── Hero Banner ─────────────────────────────────── */}
              <div className="relative rounded-2xl overflow-hidden mb-6 border"
                style={{ background:'linear-gradient(135deg,#0f0f0f 0%,#141414 50%,#0f0f0f 100%)', borderColor:'#252525', opacity:headerVis?1:0, transform:headerVis?'translateY(0)':'translateY(-14px)', transition:'opacity 0.6s ease,transform 0.6s ease', animation:'lbGlow 4s ease-in-out infinite' }}>
                <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage:'linear-gradient(rgba(245,158,11,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(245,158,11,0.04) 1px,transparent 1px)', backgroundSize:'32px 32px' }} />
                <div className="relative px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background:'linear-gradient(135deg,rgba(245,158,11,0.2),rgba(245,158,11,0.05))', border:'1px solid rgba(245,158,11,0.3)', animation:'lbFloat 3s ease-in-out infinite' }}>
                    <Trophy size={30} className="text-amber-400" style={{ filter:'drop-shadow(0 0 12px rgba(245,158,11,0.85))' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl font-black text-[#e8e8e8]">Leaderboard</h1>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">LIVE</span>
                    </div>
                    <p className="text-sm text-[#4a4a4a]">The signal is strongest where coders shine brightest. Claim your rank.</p>
                  </div>

                  {/* Current user quick stats */}
                  {data && (
                    <div className="flex flex-wrap gap-2 flex-shrink-0">
                      {([
                        ['#' + data.rank,                'Your Rank',   <Trophy size={14}/>, '#f59e0b'],
                        [String(data.totalProblemsSolved), 'Solved',     <Code2  size={14}/>, '#22c55e'],
                        [String(data.longestStreak) + 'd', 'Best Streak',<Flame  size={14}/>, '#f97316'],
                      ] as const).map(([v, l, ic, c]) => (
                        <div key={String(l)} className="flex items-center gap-2.5 px-4 py-2 rounded-xl border"
                          style={{ borderColor:`${c}33`, background:`${c}0a` }}>
                          <div style={{ color:c }}>{ic}</div>
                          <div>
                            <p className="text-base font-black" style={{ color:c }}>{v}</p>
                            <p className="text-[9px] text-[#3a3a3a] uppercase tracking-wider">{l}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Period + Filter row ──────────────────────────── */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
                {/* Period tabs */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0f0f0f] border border-[#1a1a1a] flex-shrink-0">
                  {periods.map(p => (
                    <button key={p.id} onClick={() => setPeriod(p.id)}
                      className={cn('flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer',
                        period===p.id ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-[#444] hover:text-[#888] hover:bg-white/5')}>
                      {p.icon}{p.label}
                    </button>
                  ))}
                </div>

                {/* Search + Sort */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {/* Search input */}
                  <div className="relative flex-1 min-w-0 max-w-xs">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444] pointer-events-none" />
                    <input
                      id="lb-search"
                      type="text"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Filter by name…"
                      className="w-full bg-[#0f0f0f] border border-[#1e1e1e] rounded-lg pl-8 pr-8 py-2 text-xs text-[#ccc] placeholder-[#333] focus:outline-none focus:border-amber-500/40 transition-colors duration-200"
                    />
                    {search && (
                      <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors cursor-pointer">
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  {/* Sort toggle */}
                  <button
                    id="lb-sort-toggle"
                    onClick={() => setSortKey(k => k === 'rank' ? 'name' : 'rank')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0f0f0f] border border-[#1e1e1e] text-xs text-[#555] hover:text-amber-400 hover:border-amber-500/30 transition-all duration-200 cursor-pointer flex-shrink-0"
                    title={sortKey === 'rank' ? 'Sorted by rank — click for A-Z' : 'Sorted A-Z — click for rank'}
                  >
                    {sortKey === 'rank' ? <ArrowDown01 size={13} /> : <AArrowDown size={13} />}
                    <span className="hidden sm:inline">{sortKey === 'rank' ? 'Rank' : 'Name'}</span>
                    <ArrowUpDown size={11} className="text-[#333]" />
                  </button>
                </div>
              </div>

              {/* ── Loading ──────────────────────────────────────── */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <div className="relative">
                    <Loader2 size={36} className="text-amber-400/30 animate-spin" />
                    <Trophy size={16} className="text-amber-400 absolute inset-0 m-auto" />
                  </div>
                  <p className="text-sm text-[#3a3a3a]">Summoning the champions…</p>
                </div>
              )}

              {/* ── Error ────────────────────────────────────────── */}
              {errorInfo && !loading && (
                <div className="flex flex-col items-center justify-center py-24 gap-5">
                  <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                    style={{ background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)' }}>
                    {errorInfo.icon}
                  </div>
                  <div className="text-center max-w-xs">
                    <p className="text-base font-bold text-[#c0c0c0] mb-1">{errorInfo.headline}</p>
                    <p className="text-sm text-[#404040]">{errorInfo.hint}</p>
                  </div>
                  <button
                    id="lb-retry-btn"
                    onClick={doFetch}
                    className="flex items-center gap-2 text-xs text-amber-400 border border-amber-500/30 px-5 py-2.5 rounded-lg hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <RefreshCcw size={13} />
                    Try again
                  </button>
                </div>
              )}

              {/* ── Data ─────────────────────────────────────────── */}
              {!loading && !errorInfo && data && (
                <>
                  {/* ── Podium (top-3 only, always from raw list) ── */}
                  {podiumOrdered.length > 0 && (
                    <div className="relative rounded-2xl p-6 mb-6 border overflow-hidden"
                      style={{ background:'linear-gradient(180deg,#0f0f0f 0%,#0a0a0a 100%)', borderColor:'#1a1a1a' }}>
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
                        style={{ width:440, height:130, background:'radial-gradient(ellipse at center bottom,rgba(245,158,11,0.1) 0%,transparent 70%)' }} />
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#282828] text-center mb-6">⚡ Top Champions</p>
                      <div className="flex items-end justify-center gap-2">
                        {podiumOrdered.map((user, i) => (
                          <PodiumCard key={user.rank} user={user} delay={200 + i * 160} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── "Your Position" card — shown when you're outside top-3 ── */}
                  {data.rank > 3 && (
                    <div className="rounded-xl border px-5 py-3.5 mb-4 flex items-center gap-4 relative overflow-hidden"
                      style={{ borderColor:'rgba(245,158,11,0.3)', background:'rgba(245,158,11,0.06)', animation:'lbPulse 3s ease-in-out infinite' }}>
                      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background:'linear-gradient(to bottom,transparent,#f59e0b,transparent)' }} />
                      <div className="w-10 flex-shrink-0 text-center">
                        <span className="text-sm font-black text-amber-400">#{data.rank}</span>
                      </div>
                      <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-black flex-shrink-0"
                        style={{ background:'linear-gradient(135deg,#f59e0b,#f97316)', boxShadow:'0 0 12px rgba(245,158,11,0.4)' }}>
                        <User size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-amber-300 truncate">{data.currentUsername}</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">You</span>
                        </div>
                        <p className="text-[10px] text-[#555] mt-0.5">Your current position</p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <Code2 size={10} className="text-amber-400/60" />
                        <span className="text-sm font-black text-amber-400">{data.totalProblemsSolved}</span>
                        <span className="text-[9px] text-[#444]">solved</span>
                      </div>
                    </div>
                  )}

                  {/* ── Full Rankings Table ─────────────────────── */}
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h2 className="text-[10px] font-semibold uppercase tracking-widest text-[#2e2e2e]">
                      {search ? 'Search Results' : 'Full Rankings'}
                    </h2>
                    <span className="text-[10px] text-[#2a2a2a]">
                      {filteredList.length}{search ? ` of ${rawList.length}` : ''} coder{filteredList.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Column labels */}
                  <div className="flex items-center gap-4 px-5 mb-2 text-[9px] font-semibold uppercase tracking-widest text-[#2a2a2a]">
                    <span className="w-10">Rank</span>
                    <span className="w-9" />
                    <span className="flex-1">Coder</span>
                    <span className="w-28 text-right">Problems Solved</span>
                  </div>

                  {filteredList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <Search size={28} className="text-[#2a2a2a]" />
                      <p className="text-sm text-[#353535]">No coders match "<span className="text-[#555]">{search}</span>"</p>
                      <button onClick={() => setSearch('')}
                        className="text-xs text-amber-400/60 hover:text-amber-400 transition-colors cursor-pointer">
                        Clear filter
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5 pb-10">
                      {filteredList.map((user, i) => (
                        <LeaderRow
                          key={`${user.rank}-${user.name}`}
                          user={user}
                          index={i}
                          isCurrent={user.name === data.currentUsername}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
