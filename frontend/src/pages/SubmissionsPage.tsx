import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import type { MySubmissionDto, MySubmissionStatus } from '@/features/submissions/api/submissionsApi';
import { fetchMySubmissions } from '@/features/submissions/api/submissionsApi';
import {
  CheckCircle2, XCircle, Clock, AlertTriangle, Cpu,
  ChevronRight, SlidersHorizontal,
  Zap, Code2, CalendarDays, Loader2, RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────────────────────── */
const PAGE_LIMIT = 10; // items per API page

/* ─────────────────────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────────────────────── */
function daysAgoLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  const mo = Math.floor(days / 30);
  return `${mo}mo ago`;
}

function hexToRgba(hex: string, alpha: number): string {
  if (!hex) return `rgba(136, 136, 136, ${alpha})`;
  let h = hex.trim();
  if (h.startsWith('rgba') || h.startsWith('rgb')) {
    return h;
  }
  if (h.startsWith('#')) {
    h = h.slice(1);
  }
  // Expand 3-digit hex (e.g. "888" -> "888888")
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (h.length >= 6) {
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r},${g},${b},${alpha})`;
    }
  }
  return `rgba(136, 136, 136, ${alpha})`;
}


// Normalise backend status → display config
type DisplayStatus = 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error' | 'Compilation Error' | 'Pending' | 'Other';

function toDisplayStatus(s: MySubmissionStatus): DisplayStatus {
  const map: Record<MySubmissionStatus, DisplayStatus> = {
    ACCEPTED:              'Accepted',
    PENDING:               'Pending',
    REJECTED:              'Wrong Answer',
    WRONG_ANSWER:          'Wrong Answer',
    COMPILATION_ERROR:     'Compilation Error',
    RUNTIME_ERROR:         'Runtime Error',
    TIME_LIMIT_EXCEEDED:   'Time Limit Exceeded',
    MEMORY_LIMIT_EXCEEDED: 'Other',
    INTERNAL_ERROR:        'Other',
  };
  return map[s] ?? 'Other';
}

function toDisplayDifficulty(d: string): 'Easy' | 'Medium' | 'Hard' {
  const m: Record<string, 'Easy' | 'Medium' | 'Hard'> = {
    EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard',
  };
  return m[d] ?? 'Easy';
}

const STATUS_META: Record<DisplayStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  'Accepted':            { label: 'Accepted',    color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: <CheckCircle2 size={14} /> },
  'Wrong Answer':        { label: 'Wrong Ans',   color: 'text-red-400',     bg: 'bg-red-500/10',     icon: <XCircle size={14} /> },
  'Time Limit Exceeded': { label: 'TLE',         color: 'text-amber-400',   bg: 'bg-amber-500/10',   icon: <Clock size={14} /> },
  'Runtime Error':       { label: 'Runtime Err', color: 'text-orange-400',  bg: 'bg-orange-500/10',  icon: <AlertTriangle size={14} /> },
  'Compilation Error':   { label: 'Compile Err', color: 'text-purple-400',  bg: 'bg-purple-500/10',  icon: <Cpu size={14} /> },
  'Pending':             { label: 'Pending',     color: 'text-[#888]',      bg: 'bg-white/5',        icon: <Clock size={14} /> },
  'Other':               { label: 'Other',       color: 'text-[#888]',      bg: 'bg-white/5',        icon: <Cpu size={14} /> },
};

const DIFF_COLOR: Record<string, string> = {
  Easy:   'text-emerald-400',
  Medium: 'text-amber-400',
  Hard:   'text-red-400',
};

/* ─────────────────────────────────────────────────────────────────────────────
   TOPIC / GALAXY CONFIG
───────────────────────────────────────────────────────────────────────────── */
const topicColors: Record<string, string> = {
  'Array':               '#22c55e',
  'String':              '#3b82f6',
  'Hash Table':          '#8b5cf6',
  'Hashmap':             '#8b5cf6',
  'Dynamic Programming': '#f59e0b',
  'DP':                  '#f59e0b',
  'Binary Search':       '#06b6d4',
  'Two Pointers':        '#ec4899',
  'Two Pointer':         '#ec4899',
  'Linked List':         '#f97316',
  'Stack':               '#84cc16',
  'Stacks':              '#84cc16',
  'Heap':                '#a855f7',
  'Backtracking':        '#14b8a6',
  'Math':                '#fb923c',
  'Graph':               '#6366f1',
  'Graphs':              '#6366f1',
  'Tree':                '#10b981',
  'Trees':               '#10b981',
  'Binary Tree':         '#10b981',
  'Binary Trees':        '#10b981',
  'Sliding Window':      '#f43f5e',
  'Greedy':              '#eab308',
  'Bit Manipulation':    '#8b5cf6',
  'Recursion':           '#ec4899',
};

const topicEmojis: Record<string, string> = {
  'Array': '⚡', 'String': '🔤', 'Hash Table': '#️⃣', 'Hashmap': '#️⃣',
  'Dynamic Programming': '🧬', 'DP': '🧬', 'Binary Search': '🔭',
  'Two Pointers': '👆', 'Two Pointer': '👆',
  'Linked List': '🔗', 'Stack': '📚', 'Stacks': '📚', 'Heap': '🏔',
  'Backtracking': '🔄', 'Math': '∑', 'Graph': '🕸', 'Graphs': '🕸',
  'Tree': '🌲', 'Trees': '🌲', 'Binary Tree': '🌲', 'Binary Trees': '🌲',
  'Sliding Window': '🪟', 'Greedy': '🪙', 'Bit Manipulation': '⚙️', 'Recursion': '🌀',
};

const TOPIC_PALETTE = ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#06b6d4', '#ec4899', '#f97316', '#84cc16', '#a855f7', '#14b8a6', '#6366f1', '#10b981'];

function getTopicColor(topic: string): string {
  if (!topic) return '#888888';
  if (topicColors[topic]) return topicColors[topic];
  const normalized = topic.trim().toLowerCase().replace(/s$/, '');
  for (const [key, color] of Object.entries(topicColors)) {
    if (key.toLowerCase().replace(/s$/, '') === normalized) return color;
  }
  let hash = 0;
  for (let i = 0; i < topic.length; i++) hash = topic.charCodeAt(i) + ((hash << 5) - hash);
  return TOPIC_PALETTE[Math.abs(hash) % TOPIC_PALETTE.length];
}

function getTopicEmoji(topic: string): string {
  if (!topic) return '•';
  if (topicEmojis[topic]) return topicEmojis[topic];
  const normalized = topic.trim().toLowerCase().replace(/s$/, '');
  for (const [key, emoji] of Object.entries(topicEmojis)) {
    if (key.toLowerCase().replace(/s$/, '') === normalized) return emoji;
  }
  return '🪐';
}

const totalTopicMap: Record<string, number> = {
  'Array': 20, 'String': 18, 'Hash Table': 12, 'Dynamic Programming': 15,
  'Binary Search': 10, 'Two Pointers': 8, 'Two Pointer': 8, 'Linked List': 10, 'Stack': 8,
  'Heap': 6, 'Backtracking': 7, 'Math': 12, 'Graph': 14,
};

interface TopicStat {
  topic: string; color: string; emoji: string;
  solved: number; total: number;
  easy: number; medium: number; hard: number;
}

function buildTopicStats(subs: MySubmissionDto[]): TopicStat[] {
  const byTopic: Record<string, { solved: number; easy: number; medium: number; hard: number }> = {};
  subs.filter(s => s.status === 'ACCEPTED').forEach(s => {
    const t = s.problemTopic || 'General';
    if (!byTopic[t]) byTopic[t] = { solved: 0, easy: 0, medium: 0, hard: 0 };
    byTopic[t].solved++;
    const d = toDisplayDifficulty(s.difficulty);
    if (d === 'Easy')   byTopic[t].easy++;
    if (d === 'Medium') byTopic[t].medium++;
    if (d === 'Hard')   byTopic[t].hard++;
  });
  // Also include topics that appear but have 0 accepted (solved=0) so galaxy shows them dimly
  subs.forEach(s => {
    const t = s.problemTopic || 'General';
    if (!byTopic[t]) byTopic[t] = { solved: 0, easy: 0, medium: 0, hard: 0 };
  });
  return Object.entries(byTopic).map(([topic, v]) => ({
    topic,
    solved: v.solved,
    total: totalTopicMap[topic] ?? 10,
    easy: v.easy, medium: v.medium, hard: v.hard,
    color: getTopicColor(topic),
    emoji: getTopicEmoji(topic),
  })).sort((a, b) => b.solved - a.solved);
}


/* ─────────────────────────────────────────────────────────────────────────────
   DSA GALAXY CANVAS
───────────────────────────────────────────────────────────────────────────── */
const ORBIT_RADII_PX = [72, 118, 158];

const DSA_EDGES: [string, string][] = [
  ['Array', 'Hash Table'], ['Array', 'Two Pointers'], ['Array', 'Binary Search'],
  ['Array', 'Dynamic Programming'], ['String', 'Hash Table'], ['String', 'Two Pointers'],
  ['Linked List', 'Stack'], ['Linked List', 'Heap'], ['Dynamic Programming', 'Backtracking'],
  ['Graph', 'Heap'], ['Math', 'Array'], ['Binary Search', 'Dynamic Programming'],
];

interface GalaxyNode extends TopicStat {
  orbitIndex: number; angleOffset: number; radius: number;
}

function buildGalaxyNodes(stats: TopicStat[]): GalaxyNode[] {
  const sorted = [...stats].sort((a, b) => b.solved - a.solved);
  const rings = [sorted.slice(0, 3), sorted.slice(3, 7), sorted.slice(7)];
  const nodes: GalaxyNode[] = [];
  rings.forEach((ring, orbitIndex) => {
    ring.forEach((s, i) => {
      const spread = (2 * Math.PI) / Math.max(ring.length, 1);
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

interface GalaxyProps { focusTopic: string | null; onFocus: (t: string | null) => void; nodes: GalaxyNode[]; }

function DSAGalaxy({ focusTopic, onFocus, nodes }: GalaxyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const focusRef = useRef(focusTopic);
  const hoverRef = useRef<string | null>(null);
  const nodesRef = useRef(nodes);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  useEffect(() => { focusRef.current = focusTopic; }, [focusTopic]);
  useEffect(() => { nodesRef.current = nodes; }, [nodes]);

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
    const cx = W / 2, cy = H / 2;

    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.3 + 0.15,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.025 + 0.007,
    }));

    interface ShootingStar { x: number; y: number; dx: number; dy: number; life: number; max: number }
    let shoot: ShootingStar | null = null;

    interface Particle { fi: number; ti: number; t: number; speed: number }
    const particles: Particle[] = [];
    DSA_EDGES.forEach(([from, to]) => {
      const curNodes = nodesRef.current;
      const fi = curNodes.findIndex(n => n.topic === from);
      const ti = curNodes.findIndex(n => n.topic === to);
      if (fi < 0 || ti < 0) return;
      particles.push({ fi, ti, t: Math.random(), speed: 0.0025 + Math.random() * 0.0025 });
      if (Math.random() > 0.4) particles.push({ fi: ti, ti: fi, t: Math.random(), speed: 0.002 + Math.random() * 0.002 });
    });

    let burstR = 0, burstAlpha = 0, burstX = cx, burstY = cy, burstColor = '#fbbf24';

    const getNodePos = (node: GalaxyNode, f: number) => {
      const orbitSpeed = [0.0012, 0.0007, 0.0004][node.orbitIndex];
      const angle = node.angleOffset + f * orbitSpeed;
      const orbitR = ORBIT_RADII_PX[node.orbitIndex];
      return { x: cx + orbitR * Math.cos(angle), y: cy + orbitR * Math.sin(angle) };
    };

    const draw = () => {
      try {
        frameRef.current++;
        const f = frameRef.current;
        const focus = focusRef.current;
        const curNodes = nodesRef.current;
        ctx.clearRect(0, 0, W, H);

        ctx.fillStyle = '#020208'; ctx.fillRect(0, 0, W, H);
        [{ x: W * 0.18, y: H * 0.22, r: W * 0.38, c: '#0d2048' }, { x: W * 0.82, y: H * 0.70, r: W * 0.30, c: '#1e0d40' }, { x: W * 0.50, y: H * 0.88, r: W * 0.22, c: '#082828' }].forEach(n => {
          const drift = Math.sin(f * 0.004 + n.x) * 6;
          const g = ctx.createRadialGradient(n.x + drift, n.y, 0, n.x + drift, n.y, n.r);
          g.addColorStop(0, n.c + '30'); g.addColorStop(0.6, n.c + '10'); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x + drift, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        });

        stars.forEach(s => {
          const op = 0.15 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase + f * s.speed));
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${op.toFixed(3)})`; ctx.fill();
        });

        if (!shoot && Math.random() < 0.0025) shoot = { x: Math.random() * W, y: 0, dx: (Math.random() - 0.5) * 3, dy: 2.5 + Math.random() * 3, life: 0, max: 45 + Math.random() * 25 };
        if (shoot) {
          const p = shoot.life / shoot.max;
          const op = p < 0.4 ? p / 0.4 : (1 - p) / 0.6;
          const tail = 14;
          const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.dx * tail, shoot.y - shoot.dy * tail);
          g.addColorStop(0, `rgba(255,255,220,${(op * 0.9).toFixed(2)})`); g.addColorStop(1, 'transparent');
          ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.dx * tail, shoot.y - shoot.dy * tail);
          ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.stroke();
          shoot.x += shoot.dx; shoot.y += shoot.dy; shoot.life++;
          if (shoot.life >= shoot.max || shoot.y > H) shoot = null;
        }

        ORBIT_RADII_PX.forEach((r, i) => {
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = focus ? 'rgba(255,255,255,0.04)' : `rgba(255,255,255,${0.04 + i * 0.01})`;
          ctx.lineWidth = 0.8; ctx.setLineDash([3, 8]); ctx.stroke(); ctx.setLineDash([]);
        });

        const positions = curNodes.map(n => ({ ...getNodePos(n, f), node: n }));

        DSA_EDGES.forEach(([from, to]) => {
          const fp = positions.find(p => p.node.topic === from);
          const tp = positions.find(p => p.node.topic === to);
          if (!fp || !tp) return;
          const active = focus && (focus === from || focus === to);
          ctx.beginPath(); ctx.moveTo(fp.x, fp.y); ctx.lineTo(tp.x, tp.y);
          ctx.strokeStyle = active ? 'rgba(251,191,36,0.30)' : 'rgba(255,255,255,0.045)';
          ctx.lineWidth = active ? 1.2 : 0.6; ctx.setLineDash([2, 6]); ctx.stroke(); ctx.setLineDash([]);
        });

        particles.forEach(p => {
          p.t = (p.t + p.speed) % 1;
          const fp = positions[p.fi]; const tp = positions[p.ti];
          if (!fp || !tp) return;
          const px = fp.x + (tp.x - fp.x) * p.t; const py = fp.y + (tp.y - fp.y) * p.t;
          const isFocused = focus && (focus === fp.node.topic || focus === tp.node.topic);
          const g2 = ctx.createRadialGradient(px, py, 0, px, py, 3.5);
          g2.addColorStop(0, isFocused ? 'rgba(251,191,36,0.95)' : 'rgba(140,220,255,0.80)'); g2.addColorStop(1, 'transparent');
          ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
        });

        for (let ring = 0; ring < 3; ring++) {
          const rt = ((f * 0.012) + ring / 3) % 1; const rr = rt * 40; const ro = (1 - rt) * 0.35;
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(251,191,36,${ro.toFixed(3)})`; ctx.lineWidth = 1.2; ctx.stroke();
        }

        positions.forEach(({ x, y, node }) => {
          const isFocused = focus === node.topic; const isHovered = hoverRef.current === node.topic;
          const isDimmed = !!focus && !isFocused; const r = node.radius;
          const pct = Math.min(1, node.total > 0 ? node.solved / node.total : 0);
          const haloR = r + (isFocused ? 18 : isHovered ? 10 : 5);
          const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
          halo.addColorStop(0, hexToRgba(node.color, isDimmed ? 0.04 : isFocused ? 0.4 : 0.15)); halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, haloR, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = isDimmed ? '#0a0a12' : '#10101e'; ctx.fill();
          ctx.strokeStyle = hexToRgba(node.color, isDimmed ? 0.15 : 0.75); ctx.lineWidth = 1.5; ctx.stroke();
          if (pct > 0 && !isDimmed) {
            ctx.beginPath(); ctx.arc(x, y, r + 2.5, -Math.PI / 2, -Math.PI / 2 + pct * 2 * Math.PI);
            ctx.strokeStyle = node.color; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
          }
          ctx.globalAlpha = isDimmed ? 0.18 : 1;
          ctx.font = `${r <= 12 ? 9 : 12}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
          ctx.fillText(node.emoji, x, y + 0.5); ctx.globalAlpha = 1;
          if ((isHovered || isFocused) && !isDimmed) {
            const label = node.topic; const solved = `${node.solved}/${node.total}`;
            ctx.font = 'bold 8.5px system-ui, sans-serif';
            const tw = ctx.measureText(label).width; const lx = x; const ly = y + r + 7;
            ctx.fillStyle = 'rgba(8,8,18,0.88)'; ctx.beginPath();
            (ctx as any).roundRect(lx - tw / 2 - 5, ly - 1.5, tw + 10, 24, 4); ctx.fill();
            ctx.fillStyle = node.color; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(label, lx, ly + 1);
            ctx.font = '7.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillText(solved + ' solved', lx, ly + 13);
          }
        });

        const bgr = 20;
        const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bgr + 16);
        bg.addColorStop(0, 'rgba(251,191,36,0.25)'); bg.addColorStop(1, 'transparent');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, bgr + 16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, bgr, 0, Math.PI * 2);
        ctx.fillStyle = '#0c0c1a'; ctx.fill();
        ctx.strokeStyle = 'rgba(251,191,36,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();

        if (burstAlpha > 0) {
          ctx.beginPath(); ctx.arc(burstX, burstY, burstR, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(burstColor, burstAlpha);
          ctx.lineWidth = 2; ctx.stroke();
          burstR += 3; burstAlpha = Math.max(0, burstAlpha - 0.04);
        }
      } catch (err) {
        console.warn('[DSAGalaxy] Draw error:', err);
      } finally {
        animRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getHit = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left; const my = e.clientY - rect.top;
    const cx = canvas.offsetWidth / 2; const cy = canvas.offsetHeight / 2;
    for (const node of nodesRef.current) {
      const orbitSpeed = [0.0012, 0.0007, 0.0004][node.orbitIndex];
      const angle = node.angleOffset + frameRef.current * orbitSpeed;
      const orbitR = ORBIT_RADII_PX[node.orbitIndex];
      const nx = cx + orbitR * Math.cos(angle); const ny = cy + orbitR * Math.sin(angle);
      if (Math.hypot(mx - nx, my - ny) < node.radius + 8) return node.topic;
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
      if (canvasRef.current) canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
    }
  }, [getHit]);

  return (
    <div className="relative w-full">
      <canvas ref={canvasRef} className="w-full" style={{ height: 420, display: 'block' }}
        onClick={handleClick} onMouseMove={handleMouseMove}
        onMouseLeave={() => { hoverRef.current = null; setHoveredLabel(null); }} />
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
type StatusFilter = 'All' | DisplayStatus;

// Page-keyed cache: pageNo -> fetched items
const pageCache = new Map<number, MySubmissionDto[]>();
// Full cache: all loaded items so far (union of all fetched pages)
let allLoadedCache: MySubmissionDto[] = [];

export function SubmissionsPage() {
  const [focusTopic, setFocusTopic] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [langFilter, setLangFilter] = useState('All');
  const [page, setPage] = useState(1);  // UI page (client-side on loaded data)

  // Backend pagination state
  const [apiPage, setApiPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // All data loaded so far from the backend
  const [allSubs, setAllSubs] = useState<MySubmissionDto[]>(allLoadedCache);

  // Fetch a specific API page (uses cache to avoid re-requests)
  const fetchPage = useCallback(async (pageNo: number) => {
    if (pageCache.has(pageNo)) {
      // Already cached — just merge into allSubs if needed
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMySubmissions(pageNo, PAGE_LIMIT);
      pageCache.set(pageNo, data);
      // Merge into global cache (deduplicate by adding new entries)
      const existingCount = allLoadedCache.length;
      allLoadedCache = [...allLoadedCache, ...data];
      setAllSubs([...allLoadedCache]);
      if (data.length < PAGE_LIMIT) setHasMore(false);
      // Only advance apiPage if we successfully loaded
      if (pageNo >= apiPage) setApiPage(pageNo + 1);
      // Suppress unused warning
      void existingCount;
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load submissions');
    } finally {
      setIsLoading(false);
    }
  }, [apiPage]);

  // Initial load
  useEffect(() => {
    // Re-use cache if already loaded during this session
    if (allLoadedCache.length > 0) {
      setAllSubs([...allLoadedCache]);
      return;
    }
    fetchPage(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Client-side filtering from all loaded data ──────────────────────────────
  const filtered = useMemo(() => allSubs.filter(s => {
    const ds = toDisplayStatus(s.status);
    const matchTopic  = !focusTopic || s.problemTopic === focusTopic;
    const matchStatus = statusFilter === 'All' || ds === statusFilter;
    const matchLang   = langFilter === 'All' || s.language === langFilter;
    return matchTopic && matchStatus && matchLang;
  }), [allSubs, focusTopic, statusFilter, langFilter]);

  // Reset to page 1 whenever filters change
  useEffect(() => { setPage(1); }, [focusTopic, statusFilter, langFilter]);

  // Client-side pagination (10 per page) over the filtered data
  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const currentSubs = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // When user hits "Next" and we're on the last client page, fetch more from backend
  const handleNext = () => {
    if (page < totalPages) {
      setPage(p => p + 1);
    } else if (hasMore && !isLoading) {
      // Fetch next backend page first, then advance
      fetchPage(apiPage).then(() => setPage(p => p + 1));
    }
  };

  // ── DSA Galaxy computed from loaded data ────────────────────────────────────
  const topicStats = useMemo(() => buildTopicStats(allSubs), [allSubs]);
  const galaxyNodes = useMemo(() => buildGalaxyNodes(topicStats), [topicStats]);

  // ── Summary stats ──────────────────────────────────────────────────────────
  const totalAccepted = useMemo(() => allSubs.filter(s => s.status === 'ACCEPTED').length, [allSubs]);
  const languages = useMemo(() => ['All', ...Array.from(new Set(allSubs.map(s => s.language)))], [allSubs]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader />

        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px]">

            {/* ── LEFT: Submission list ── */}
            <div className="border-r border-[#141414] flex flex-col min-h-0">

              {/* Filter bar — no search, status pills + lang + topic chip */}
              <div className="sticky top-0 z-20 bg-[#0a0a0a]/95 backdrop-blur px-6 py-3 border-b border-[#141414] flex flex-wrap items-center gap-3">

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
                        {s === 'All' ? 'All' : STATUS_META[s as DisplayStatus].label}
                      </button>
                    );
                  })}
                </div>

                {/* Lang + topic chip */}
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

              {/* Count + accepted rate */}
              <div className="px-6 py-2 text-[11px] text-[#3a3a3a] border-b border-[#0f0f0f] flex items-center gap-3">
                <span>{filtered.length} submission{filtered.length !== 1 ? 's' : ''}</span>
                {allSubs.length > 0 && (
                  <span className="text-[#2a2a2a]">
                    · {totalAccepted} accepted ({Math.round((totalAccepted / allSubs.length) * 100)}%)
                  </span>
                )}
                {isLoading && <Loader2 size={10} className="animate-spin text-amber-500/60 ml-auto" />}
              </div>

              {/* Error */}
              {error && !isLoading && (
                <div className="flex items-center gap-2 px-6 py-3 bg-red-500/5 border-b border-red-500/10">
                  <p className="text-xs text-red-400 flex-1">{error}</p>
                  <button onClick={() => fetchPage(apiPage)}
                    className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 cursor-pointer">
                    <RefreshCw size={10} /> Retry
                  </button>
                </div>
              )}

              {/* List */}
              <div className="divide-y divide-[#0f0f0f]">
                {/* Initial loading skeleton */}
                {isLoading && allSubs.length === 0 && (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 px-6 py-3.5 animate-pulse">
                      <div className="w-8 h-8 rounded-full bg-[#1a1a1a] flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-[#1a1a1a] rounded w-3/5" />
                        <div className="h-2.5 bg-[#141414] rounded w-2/5" />
                      </div>
                      <div className="w-16 h-3 bg-[#1a1a1a] rounded" />
                    </div>
                  ))
                )}

                {!isLoading && allSubs.length === 0 && !error && (
                  <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#2a2a2a]">
                    <BeaconLogo size={40} variant="white" showRings={false} glow="none" />
                    <p className="text-sm">No submissions yet</p>
                  </div>
                )}

                {filtered.length === 0 && allSubs.length > 0 && (
                  <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#2a2a2a]">
                    <BeaconLogo size={40} variant="white" showRings={false} glow="none" />
                    <p className="text-sm">No submissions match the current filter</p>
                  </div>
                )}

                {currentSubs.map((sub, idx) => {
                  const ds = toDisplayStatus(sub.status);
                  const meta = STATUS_META[ds];
                  const diff = toDisplayDifficulty(sub.difficulty);
                  return (
                    <div key={idx}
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
                            {sub.problem_title}
                          </span>
                          <span className={cn('text-[10px] font-bold flex-shrink-0', DIFF_COLOR[diff])}>
                            {diff}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 text-[11px] text-[#3a3a3a]">
                          <button
                            onClick={e => { e.stopPropagation(); setFocusTopic(sub.problemTopic); }}
                            className="hover:text-amber-400 transition-colors"
                          >
                            {sub.problemTopic}
                          </button>
                          <span>·</span>
                          <span>{sub.language}</span>
                          {sub.executionTime > 0 && (
                            <>
                              <span>·</span>
                              <span className="flex items-center gap-0.5">
                                <Zap size={9} className="text-amber-500" />{sub.executionTime}ms
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Status + time */}
                      <div className="flex-shrink-0 text-right">
                        <div className={cn('text-xs font-semibold', meta.color)}>{meta.label}</div>
                        <div className="text-[11px] text-[#333] mt-0.5 flex items-center gap-1 justify-end">
                          <CalendarDays size={9} />{daysAgoLabel(sub.submissionDaysPass)}
                        </div>
                      </div>

                      <ChevronRight size={13} className="text-[#2a2a2a] group-hover:text-[#555] flex-shrink-0 transition-colors" />
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {(filtered.length > 0 || hasMore) && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#0f0f0f]">
                  <div className="text-[11px] text-[#555]">
                    {filtered.length > 0
                      ? `Showing ${(page - 1) * itemsPerPage + 1} to ${Math.min(page * itemsPerPage, filtered.length)} of ${filtered.length} entries`
                      : 'Loading…'
                    }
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
                      onClick={handleNext}
                      disabled={isLoading || (page >= totalPages && !hasMore)}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#1f1f1f] hover:bg-[#1a1a1a] disabled:opacity-30 disabled:pointer-events-none transition-colors text-[#aaa] flex items-center gap-1.5"
                    >
                      {isLoading && page >= totalPages ? <Loader2 size={10} className="animate-spin" /> : null}
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT: DSA Galaxy ── */}
            <div className="hidden xl:flex flex-col bg-[#060610]">
              <div className="px-5 py-4 border-b border-[#141414]">
                <div className="flex items-center gap-2 mb-0.5">
                  <SlidersHorizontal size={12} className="text-amber-500" />
                  <h2 className="text-sm font-bold text-[#eee]">DSA Galaxy</h2>
                </div>
                <p className="text-[10px] text-[#333] leading-relaxed">
                  Each planet = a topic · size = solve count · orbiting the Beacon · click to filter
                </p>
              </div>

              <DSAGalaxy focusTopic={focusTopic} onFocus={setFocusTopic} nodes={galaxyNodes} />

              <div className="flex-1 overflow-y-auto px-4 py-3 border-t border-[#141414]">
                <p className="text-[9px] text-[#333] font-bold uppercase tracking-widest mb-2.5">Topic Breakdown</p>
                <div className="flex flex-col gap-1.5">
                  {topicStats.map(t => (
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
                            width: `${Math.min(100, t.total > 0 ? (t.solved / t.total) * 100 : 0)}%`,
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
