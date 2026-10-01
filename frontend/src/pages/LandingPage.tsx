/**
 * LandingPage v2 — "Cosmic Horizon"
 * Combines the user's mockup design (left-aligned hero, constellation
 * visual, stats strip, features row, platform preview) with the existing
 * cosmic theme (starfield, nebula, AI tutor, verdict system).
 */
import React, {
  useEffect, useRef, useMemo, useState, useCallback, type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2, Zap, Brain, Trophy, Users, LineChart, TrendingUp,
  CheckCircle2, XCircle, Clock, AlertTriangle, Wrench,
  ChevronRight, Sparkles, ArrowRight, Menu, X,
  Globe, Send, MessageCircle, BookOpen, ShieldCheck,
  Lightbulb, Play, Check, Sun, Moon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { MouseCodeTrail } from '@/components/ui/MouseCodeTrail';
import { SkyCanvas } from '@/components/ui/SkyCanvas';
import { cn } from '@/lib/utils';
import '../styles/LandingPage.css';

// ─── Golden-ratio starfield ───────────────────────────────────────────
const PHI = 1.618033988749;
function makeStars(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    x: (i * PHI * 97.308) % 100,
    y: (i * PHI * PHI * 83.247) % 100,
    size: [0.8, 0.8, 1.2, 1.2, 1.6, 2][i % 6],
    delay: (i * 0.618) % 6,
    dur: 2 + (i * PHI) % 4,
    bright: i % 17 === 0,
  }));
}

