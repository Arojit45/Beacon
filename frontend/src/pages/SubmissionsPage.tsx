import { useState, useEffect, useRef, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { MOCK_SUBMISSIONS, TOPIC_STATS } from '@/features/submissions/data/mockSubmissions';
import type { Submission } from '@/features/submissions/data/mockSubmissions';
import {
  CheckCircle2, XCircle, Clock, AlertTriangle, Cpu,
  ChevronRight, Search, SlidersHorizontal,
  Zap, Code2, CalendarDays,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─────────────────────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────────────────────── */
function timeAgo(date: Date): string {
  const sec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return `${Math.floor(day / 30)}mo ago`;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const STATUS_META: Record<Submission['status'], { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  'Accepted': { label: 'Accepted', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: <CheckCircle2 size={14} /> },
  'Wrong Answer': { label: 'Wrong Ans', color: 'text-red-400', bg: 'bg-red-500/10', icon: <XCircle size={14} /> },
  'Time Limit Exceeded': { label: 'TLE', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: <Clock size={14} /> },
  'Runtime Error': { label: 'Runtime Err', color: 'text-orange-400', bg: 'bg-orange-500/10', icon: <AlertTriangle size={14} /> },
  'Compilation Error': { label: 'Compile Err', color: 'text-purple-400', bg: 'bg-purple-500/10', icon: <Cpu size={14} /> },
};

const DIFF_COLOR: Record<string, string> = {
  Easy: 'text-emerald-400',
  Medium: 'text-amber-400',
  Hard: 'text-red-400',
};

/* ─────────────────────────────────────────────────────────────────────────────
   GALAXY DATA
   Topics arranged on 3 orbital rings around the central Beacon.
   Inner = most solved, outer = less solved.
───────────────────────────────────────────────────────────────────────────── */
const ORBIT_RADII_PX = [72, 118, 158];

// DSA edges (topic relationships)
const DSA_EDGES: [string, string][] = [
  ['Array', 'Hash Table'],
  ['Array', 'Two Pointers'],
  ['Array', 'Binary Search'],
  ['Array', 'Dynamic Programming'],
  ['String', 'Hash Table'],
  ['String', 'Two Pointers'],
  ['Linked List', 'Stack'],
  ['Linked List', 'Heap'],
  ['Dynamic Programming', 'Backtracking'],
  ['Graph', 'Heap'],
  ['Math', 'Array'],
  ['Binary Search', 'Dynamic Programming'],
];

interface GalaxyNode {
  topic: string; color: string; emoji: string;
  solved: number; total: number;
  easy: number; medium: number; hard: number;
  orbitIndex: number;    // 0 | 1 | 2
  angleOffset: number;   // initial angle in radians
  radius: number;        // node visual radius
}

function buildGalaxyNodes(): GalaxyNode[] {
  const sorted = [...TOPIC_STATS].sort((a, b) => b.solved - a.solved);
  // Distribute into 3 rings
  const rings = [
    sorted.slice(0, 3),
    sorted.slice(3, 7),
    sorted.slice(7),
  ];
  const nodes: GalaxyNode[] = [];
  rings.forEach((ring, orbitIndex) => {
    ring.forEach((s, i) => {
      const spread = (2 * Math.PI) / ring.length;
      nodes.push({
        ...s,
        orbitIndex,
        angleOffset: i * spread + orbitIndex * 0.4,
        radius: Math.max(12, Math.min(20, 10 + s.solved * 3)),
      });
    });
  });
  return nodes;
}

const GALAXY_NODES = buildGalaxyNodes();

/* ─────────────────────────────────────────────────────────────────────────────
   CANVAS GALAXY COMPONENT
───────────────────────────────────────────────────────────────────────────── */
interface GalaxyProps {
  focusTopic: string | null;
  onFocus: (t: string | null) => void;
}

function DSAGalaxy({ focusTopic, onFocus }: GalaxyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const focusRef = useRef(focusTopic);
  const hoverRef = useRef<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  useEffect(() => { focusRef.current = focusTopic; }, [focusTopic]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    const cx = W / 2;
    const cy = H / 2;

    // ── Stars ──
    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.3 + 0.15,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.025 + 0.007,
    }));

    // ── Shooting star state ──
    interface ShootingStar { x: number; y: number; dx: number; dy: number; life: number; max: number }
    let shoot: ShootingStar | null = null;

    // ── Particles ──
    interface Particle { fi: number; ti: number; t: number; speed: number }
    const particles: Particle[] = [];
    DSA_EDGES.forEach(([from, to]) => {
      const fi = GALAXY_NODES.findIndex(n => n.topic === from);
      const ti = GALAXY_NODES.findIndex(n => n.topic === to);
      if (fi < 0 || ti < 0) return;
      particles.push({ fi, ti, t: Math.random(), speed: 0.0025 + Math.random() * 0.0025 });
      if (Math.random() > 0.4) {
        particles.push({ fi: ti, ti: fi, t: Math.random(), speed: 0.002 + Math.random() * 0.002 });
      }
    });

    // ── Burst ripple state ──
    let burstR = 0;
    let burstAlpha = 0;
    let burstX = cx, burstY = cy, burstColor = '#fbbf24';

    const getNodePos = (node: GalaxyNode, f: number) => {
      // Each ring rotates at a different speed
      const orbitSpeed = [0.0012, 0.0007, 0.0004][node.orbitIndex];
      const angle = node.angleOffset + f * orbitSpeed;
      const orbitR = ORBIT_RADII_PX[node.orbitIndex];
      return {
        x: cx + orbitR * Math.cos(angle),
        y: cy + orbitR * Math.sin(angle),
      };
    };

    const draw = () => {
      frameRef.current++;
      const f = frameRef.current;
      const focus = focusRef.current;

      ctx.clearRect(0, 0, W, H);

      // 1. Background
      ctx.fillStyle = '#020208';
      ctx.fillRect(0, 0, W, H);

      // 2. Nebula blobs (3 coloured glows)
      [
        { x: W * 0.18, y: H * 0.22, r: W * 0.38, c: '#0d2048' },
        { x: W * 0.82, y: H * 0.70, r: W * 0.30, c: '#1e0d40' },
        { x: W * 0.50, y: H * 0.88, r: W * 0.22, c: '#082828' },
      ].forEach(n => {
        const drift = Math.sin(f * 0.004 + n.x) * 6;
        const g = ctx.createRadialGradient(n.x + drift, n.y, 0, n.x + drift, n.y, n.r);
        g.addColorStop(0, n.c + '30');
        g.addColorStop(0.6, n.c + '10');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x + drift, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Twinkling stars
      stars.forEach(s => {
        const op = 0.15 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase + f * s.speed));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${op.toFixed(3)})`;
        ctx.fill();
      });

      // 4. Shooting star
      if (!shoot && Math.random() < 0.0025) {
        shoot = {
          x: Math.random() * W, y: 0,
          dx: (Math.random() - 0.5) * 3, dy: 2.5 + Math.random() * 3,
          life: 0, max: 45 + Math.random() * 25,
        };
      }
      if (shoot) {
        const p = shoot.life / shoot.max;
        const op = p < 0.4 ? p / 0.4 : (1 - p) / 0.6;
        const tail = 14;
        const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.dx * tail, shoot.y - shoot.dy * tail);
        g.addColorStop(0, `rgba(255,255,220,${(op * 0.9).toFixed(2)})`);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(shoot.x - shoot.dx * tail, shoot.y - shoot.dy * tail);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        shoot.x += shoot.dx; shoot.y += shoot.dy; shoot.life++;
        if (shoot.life >= shoot.max || shoot.y > H) shoot = null;
      }

      // 5. Orbit rings
      ORBIT_RADII_PX.forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = focus
          ? 'rgba(255,255,255,0.04)'
          : `rgba(255,255,255,${0.04 + i * 0.01})`;
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // 6. Compute all node positions
      const positions = GALAXY_NODES.map(n => ({ ...getNodePos(n, f), node: n }));

      // 7. DSA edges
      DSA_EDGES.forEach(([from, to]) => {
        const fp = positions.find(p => p.node.topic === from);
        const tp = positions.find(p => p.node.topic === to);
        if (!fp || !tp) return;
        const active = focus && (focus === from || focus === to);
        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        ctx.lineTo(tp.x, tp.y);
        ctx.strokeStyle = active
          ? 'rgba(251,191,36,0.30)'
          : 'rgba(255,255,255,0.045)';
        ctx.lineWidth = active ? 1.2 : 0.6;
        ctx.setLineDash([2, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // 8. Particles flowing along edges
      particles.forEach(p => {
        p.t = (p.t + p.speed) % 1;
        const fp = positions[p.fi];
        const tp = positions[p.ti];
        if (!fp || !tp) return;
        const px = fp.x + (tp.x - fp.x) * p.t;
        const py = fp.y + (tp.y - fp.y) * p.t;
        const isFocused = focus && (focus === fp.node.topic || focus === tp.node.topic);
        const g2 = ctx.createRadialGradient(px, py, 0, px, py, 3.5);
        g2.addColorStop(0, isFocused ? 'rgba(251,191,36,0.95)' : 'rgba(140,220,255,0.80)');
        g2.addColorStop(1, 'transparent');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 9. Central beacon pulses
      for (let ring = 0; ring < 3; ring++) {
        const rt = ((f * 0.012) + ring / 3) % 1;
        const rr = rt * 40;
        const ro = (1 - rt) * 0.35;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251,191,36,${ro.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 10. Topic planet nodes
      positions.forEach(({ x, y, node }) => {
        const isFocused = focus === node.topic;
        const isHovered = hoverRef.current === node.topic;
        const isDimmed = !!focus && !isFocused;
        const r = node.radius;
        const pct = Math.min(1, node.solved / node.total);

        // Glow halo
        const haloR = r + (isFocused ? 18 : isHovered ? 10 : 5);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
        halo.addColorStop(0, hexToRgba(node.color, isDimmed ? 0.04 : isFocused ? 0.4 : 0.15));
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Planet body
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = isDimmed ? '#0a0a12' : '#10101e';
        ctx.fill();
        ctx.strokeStyle = hexToRgba(node.color, isDimmed ? 0.15 : 0.75);
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Progress arc (solved / total)
        if (pct > 0 && !isDimmed) {
          ctx.beginPath();
          ctx.arc(x, y, r + 2.5, -Math.PI / 2, -Math.PI / 2 + pct * 2 * Math.PI);
          ctx.strokeStyle = node.color;
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.lineCap = 'butt';
        }

        // Emoji
        ctx.globalAlpha = isDimmed ? 0.18 : 1;
        ctx.font = `${r <= 12 ? 9 : 12}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(node.emoji, x, y + 0.5);
        ctx.globalAlpha = 1;

        // Label (on hover or focus)
        if ((isHovered || isFocused) && !isDimmed) {
          const label = node.topic;
          const solved = `${node.solved}/${node.total}`;
          ctx.font = 'bold 8.5px system-ui, sans-serif';
          const tw = ctx.measureText(label).width;
          const lx = x;
          const ly = y + r + 7;
          // pill bg
          ctx.fillStyle = 'rgba(8,8,18,0.88)';
          ctx.beginPath();
          (ctx as any).roundRect(lx - tw / 2 - 5, ly - 1.5, tw + 10, 24, 4);
          ctx.fill();
          // topic name
          ctx.fillStyle = node.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(label, lx, ly + 1);
          // solved
          ctx.font = '7.5px system-ui, sans-serif';
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillText(solved + ' solved', lx, ly + 13);
        }
      });

      // 11. Central Beacon node
      const bgr = 20;
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bgr + 16);
      bg.addColorStop(0, 'rgba(251,191,36,0.25)');
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, bgr + 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, bgr, 0, Math.PI * 2);
      ctx.fillStyle = '#0c0c1a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,0.55)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // 12. Burst ripple
      if (burstAlpha > 0) {
        ctx.beginPath();
        ctx.arc(burstX, burstY, burstR, 0, Math.PI * 2);
        ctx.strokeStyle = burstColor.replace(')', `,${burstAlpha.toFixed(2)})`).replace('rgb', 'rgba');
        ctx.lineWidth = 2;
        ctx.stroke();
        burstR += 3;
        burstAlpha = Math.max(0, burstAlpha - 0.04);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getHit = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = canvas.offsetWidth / 2;
    const cy = canvas.offsetHeight / 2;
    // Check each node using the exact same calculation as drawing
    for (const node of GALAXY_NODES) {
      const orbitSpeed = [0.0012, 0.0007, 0.0004][node.orbitIndex];
      const exactAngle = node.angleOffset + (frameRef.current * orbitSpeed);
      const orbitR = ORBIT_RADII_PX[node.orbitIndex];
      const nx = cx + orbitR * Math.cos(exactAngle);
      const ny = cy + orbitR * Math.sin(exactAngle);
      const dist = Math.hypot(mx - nx, my - ny);
      if (dist < node.radius + 8) return node.topic;
    }
    return null;
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = getHit(e);
    onFocus(focusRef.current === hit ? null : hit);
  }, [getHit, onFocus]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = getHit(e);
    if (hit !== hoverRef.current) {
      hoverRef.current = hit;
      setHoveredLabel(hit);
      if (canvasRef.current) {
        canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
      }
    }
  }, [getHit]);

  return (
    <div className="relative w-full">
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height: 420, display: 'block' }}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { hoverRef.current = null; setHoveredLabel(null); }}
      />
      {/* floating hint */}
      {!hoveredLabel && (
        <p className="absolute bottom-2 left-0 right-0 text-center text-[10px] text-[#333] pointer-events-none">
          Click a planet to filter submissions
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────────────────────── */
type StatusFilter = 'All' | Submission['status'];

export function SubmissionsPage() {
  const [focusTopic, setFocusTopic] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [langFilter, setLangFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const totalAccepted = MOCK_SUBMISSIONS.filter(s => s.status === 'Accepted').length;
  const totalSubs = MOCK_SUBMISSIONS.length;
  const acceptRate = Math.round((totalAccepted / totalSubs) * 100);
  const languages = ['All', ...Array.from(new Set(MOCK_SUBMISSIONS.map(s => s.language)))];

  const filtered = MOCK_SUBMISSIONS.filter(s => {
    const matchTopic = !focusTopic || s.topic === focusTopic;
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchLang = langFilter === 'All' || s.language === langFilter;
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase());
    return matchTopic && matchStatus && matchLang && matchSearch;
  });

  useEffect(() => {
    setPage(1);
  }, [focusTopic, statusFilter, langFilter, search]);

  const itemsPerPage = 50;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentSubmissions = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader showSearch={false} />

        <main className="flex-1 min-h-0 overflow-y-auto">

          {/* ── BODY ─────────────────────────────────────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px]">

            {/* LEFT: Submission list */}
            <div className="border-r border-[#141414] flex flex-col min-h-0">

              {/* Filter bar */}
              <div className="sticky top-0 z-20 bg-[#0a0a0a]/95 backdrop-blur px-6 py-3 border-b border-[#141414] flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#1f1f1f] bg-[#0f0f0f] flex-1 min-w-[160px] max-w-[240px]">
                  <Search size={13} className="text-[#555]" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search…"
                    className="bg-transparent text-sm text-[#ddd] placeholder:text-[#444] outline-none flex-1"
                  />
                </div>

                {/* Status pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['All', 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'] as StatusFilter[]).map(s => {
                    const meta = s !== 'All' ? STATUS_META[s] : null;
                    return (
                      <button key={s} onClick={() => setStatusFilter(s)}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border',
                          statusFilter === s
                            ? meta ? `${meta.color} ${meta.bg} border-transparent` : 'text-white bg-white/10 border-transparent'
                            : 'text-[#555] border-[#1f1f1f] hover:border-[#333] hover:text-[#aaa]',
                        )}
                      >
                        {s === 'All' ? 'All' : STATUS_META[s].label}
                      </button>
                    );
                  })}
                </div>

                {/* Lang + focus chip */}
                <div className="flex items-center gap-2 ml-auto">
                  {focusTopic && (
                    <button onClick={() => setFocusTopic(null)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[11px] font-semibold cursor-pointer hover:bg-amber-500/20 transition-colors"
                    >
                      {focusTopic} <XCircle size={10} />
                    </button>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Code2 size={12} className="text-[#555]" />
                    <select value={langFilter} onChange={e => setLangFilter(e.target.value)}
                      className="bg-[#0f0f0f] text-[#aaa] text-xs border border-[#1f1f1f] rounded-lg px-2 py-1.5 outline-none cursor-pointer"
                    >
                      {languages.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Count */}
              <div className="px-6 py-2 text-[11px] text-[#3a3a3a] border-b border-[#0f0f0f]">
                {filtered.length} submission{filtered.length !== 1 ? 's' : ''}
              </div>

              {/* List */}
              <div className="divide-y divide-[#0f0f0f]">
                {filtered.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#2a2a2a]">
                    <BeaconLogo size={40} variant="white" showRings={false} glow="none" />
                    <p className="text-sm">No submissions found</p>
                  </div>
                )}
                {currentSubmissions.map(sub => {
                  const meta = STATUS_META[sub.status];
                  return (
                    <div key={sub.id}
                      className="group flex items-center gap-4 px-6 py-3.5 hover:bg-white/[0.015] transition-colors cursor-pointer"
                    >
                      {/* Status icon */}
                      <div className={cn('flex-shrink-0 rounded-full p-1.5', meta.bg, meta.color)}>
                        {meta.icon}
                      </div>

                      {/* Title + meta */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-[#ccc] truncate group-hover:text-white transition-colors">
                            {sub.title}
                          </span>
                          <span className={cn('text-[10px] font-bold flex-shrink-0', DIFF_COLOR[sub.difficulty])}>
                            {sub.difficulty}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 text-[11px] text-[#3a3a3a]">
                          <button
                            onClick={e => { e.stopPropagation(); setFocusTopic(sub.topic); }}
                            className="hover:text-amber-400 transition-colors"
                          >
                            {sub.topic}
                          </button>
                          <span>·</span>
                          <span>{sub.language}</span>
                          {sub.runtime !== '—' && (
                            <>
                              <span>·</span>
                              <span className="flex items-center gap-0.5">
                                <Zap size={9} className="text-amber-500" />{sub.runtime}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Status + time */}
                      <div className="flex-shrink-0 text-right">
                        <div className={cn('text-xs font-semibold', meta.color)}>{meta.label}</div>
                        <div className="text-[11px] text-[#333] mt-0.5 flex items-center gap-1 justify-end">
                          <CalendarDays size={9} />{timeAgo(sub.submittedAt)}
                        </div>
                      </div>

                      <ChevronRight size={13} className="text-[#2a2a2a] group-hover:text-[#555] flex-shrink-0 transition-colors" />
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 0 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#0f0f0f]">
                  <div className="text-[11px] text-[#555]">
                    Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, filtered.length)} of {filtered.length} entries
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#1f1f1f] hover:bg-[#1a1a1a] disabled:opacity-30 disabled:pointer-events-none transition-colors text-[#aaa]"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#1f1f1f] hover:bg-[#1a1a1a] disabled:opacity-30 disabled:pointer-events-none transition-colors text-[#aaa]"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: DSA Galaxy panel */}
            <div className="hidden xl:flex flex-col bg-[#060610]">
              {/* Panel header */}
              <div className="px-5 py-4 border-b border-[#141414]">
                <div className="flex items-center gap-2 mb-0.5">
                  <SlidersHorizontal size={12} className="text-amber-500" />
                  <h2 className="text-sm font-bold text-[#eee]">DSA Galaxy</h2>
                </div>
                <p className="text-[10px] text-[#333] leading-relaxed">
                  Each planet = a topic · size = solve count · orbiting the Beacon · click to filter
                </p>
              </div>

              {/* Galaxy canvas */}
              <DSAGalaxy focusTopic={focusTopic} onFocus={setFocusTopic} />

              {/* Topic legend */}
              <div className="flex-1 overflow-y-auto px-4 py-3 border-t border-[#141414]">
                <p className="text-[9px] text-[#333] font-bold uppercase tracking-widest mb-2.5">
                  Topic Breakdown
                </p>
                <div className="flex flex-col gap-1.5">
                  {TOPIC_STATS.map(t => (
                    <button key={t.topic} onClick={() => setFocusTopic(focusTopic === t.topic ? null : t.topic)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer w-full',
                        focusTopic === t.topic
                          ? 'border-amber-500/25 bg-amber-500/5'
                          : 'border-[#111] hover:border-[#222] hover:bg-white/[0.015]',
                      )}
                    >
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                      <span className="text-xs font-medium text-[#888] flex-1 truncate">{t.topic}</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-16 h-1 bg-[#111] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{
                            width: `${Math.min(100, (t.solved / t.total) * 100)}%`,
                            backgroundColor: t.color,
                          }} />
                        </div>
                        <span className="text-[9px] text-[#333] w-8 text-right">{t.solved}/{t.total}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}