// ─── Nav / scroll hooks ───────────────────────────────────────────────
function useNavScroll() {
  useEffect(() => {
    const nav = document.querySelector('.lp-nav');
    const handler = () =>
      nav?.classList.toggle('lp-nav--scrolled', window.scrollY > 50);
    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);
}

function useScrollReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('revealed')),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll('.lp-reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

// ─── Animated stat counter ────────────────────────────────────────────
function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const fired = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || fired.current) return;
      fired.current = true;
      const dur = 1800;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        setN(Math.floor(ease * target));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [target]);
  return (
    <span ref={ref} className="lp-stat-value">
      {n.toLocaleString()}<span style={{ fontSize: '0.7em' }}>{suffix}</span>
    </span>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────
const STATS = [
  { value: 10000, suffix: '+', label: 'Active Students' },
  { value: 500, suffix: '+', label: 'Problems' },
  { value: 1000, suffix: '+', label: 'Playgroups' },
  { value: 50, suffix: '+', label: 'Contests' },
  { value: 98, suffix: '%', label: 'Would Recommend' },
];

const NAV_LINKS = [
  { label: 'Problems', path: '/dashboard' },
  { label: 'Playground', path: '/codespace' },
  { label: 'Contest', id: 'features' },
  { label: 'Community', id: 'features' },
  { label: 'Pricing', id: 'cta' },
];

const FEATURE_NODES = [
  {
    key: 'practice',
    label: 'Practice',
    icon: <Code2 size={14} />,
    iconBg: 'rgba(134,59,255,0.18)',
    iconColor: '#a78bfa',
    cls: 'lp-feat-node--practice',
    // SVG line endpoint (in % of 560×500 container → 0..100)
    sx: 50, sy: 10,
  },
  {
    key: 'compete',
    label: 'Compete',
    icon: <Trophy size={14} />,
    iconBg: 'rgba(245,158,11,0.18)',
    iconColor: '#fbbf24',
    cls: 'lp-feat-node--compete',
    sx: 8, sy: 37,
  },
  {
    key: 'build',
    label: 'Build Together',
    icon: <Users size={14} />,
    iconBg: 'rgba(71,191,255,0.18)',
    iconColor: '#47bfff',
    cls: 'lp-feat-node--build',
    sx: 90, sy: 32,
  },
  {
    key: 'track',
    label: 'Track Progress',
    icon: <LineChart size={14} />,
    iconBg: 'rgba(34,197,94,0.18)',
    iconColor: '#22c55e',
    cls: 'lp-feat-node--track',
    sx: 10, sy: 76,
  },
  {
    key: 'grow',
    label: 'Grow',
    icon: <TrendingUp size={14} />,
    iconBg: 'rgba(239,68,68,0.18)',
    iconColor: '#f87171',
    cls: 'lp-feat-node--grow',
    sx: 89, sy: 78,
  },
];

const FEATURES = [
  {
    icon: <Code2 size={18} />, name: 'Practice',
    desc: 'Solve curated DSA problems from basic to advanced.',
    accent: '#863bff', rgb: '134,59,255',
  },
  {
    icon: <Users size={18} />, name: 'Playground',
    desc: 'Code, collaborate and learn in real-time rooms.',
    accent: '#47bfff', rgb: '71,191,255',
  },
  {
    icon: <Trophy size={18} />, name: 'Contests',
    desc: 'Participate in timed competitive challenges.',
    accent: '#d4a843', rgb: '212,168,67',
  },
  {
    icon: <LineChart size={18} />, name: 'Track Progress',
    desc: 'Detailed analytics to keep you motivated.',
    accent: '#22c55e', rgb: '34,197,94',
  },
  {
    icon: <Brain size={18} />, name: 'AI Tutor',
    desc: 'Socratic guidance — never just gives you the answer.',
    accent: '#f97316', rgb: '249,115,22',
  },
  {
    icon: <MessageCircle size={18} />, name: 'Community',
    desc: 'Discuss, share and grow with peers worldwide.',
    accent: '#e879f9', rgb: '232,121,249',
  },
];

const VERDICTS = [
  { label: 'Accepted', sub: 'All test cases passed', color: '#22c55e' },
  { label: 'Wrong Answer', sub: 'Output mismatch on test case', color: '#ef4444' },
  { label: 'Time Limit Exceeded', sub: 'Exceeded time constraints', color: '#f59e0b' },
  { label: 'Runtime Error', sub: 'Crashed during execution', color: '#f97316' },
  { label: 'Compilation Error', sub: 'Failed to compile', color: '#3b82f6' },
];

// ─── Main Component ───────────────────────────────────────────────────
export function LandingPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [menuOpen, setMenuOpen]       = useState(false);
  const [theme, setTheme]             = useState<'dark' | 'light'>('dark');
  const [transState, setTransState]   = useState<'idle' | 'dawn' | 'dusk'>('idle');
  const stars      = useMemo(() => makeStars(160), []);
  const transTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Clean up transition timers on unmount
  useEffect(() => { return () => { transTimers.current.forEach(clearTimeout); }; }, []);

  useNavScroll();
  useScrollReveal();

  // Theme toggle with cinematic night↔morning transition
  const toggleTheme = useCallback(() => {
    transTimers.current.forEach(clearTimeout);
    const next = theme === 'dark' ? 'light' : 'dark';
    setTransState(next === 'light' ? 'dawn' : 'dusk');
    const t1 = setTimeout(() => setTheme(next), 480);
    const t2 = setTimeout(() => setTransState('idle'), 1700);
    transTimers.current = [t1, t2];
  }, [theme]);

  const go = useCallback(() => navigate('/dashboard'), [navigate]);
  const scrollTo = useCallback((id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className={`lp${theme === 'light' ? ' lp--light' : ''}`}>
      {/* ── Interactive Background ───────────────────────────── */}
      <MouseCodeTrail />

      {/* Theme transition veil — cinematic night↔morning */}
      {transState !== 'idle' && (
        <div className={`lp-trans-veil lp-trans-veil--${transState}`} aria-hidden />
      )}

      {/* ── Canvas Sky — animated clouds + interactive puffs (light mode) ─ */}
      <SkyCanvas visible={theme === 'light'} />

      {/* ── Starfield (dark mode) ────────────────────────────────── */}
      <div className="lp-starfield" aria-hidden>
        {stars.map((s, i) => (
          <div
            key={i}
            className={`lp-star${s.bright ? ' lp-star--bright' : ''}`}
            style={{
              left: `${s.x}%`, top: `${s.y}%`,
              width: `${s.size}px`, height: `${s.size}px`,
              '--delay': `${s.delay}s`, '--dur': `${s.dur}s`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* ── Nebula ─────────────────────────────────────────────── */}
      <div className="lp-nebula lp-nebula-1" aria-hidden />
      <div className="lp-nebula lp-nebula-2" aria-hidden />
      <div className="lp-nebula lp-nebula-3" aria-hidden />

      {/* ═══════════════════════════════════════════════════════
          NAVIGATION
         ═══════════════════════════════════════════════════════ */}
      <nav className="lp-nav">
        {/* Brand */}
        <button className="lp-nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <BeaconLogo size={30} variant="gradient" showRings={false} />
          <span className="lp-nav-wordmark">beacon</span>
        </button>

        {/* Desktop links */}
        <ul className="lp-nav-links">
          {NAV_LINKS.map((l) => (
            <li key={l.label}>
              <button
                className="lp-nav-link"
                onClick={() => {
                  if (l.path) navigate(l.path);
                  else if (l.id) scrollTo(l.id);
                }}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="lp-nav-actions">
          <button
            className="lp-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={15} strokeWidth={2} /> : <Moon size={15} strokeWidth={2} />}
          </button>
          <button className="lp-nav-signin" onClick={login}>Sign in</button>
          <button className="lp-nav-cta" onClick={go}>
            Get Started <ArrowRight size={14} />
          </button>
          <button
            className="lp-mobile-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`lp-mobile-nav${menuOpen ? ' open' : ''}`}>
        {NAV_LINKS.map((l) => (
          <button
            key={l.label}
            className="lp-nav-link"
            onClick={() => {
              if (l.path) navigate(l.path);
              else if (l.id) scrollTo(l.id);
            }}
          >
            {l.label}
          </button>
        ))}
        <button className="lp-nav-cta" style={{ marginTop: 8 }} onClick={go}>
          Get Started <ArrowRight size={14} />
        </button>
      </div>

      {/* PAGE */}
      <div className="lp-page">

        {/* ═══════════════════════════════════════════════════════
            HERO
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-hero" id="hero">

          {/* ── Left: copy ─────────────────────────────────── */}
          <div className="lp-hero-left">

            {/* Tag strip */}
            <div className="lp-tagstrip">
              {['PRACTICE', 'COMPETE', 'GROW'].map((t, i) => (
                <React.Fragment key={t}>
                  {i > 0 && <span className="lp-tagstrip-dot" />}
                  <span>{t}</span>
                </React.Fragment>
              ))}
            </div>

            {/* Multi-line headline matching the mockup */}
            <h1 className="lp-headline">
              <span className="lp-headline-line">Code Today.</span>
              <span className="lp-headline-accent">A Brighter You</span>
              <span className="lp-headline-line">Tomorrow.</span>
            </h1>

            {/* Description */}
            <p className="lp-hero-desc">
              Beacon is a modern coding platform for students to practice,
              build, and grow together. Solve problems, join playgroups,
              participate in contests, and track your progress — all in one place.
            </p>

            {/* CTAs */}
            <div className="lp-hero-ctas">
              <button className="lp-btn-primary" onClick={go}>
                Start Coding <ArrowRight size={16} />
              </button>
              <button className="lp-btn-ghost" onClick={() => scrollTo('features')}>
                Explore Problems
              </button>
            </div>

            {/* Inline stats row */}
            <div className="lp-hero-stats">
              {[
                { val: '10K+', label: 'Active Students' },
                { val: '1K+', label: 'Problems' },
                { val: '500+', label: 'Playgroups' },
                { val: '98%', label: 'Would Recommend' },
              ].map((s) => (
                <div key={s.label} className="lp-hero-stat">
                  <span className="lp-hero-stat-val">{s.val}</span>
                  <span className="lp-hero-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Cinematic image panel ─────────────── */}
          <div className={`lp-hero-right${theme === 'light' ? ' lp-hero-right--day' : ''}`}>
            {/* Cinematic art — swaps with theme */}
            <img
              src={theme === 'light' ? '/hero-cinematic-light.jpg' : '/hero-cinematic.jpg'}
              alt={theme === 'light'
                ? 'A developer and AI companion on a futuristic glowing platform in the morning sky'
                : 'A developer and AI companion gazing at the Beacon star'}
              className="lp-hero-image"
            />
            {/* Gradient fades */}
            <div className="lp-hero-image-fade" aria-hidden />
            <div className="lp-hero-image-vignette" aria-hidden />
            {/* Floating inspirational overlays */}
            <div className="lp-hero-quote lp-hero-quote--1" aria-hidden>
              {theme === 'light' ? <>Rise Above<br />Keep Growing</> : <>Small Steps<br />Brighter Futures</>}
            </div>
            <div className="lp-hero-quote lp-hero-quote--2" aria-hidden>
              {theme === 'light'
                ? 'Good Coders · Build · Brighter Futures'
                : 'Good Coders · Build · Better Tomorrows'}
            </div>
            <div className="lp-hero-quote lp-hero-quote--3" aria-hidden>
              {'<'} keep learning · keep growing {'/>'}
            </div>
          </div>

        </section>

        {/* ═══════════════════════════════════════════════════════
            STATS STRIP
           ═══════════════════════════════════════════════════════ */}
        <div className="lp-stats-strip">
          {STATS.map((s) => (
            <div key={s.label} className="lp-stat-item">
              <Counter target={s.value} suffix={s.suffix} />
              <span className="lp-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════
            FEATURES — Ecosystem Panel
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-features-section" id="features">
          <div className="lp-features-inner">

            {/* Left: sticky headline */}
            <div className="lp-features-left">
              <p className="lp-eyebrow lp-reveal">EVERYTHING YOU NEED</p>
              <h2 className="lp-section-title lp-reveal" style={{ '--rd': '0.1s' } as React.CSSProperties}>
                A Complete Coding<br />
                Ecosystem for <span className="lp-accent">Students</span>
              </h2>
              <p className="lp-section-desc lp-reveal" style={{ '--rd': '0.2s' } as React.CSSProperties}>
                Everything you need to go from practice to placement,
                in one unified platform.
              </p>
              <button
                className="lp-explore-btn lp-reveal"
                style={{ '--rd': '0.3s' } as React.CSSProperties}
                onClick={go}
              >
                Explore Features <ChevronRight size={14} />
              </button>
            </div>

            {/* Right: 2-col grid of horizontal cards */}
            <div className="lp-features-row">
              {FEATURES.map((f, i) => (
                <div
                  key={f.name}
                  className="lp-feat-card lp-reveal"
                  style={{
                    '--rd': `${0.06 * i}s`,
                    '--fc-accent': f.accent,
                    '--fc-rgb': f.rgb,
                  } as React.CSSProperties}
                >
                  <div className="lp-feat-card-icon">{f.icon}</div>
                  <div className="lp-feat-card-body">
                    <span className="lp-feat-card-name">{f.name}</span>
                    <p className="lp-feat-card-desc">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            PLATFORM PREVIEW
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-platform-section" id="playground">
          {/* App mockup */}
          <div className="lp-app-mockup lp-reveal">
            {/* Chrome dots */}
            <div className="lp-app-chrome">
              <div className="lp-app-dot lp-app-dot--red" />
              <div className="lp-app-dot lp-app-dot--yellow" />
              <div className="lp-app-dot lp-app-dot--green" />
              <div className="lp-app-tab">
                <BeaconLogo size={12} variant="purple" />
                &nbsp;beacon &nbsp;·&nbsp; Two Sum ✦
              </div>
            </div>

            <div className="lp-app-body">
              {/* Icon sidebar */}
              <div className="lp-app-sidebar">
                {[
                  <Code2 size={13} key="code" />,
                  <BookOpen size={13} key="book" />,
                  <Trophy size={13} key="trophy" />,
                  <MessageCircle size={13} key="msg" />,
                ].map((icon, i) => (
                  <div key={i} className={`lp-app-sidebar-item${i === 0 ? ' lp-app-sidebar-item--active' : ''}`}>
                    <span style={{ color: i === 0 ? '#863bff' : 'rgba(255,255,255,0.3)', display: 'flex' }}>{icon}</span>
                  </div>
                ))}
              </div>

              <div className="lp-app-main">
                {/* Problem info */}
                <div className="lp-app-problem">
                  <div className="lp-app-problem-header">
                    <span className="lp-app-problem-title">Two Sum</span>
                    <span className="lp-app-problem-badge lp-app-problem-badge--easy">Easy</span>
                  </div>
                  <p className="lp-app-problem-desc">
                    Given an array of integers <strong>nums</strong> and an integer <strong>target</strong>,
                    return indices of the two numbers such that they add up to target.
                    You may assume that each input would have <strong>exactly one solution</strong>.
                  </p>
                  <div className="lp-app-verdict">
                    <CheckCircle2 size={11} />
                    Accepted — 4ms
                  </div>
                </div>

                {/* Code editor */}
                <div className="lp-app-editor">
                  <div className="lp-app-editor-header">
                    <span className="lp-app-lang">Java</span>
                    <button className="lp-app-run-btn">
                      <Play size={9} fill="currentColor" /> Run
                    </button>
                  </div>
                  <div className="lp-code-lines">
                    {[
                      <><span className="syn-k">class</span> <span className="syn-t">Solution</span> <span className="syn-o">{'{'}</span></>,
                      <><span className="syn-o">{'  '}</span><span className="syn-k">public</span> <span className="syn-t">int</span><span className="syn-o">[]</span> <span className="syn-f">twoSum</span><span className="syn-o">(</span><span className="syn-t">int</span><span className="syn-o">[]</span> <span className="syn-v">nums</span><span className="syn-o">,</span> <span className="syn-t">int</span> <span className="syn-v">target</span><span className="syn-o">)</span> <span className="syn-o">{'{'}</span></>,
                      <><span className="syn-o">{'    '}</span><span className="syn-t">Map</span><span className="syn-o">{'<'}</span><span className="syn-t">Integer</span><span className="syn-o">,</span> <span className="syn-t">Integer</span><span className="syn-o">{'>'}</span> <span className="syn-v">map</span> <span className="syn-o">=</span> <span className="syn-k">new</span> <span className="syn-t">HashMap</span><span className="syn-o">{'<>();'}</span></>,
                      <><span className="syn-o">{'    '}</span><span className="syn-k">for</span> <span className="syn-o">(</span><span className="syn-t">int</span> <span className="syn-v">i</span> <span className="syn-o">=</span> <span className="syn-n">0</span><span className="syn-o">;</span> <span className="syn-v">i</span> <span className="syn-o">{'<'}</span> <span className="syn-v">nums</span><span className="syn-o">.</span><span className="syn-v">length</span><span className="syn-o">;</span> <span className="syn-v">i</span><span className="syn-o">++)</span> <span className="syn-o">{'{'}</span></>,
                      <><span className="syn-o">{'      '}</span><span className="syn-t">int</span> <span className="syn-v">comp</span> <span className="syn-o">=</span> <span className="syn-v">target</span> <span className="syn-o">-</span> <span className="syn-v">nums</span><span className="syn-o">[</span><span className="syn-v">i</span><span className="syn-o">];</span></>,
                      <><span className="syn-o">{'      '}</span><span className="syn-k">if</span> <span className="syn-o">(</span><span className="syn-v">map</span><span className="syn-o">.</span><span className="syn-f">containsKey</span><span className="syn-o">(</span><span className="syn-v">comp</span><span className="syn-o">)) {'{'}</span></>,
                      <><span className="syn-o">{'        '}</span><span className="syn-k">return</span> <span className="syn-k">new</span> <span className="syn-t">int</span><span className="syn-o">[] {'{'}</span> <span className="syn-v">map</span><span className="syn-o">.</span><span className="syn-f">get</span><span className="syn-o">(</span><span className="syn-v">comp</span><span className="syn-o">),</span> <span className="syn-v">i</span> <span className="syn-o">{'};'}</span></>,
                      <><span className="syn-o">{'      '}</span><span className="syn-k">{'}'}</span></>,
                      <><span className="syn-o">{'      '}</span><span className="syn-v">map</span><span className="syn-o">.</span><span className="syn-f">put</span><span className="syn-o">(</span><span className="syn-v">nums</span><span className="syn-o">[</span><span className="syn-v">i</span><span className="syn-o">],</span> <span className="syn-v">i</span><span className="syn-o">);</span></>,
                      <><span className="syn-o">{'    '}</span><span className="syn-k">{'}'}</span></>,
                      <><span className="syn-o">{'    '}</span><span className="syn-k">return</span> <span className="syn-k">new</span> <span className="syn-t">int</span><span className="syn-o">[</span><span className="syn-n">0</span><span className="syn-o">];</span></>,
                      <><span className="syn-o">{'  }'}</span></>,
                      <><span className="syn-o">{'}'}</span></>,
                    ].map((content, i) => (
                      <div
                        key={i}
                        className={`lp-code-line${i === 6 ? ' lp-code-line--highlight' : ''}`}
                      >
                        <span className="lp-ln">{i + 1}</span>
                        <span>{content}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="lp-platform-info">
            <p className="lp-eyebrow lp-reveal">A SPACE TO CREATE</p>
            <h2 className="lp-reveal" style={{ '--rd': '0.1s' } as React.CSSProperties}>
              Code. Run. Learn.<br />
              <span className="lp-accent">Without Distractions.</span>
            </h2>
            <p className="lp-section-desc lp-reveal" style={{ '--rd': '0.2s' } as React.CSSProperties}>
              A clean, fast, and beautiful coding environment designed for deep focus.
              Just you, your code, and your goals.
            </p>
            <ul className="lp-platform-checklist">
              {[
                'Multiple languages supported',
                'Real-time code execution',
                'Beautiful Monaco-based editor',
                'Custom themes & key bindings',
                'Built for long coding sessions',
              ].map((item, i) => (
                <li
                  key={item}
                  className="lp-reveal"
                  style={{ '--rd': `${0.1 + i * 0.08}s` } as React.CSSProperties}
                >
                  <div className="lp-check-icon">
                    <Check size={11} />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            AI TUTOR
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-section lp-ai-section" id="ai-tutor">
          <div className="lp-ai-inner">
            {/* Left: info */}
            <div>
              <div className="lp-eyebrow-bar lp-reveal">AI TUTOR</div>
              <h2 className="lp-section-title lp-reveal" style={{ '--rd': '0.1s', marginTop: 16 } as React.CSSProperties}>
                Your Personal<br />
                <span className="lp-accent-purple">Socratic Guide</span>
              </h2>
              <p className="lp-section-desc lp-reveal" style={{ '--rd': '0.2s' } as React.CSSProperties}>
                Unlike other platforms, Beacon's AI never just gives you the answer —
                it guides you through progressive hints using the Socratic method.
              </p>

              <div className="lp-ai-features" style={{ marginTop: 36 }}>
                {[
                  {
                    icon: <Lightbulb size={18} />,
                    bg: 'rgba(245,158,11,0.12)',
                    border: 'rgba(245,158,11,0.2)',
                    color: '#f59e0b',
                    title: 'Progressive Hints',
                    desc: 'Get nudges that lead you to the solution step-by-step.',
                  },
                  {
                    icon: <ShieldCheck size={18} />,
                    bg: 'rgba(34,197,94,0.12)',
                    border: 'rgba(34,197,94,0.2)',
                    color: '#22c55e',
                    title: 'Context-Aware Guidance',
                    desc: 'Reads your code, errors, and execution results to give targeted help.',
                  },
                  {
                    icon: <TrendingUp size={18} />,
                    bg: 'rgba(71,191,255,0.12)',
                    border: 'rgba(71,191,255,0.2)',
                    color: '#47bfff',
                    title: 'Adaptive Learning',
                    desc: 'Tracks your state across sessions and adjusts difficulty accordingly.',
                  },
                ].map((f, i) => (
                  <div
                    key={f.title}
                    className="lp-ai-feature lp-reveal"
                    style={{ '--rd': `${0.25 + i * 0.15}s` } as React.CSSProperties}
                  >
                    <div
                      className="lp-ai-feature-icon"
                      style={{ background: f.bg, border: `1px solid ${f.border}`, color: f.color }}
                    >
                      {f.icon}
                    </div>
                    <div className="lp-ai-feature-text">
                      <h4>{f.title}</h4>
                      <p>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: chat mockup */}
            <div className="lp-reveal" style={{ '--rd': '0.3s' } as React.CSSProperties}>
              <div className="lp-chat">
                <div className="lp-chat-header">
                  <div className="lp-chat-avatar">
                    <BeaconLogo size={18} variant="white" />
                  </div>
                  <div>
                    <div className="lp-chat-header-name">Beacon AI Tutor</div>
                    <div className="lp-chat-status">
                      <span className="lp-chat-status-dot" />
                      Online
                    </div>
                  </div>
                </div>
                <div className="lp-chat-body">
                  {[
                    { role: 'user', text: "I'm stuck on the Two Sum problem. My solution keeps getting TLE." },
                    { role: 'ai', text: "Let's think through this together. Your current approach uses nested loops — what's its time complexity?" },
                    { role: 'user', text: "It's O(n²)… that's probably the problem." },
                    { role: 'ai', text: "Exactly! Now, what data structure could help you find a complement in O(1) time instead of scanning the entire array?" },
                    { role: 'user', text: "A hash map! I can store numbers I've seen and check for the complement." },
                  ].map((msg, i) => (
                    <div
                      key={i}
                      className={`lp-msg lp-msg--${msg.role}`}
                    >
                      {msg.role === 'ai' && <span className="lp-msg-label">Beacon AI</span>}
                      {msg.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            VERDICT SYSTEM
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-section lp-verdict-section" id="verdicts">
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div className="lp-eyebrow-bar lp-reveal" style={{ justifyContent: 'center' }}>
              EXECUTION ENGINE
            </div>
            <h2 className="lp-section-title lp-reveal" style={{ marginTop: 16, '--rd': '0.1s' } as React.CSSProperties}>
              Instant, Precise<br />
              <span className="lp-accent-purple">Code Verdicts</span>
            </h2>
            <p className="lp-section-desc lp-reveal" style={{ margin: '16px auto 0', '--rd': '0.2s', textAlign: 'center' } as React.CSSProperties}>
              Beacon's secure judging system runs your code against comprehensive test
              suites and delivers detailed verdicts in milliseconds.
            </p>
          </div>

          <div className="lp-verdict-grid">
            {VERDICTS.map((v, i) => (
              <div
                key={v.label}
                className="lp-verdict-card lp-reveal"
                style={{
                  '--rd': `${i * 0.08}s`,
                  '--v-color': v.color,
                } as React.CSSProperties}
              >
                <div className="lp-verdict-dot" />
                <div>
                  <div className="lp-verdict-label">{v.label}</div>
                  <div className="lp-verdict-sub">{v.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            CTA
           ═══════════════════════════════════════════════════════ */}
        <section className="lp-cta-section" id="cta">
          <div className="lp-cta-glow" aria-hidden />

          <div className="lp-cta-eyebrow lp-reveal">
            <Sparkles size={13} />
            The Next-Gen Coding Platform
          </div>

          <h2 className="lp-cta-title lp-reveal" style={{ '--rd': '0.12s' } as React.CSSProperties}>
            Ready to Find Your<br />
            <span className="lp-accent">Guiding Light?</span>
          </h2>

          <p className="lp-cta-sub lp-reveal" style={{ '--rd': '0.22s' } as React.CSSProperties}>
            Join thousands of developers mastering algorithms, competing in real-time,
            collaborating, and growing — all in one place.
          </p>

          <button
            className="lp-btn-launch lp-reveal"
            style={{ '--rd': '0.34s' } as React.CSSProperties}
            onClick={go}
          >
            Launch Beacon <ArrowRight size={18} />
          </button>
        </section>

        {/* ═══════════════════════════════════════════════════════
            FOOTER
           ═══════════════════════════════════════════════════════ */}
        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <div>
              <div className="lp-footer-brand">
                <BeaconLogo size={26} variant="gradient" showRings={false} />
                <span className="lp-footer-wordmark">beacon</span>
              </div>
              <p className="lp-footer-tagline">
                The next-generation coding platform that combines problem solving,
                competitive coding, and AI-guided learning into one seamless experience.
              </p>
            </div>

            {[
              {
                title: 'Platform',
                links: ['Problems', 'Playground', 'Contests', 'Leaderboard'],
              },
              {
                title: 'Resources',
                links: ['Documentation', 'API Reference', 'Problem Library', 'Changelog'],
              },
              {
                title: 'Company',
                links: ['About', 'Blog', 'Careers', 'Contact'],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="lp-footer-col-title">{col.title}</h4>
                <ul className="lp-footer-links">
                  {col.links.map((l) => (
                    <li key={l}><a href="#">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lp-footer-bottom">
            <span className="lp-footer-copy">
              Built with <span className="lp-footer-heart">♥</span> for developers everywhere
            </span>
            <div className="lp-footer-socials">
              {[Globe, Send, MessageCircle].map((Icon, i) => (
                <a key={i} href="#" className="lp-social-link">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </footer>

      </div>{/* end .lp-page */}
    </div>
  );
}
