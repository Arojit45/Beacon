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
import { fetchCsrfToken } from '@/services/csrfService';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { MouseCodeTrail } from '@/components/ui/MouseCodeTrail';
import { SkyCanvas } from '@/components/ui/SkyCanvas';
import { cn } from '@/lib/utils';
import '../styles/LandingPage.css';
import '../styles/LandingPage-ai.css';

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



// ─── Data ─────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: 'Problems', path: '/dashboard' },
  { label: 'About', path: '/about' },
  { label: 'Contest', id: 'features' },
  { label: 'Community', id: 'features' },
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
  const { login, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [transState, setTransState] = useState<'idle' | 'dawn' | 'dusk'>('idle');
  const stars = useMemo(() => makeStars(160), []);
  const transTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Bootstrap CSRF token immediately when landing page opens
  useEffect(() => {
    fetchCsrfToken();
  }, []);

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
          <button className="lp-nav-signin" onClick={() => isAuthenticated ? navigate('/dashboard') : login()}>
            {isAuthenticated ? 'Dashboard' : 'Sign in'}
          </button>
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
            <p className={`text-lg md:text-xl mt-6 mb-10 max-w-lg leading-relaxed ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
              Master algorithms, ace your interviews, and build real intuition with our Socratic AI tutors. Stop memorizing, start understanding.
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

            {/* Features checkmarks instead of inline stats */}
            <div className={`flex flex-col gap-3 mt-8 text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
              <div className="flex items-center gap-2"><CheckCircle2 size={16} className={`${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}/> Socratic AI Mentors (Myra & Jit)</div>
              <div className="flex items-center gap-2"><CheckCircle2 size={16} className={`${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}/> Real-time multiplayer coding rooms</div>
              <div className="flex items-center gap-2"><CheckCircle2 size={16} className={`${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}/> Advanced Java & Python execution engine</div>
            </div>
          </div>

          {/* ── Right: Cinematic image panel ─────────────── */}
          <div className={`lp-hero-right ${theme === 'light' ? 'flex items-center justify-center relative overflow-hidden' : ''}`}>
            {theme === 'light' ? (
              <div className="w-full h-full flex items-center justify-center relative">
                {/* Floating animated elements */}
                <div className="absolute top-1/4 left-[10%] text-8xl font-bold text-indigo-500/10 pointer-events-none select-none animate-bounce" style={{ animationDuration: '4s' }}>
                  {'{ }'}
                </div>
                <div className="absolute bottom-1/4 right-[10%] text-9xl font-bold text-sky-500/10 pointer-events-none select-none animate-bounce" style={{ animationDuration: '5s' }}>
                  {'</>'}
                </div>
                <div className="absolute top-1/2 right-1/4 text-6xl font-bold text-purple-500/10 pointer-events-none select-none animate-pulse" style={{ animationDuration: '3s' }}>
                  {'()'}
                </div>

                {/* Sleek Glassmorphic Terminal */}
                <div className="relative w-[90%] max-w-[500px] bg-white/50 backdrop-blur-xl border border-white/60 shadow-[0_30px_60px_rgba(0,0,0,0.08)] rounded-2xl overflow-hidden hover:scale-[1.02] transition-transform duration-700">
                  <div className="flex gap-2 p-4 border-b border-slate-200/50 bg-white/40">
                    <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="p-6 font-mono text-[13px] md:text-[14px] text-slate-600 leading-relaxed overflow-hidden">
                    <div className="flex">
                      <span className="text-slate-400/70 select-none mr-4">1</span>
                      <span><span className="text-purple-600 font-semibold">import</span> {'{'} <span className="text-sky-600">Success</span> {'}'} <span className="text-purple-600 font-semibold">from</span> <span className="text-emerald-600">'./future'</span>;</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">2</span>
                      <span></span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">3</span>
                      <span><span className="text-purple-600 font-semibold">async function</span> <span className="text-blue-600 font-semibold">buildCareer</span>() {'{'}</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">4</span>
                      <span className="pl-4"><span className="text-purple-600 font-semibold">const</span> journey = <span className="text-purple-600 font-semibold">await</span> <span className="text-amber-500 font-semibold">learnToCode</span>();</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">5</span>
                      <span className="pl-4"><span className="text-purple-600 font-semibold">if</span> (journey.isConsistent) {'{'}</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">6</span>
                      <span className="pl-8"><span className="text-purple-600 font-semibold">return new</span> <span className="text-sky-600">Success</span>(<span className="text-emerald-600">"Limitless"</span>);</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">7</span>
                      <span className="pl-4">{'}'}</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="text-slate-400/70 select-none mr-4">8</span>
                      <span>{'}'}</span>
                    </div>
                    <div className="flex mt-1 opacity-70">
                      <span className="text-slate-400/70 select-none mr-4">9</span>
                      <span className="animate-pulse w-2 h-4 bg-purple-500 inline-block self-center"></span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Cinematic art — swaps with theme */}
                <div className="relative w-full h-full">
                  <img
                    src="/hero-cinematic.jpg"
                    alt="A developer and AI companion gazing at the Beacon star"
                    className="lp-hero-image"
                  />
                </div>
                {/* Gradient fades and quotes (Dark Mode Only) */}
                <div className="lp-hero-image-fade" aria-hidden />
                <div className="lp-hero-image-vignette" aria-hidden />
                <div className="lp-hero-quote lp-hero-quote--1" aria-hidden>
                  <>Small Steps<br />Brighter Futures</>
                </div>
                <div className="lp-hero-quote lp-hero-quote--2" aria-hidden>
                  Good Coders · Build · Better Tomorrows
                </div>
                <div className="lp-hero-quote lp-hero-quote--3" aria-hidden>
                  {'<'} keep learning · keep growing {'/>'}
                </div>
              </>
            )}
          </div>

        </section>

        {/* ═══════════════════════════════════════════════════════
            CONCEPTUAL STRIP
           ═══════════════════════════════════════════════════════ */}
        <div className={`w-full border-y py-8 backdrop-blur-md ${theme === 'light' ? 'border-slate-200/50 bg-slate-50/50' : 'border-white/10 bg-white/5'}`}>
          <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
             <span className={`font-bold tracking-widest text-sm uppercase flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}><Brain size={18} className={`${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}/> Socratic Mentorship</span>
             <span className={`font-bold tracking-widest text-sm uppercase flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}><Zap size={18} className={`${theme === 'light' ? 'text-sky-600' : 'text-sky-400'}`}/> Lightning Execution</span>
             <span className={`font-bold tracking-widest text-sm uppercase flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}><Users size={18} className={`${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`}/> Multiplayer Rooms</span>
             <span className={`font-bold tracking-widest text-sm uppercase flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}><LineChart size={18} className={`${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}/> Deep Analytics</span>
          </div>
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
          <div className="relative w-full max-w-[800px] mx-auto lp-reveal group perspective-1000">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 blur-3xl opacity-50 dark:opacity-20 transition-opacity group-hover:opacity-70"></div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-700/50 transition-transform duration-700 ease-out hover:scale-[1.02] hover:-rotate-1 hover:shadow-indigo-500/25">
              <img src="/workspace.png" alt="CodeSpace Workspace" className="w-full h-auto object-cover" />
              {/* Glassmorphic overlay effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            </div>
          </div>

          {/* Info */}
          <div className="lp-platform-info">
            <p className="lp-eyebrow lp-reveal">A SPACE TO CREATE</p>
            <h2 className="lp-reveal" style={{ '--rd': '0.1s' } as React.CSSProperties}>
              Code. Run. Learn.<br />
              <span className="lp-accent">Without Distractions.</span>
            </h2>
            <p className="lp-section-desc lp-reveal text-slate-700 dark:text-slate-300" style={{ '--rd': '0.2s' } as React.CSSProperties}>
              A clean, fast, and beautiful coding environment designed for deep focus.
              Just you, your code, and your goals.
            </p>
            <ul className="lp-platform-checklist text-slate-700 dark:text-slate-300">
              {[
                'Multiple languages supported',
                'Real-time code execution',
                'Beautiful Monaco-based editor',
                'Custom themes & key bindings',
                'Built for long coding sessions',
              ].map((item, i) => (
                <li
                  key={item}
                  className="lp-reveal font-medium"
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
            BEACON AI TUTORS
           ═══════════════════════════════════════════════════════ */}
        <section className="relative w-full max-w-[1200px] mx-auto px-6 py-24 lp-reveal" id="ai-tutors">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-24">
            <div className="px-4 py-1.5 rounded-full border border-purple-500/30 text-purple-600 dark:text-purple-400 text-xs font-bold tracking-widest uppercase mb-6 bg-purple-500/10 backdrop-blur-sm shadow-lg shadow-purple-500/10">
              BEACON AI TUTORS
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
              Code. <span className="text-purple-600 dark:text-purple-400">Learn.</span> Think Deeper.
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Two AI tutors, always by your side — analyzing your code, asking the right questions, and helping you build real problem-solving intuition.
            </p>
          </div>

          {/* Main 3-column Layout */}
          <div className="flex flex-col lg:flex-row items-stretch justify-between gap-10 relative z-10">

            {/* Left: MYRA */}
            <div className="flex-1 flex flex-col relative w-full lg:w-[45%]">
              {/* Hand-drawn note */}
              <div className="absolute -top-12 left-10 text-purple-600 dark:text-purple-400 font-[Caveat,cursive] text-lg -rotate-6 z-20 hidden md:block">
                Guides you<br />with questions
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 opacity-70"><path d="M5 9c2-2 5-2 7 0s5 5 7 0" /><path d="m19 9-4 0 0-4" /></svg>
              </div>

              {/* Top Card + Image */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-8 rounded-[32px] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-200/50 dark:border-slate-700/50 relative mt-16 mb-6">
                <img src="/myra-avatar-beacon-real.jpg" alt="Myra" className="absolute -top-20 right-8 w-40 h-40 object-cover rounded-2xl shadow-2xl shadow-purple-500/20 border-4 border-white dark:border-slate-800 hidden sm:block" />

                <div className="sm:pr-36">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">MYRA</h3>
                  <p className="text-sm text-purple-600 dark:text-purple-400 font-bold mb-4 leading-snug">Your patient<br />Socratic guide.</p>
                </div>

                <p className="text-[13px] text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                  Myra helps you think step-by-step with hints, examples, and the right questions. She never gives the answer directly — she helps you reach it yourself.
                </p>

                <ul className="space-y-2.5">
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <MessageCircle size={16} className="text-purple-500 shrink-0" /> Asks the right questions
                  </li>
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <Lightbulb size={16} className="text-purple-500 shrink-0" /> Gives progressive hints
                  </li>
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <BookOpen size={16} className="text-purple-500 shrink-0" /> Explains concepts clearly
                  </li>
                </ul>
              </div>

              {/* Editor Mockup */}
              <div className="bg-[#1e1e2e] rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col h-[320px]">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3 bg-[#181825] border-b border-slate-700/50">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-medium"><Code2 size={14} /> Two Sum</div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded-md text-slate-300 font-medium border border-slate-700">Java</span>
                    <button className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10px] px-3 py-1 rounded-md font-semibold transition-colors"><Play size={10} fill="currentColor" /> Run</button>
                  </div>
                </div>
                {/* Body */}
                <div className="flex flex-1 overflow-hidden">
                  {/* Code */}
                  <div className="w-[45%] bg-[#11111b] p-4 font-mono text-[10px] text-slate-300 overflow-y-auto border-r border-slate-700/50 leading-relaxed hidden sm:block">
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">1</span><span className="text-purple-400">public int</span>[] <span className="text-blue-400">twoSum</span>(<span className="text-yellow-300">int</span>[] nums, <span className="text-yellow-300">int</span> target) {'{'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">2</span>  <span className="text-purple-400">for</span> (<span className="text-yellow-300">int</span> i = 0; i &lt; nums.length; i++) {'{'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">3</span>    <span className="text-purple-400">for</span> (<span className="text-yellow-300">int</span> j = i + 1; j &lt; nums.length; j++) {'{'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">4</span>      <span className="text-purple-400">if</span> (nums[i] + nums[j] == target) {'{'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">5</span>        <span className="text-purple-400">return new int</span>[] {'{'}i, j{'}'};</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">6</span>      {'}'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">7</span>    {'}'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">8</span>  {'}'}</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">9</span>  <span className="text-purple-400">return new int</span>[0];</div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">10</span>{'}'}</div>
                  </div>
                  {/* Chat */}
                  <div className="flex-1 bg-[#181825] p-4 flex flex-col relative">
                    <div className="absolute -left-12 -bottom-6 text-purple-400 font-[Caveat,cursive] text-sm -rotate-6 z-20 hidden lg:block">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-1 opacity-70 transform rotate-[120deg]"><path d="M5 9c2-2 5-2 7 0s5 5 7 0" /><path d="m19 9-4 0 0-4" /></svg>
                      Helps you think, not just solve
                    </div>

                    <div className="bg-purple-500/10 border border-purple-500/20 p-3 rounded-2xl rounded-tl-sm mb-auto">
                      <div className="flex items-start gap-3 text-[11px] text-slate-200">
                        <img src="/myra-avatar-beacon-real.jpg" className="w-6 h-6 rounded-full object-cover shrink-0 border border-purple-500/30" alt="Myra" />
                        <p className="leading-snug">Nice start! This approach works, but can you think about the time complexity? What happens when the input size is very large?</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 mt-4">
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors"><Lightbulb size={12} className="text-purple-400 shrink-0" /> What is the current time complexity?</button>
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors"><Lightbulb size={12} className="text-purple-400 shrink-0" /> Can we use a data structure?</button>
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors opacity-60"><Lightbulb size={12} className="text-purple-400 shrink-0" /> Try to think about a hash map.</button>
                    </div>
                    <div className="mt-3 relative">
                      <input type="text" placeholder="Ask Myra something..." className="w-full bg-[#11111b] border border-slate-700/50 text-[11px] text-slate-300 rounded-full py-2 pl-4 pr-10 focus:outline-none" disabled />
                      <button className="absolute right-1 top-1 bottom-1 w-6 bg-purple-600 rounded-full flex items-center justify-center text-white"><Send size={10} /></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Center Flow */}
            <div className="hidden lg:flex flex-col items-center justify-center w-[8%] shrink-0 py-12 relative z-0">
              <div className="relative flex items-center justify-center mb-10 w-full">
                <div className="absolute inset-0 bg-purple-500/20 blur-2xl rounded-full"></div>
                <img src="/myra-avatar-beacon-real.jpg" className="w-14 h-14 rounded-full border-[3px] border-white dark:border-slate-800 z-10 -mr-3 object-cover shadow-xl" alt="" />
                <div className="w-8 h-8 rounded-full bg-indigo-500 z-20 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.6)] border-2 border-white dark:border-slate-800 text-white"><BeaconLogo size={12} variant="white" /></div>
                <img src="/ai-teacher-avatar.jpg" className="w-14 h-14 rounded-full border-[3px] border-white dark:border-slate-800 z-10 -ml-3 object-cover shadow-xl" alt="" />
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-500 shadow-md border border-slate-200 dark:border-slate-700"><Code2 size={18} /></div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">You write code</span>
                </div>
                <div className="w-0.5 h-8 bg-gradient-to-b from-indigo-500/50 to-transparent"></div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-500 shadow-md border border-slate-200 dark:border-slate-700"><TrendingUp size={18} /></div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">They analyze</span>
                </div>
                <div className="w-0.5 h-8 bg-gradient-to-b from-indigo-500/50 to-transparent"></div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-500 shadow-md border border-slate-200 dark:border-slate-700"><MessageCircle size={18} /></div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Give guidance</span>
                </div>
                <div className="w-0.5 h-8 bg-gradient-to-b from-indigo-500/50 to-transparent"></div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-500 shadow-md border border-slate-200 dark:border-slate-700"><Brain size={18} /></div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">You build intuition</span>
                </div>
              </div>
            </div>

            {/* Right: JIT */}
            <div className="flex-1 flex flex-col gap-6 relative w-full lg:w-[45%]">
              {/* Hand-drawn note */}
              <div className="absolute -top-12 right-10 text-blue-600 dark:text-blue-400 font-[Caveat,cursive] text-lg rotate-6 text-right z-20 hidden md:block">
                Analyzes your<br />code and helps<br />you debug
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 opacity-70 ml-auto"><path d="M5 9c2-2 5-2 7 0s5 5 7 0" /><path d="m19 9-4 0 0-4" /></svg>
              </div>

              {/* Top Card + Image */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-8 rounded-[32px] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-200/50 dark:border-slate-700/50 relative mt-16 mb-6">
                <img src="/ai-teacher-avatar.jpg" alt="Jit" className="absolute -top-20 left-8 w-40 h-40 object-cover rounded-2xl shadow-2xl shadow-blue-500/20 border-4 border-white dark:border-slate-800 hidden sm:block" />

                <div className="sm:pl-36 sm:text-right">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">JIT</h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-bold mb-4 leading-snug">Your practical<br />debugging mentor.</p>
                </div>

                <p className="text-[13px] text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                  Jit reads your code, execution errors, and test results, and helps you identify the issue. He gives precise, contextual guidance to improve your solution.
                </p>

                <ul className="space-y-2.5">
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <Code2 size={16} className="text-blue-500 shrink-0" /> Analyzes your code
                  </li>
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <AlertTriangle size={16} className="text-blue-500 shrink-0" /> Explains errors & test cases
                  </li>
                  <li className="flex items-center gap-3 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-600/50 shadow-sm transition-transform hover:scale-[1.02]">
                    <Zap size={16} className="text-blue-500 shrink-0" /> Helps optimize your approach
                  </li>
                </ul>
              </div>

              {/* Editor Mockup */}
              <div className="bg-[#1e1e2e] rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col h-[320px]">
                {/* Header */}
                <div className="flex items-center gap-6 px-6 py-3 bg-[#181825] border-b border-slate-700/50 text-[11px] font-medium">
                  <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Code</span>
                  <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Test Results</span>
                  <span className="text-red-400 border-b-2 border-red-400 pb-2.5 mb-[-13px] relative z-10">Error</span>
                </div>
                {/* Body */}
                <div className="flex flex-1 overflow-hidden">
                  {/* Code */}
                  <div className="w-[45%] bg-[#11111b] p-4 font-mono text-[10px] overflow-y-auto border-r border-slate-700/50 leading-relaxed hidden sm:block">
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">1</span><span className="text-red-400">Exception in thread "main" java.lang.</span></div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">2</span><span className="text-red-400">ArrayIndexOutOfBoundsException: Index 5</span></div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">3</span><span className="text-red-400">out of bounds for length 5</span></div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">4</span><span className="text-red-300 ml-4">at Main.twoSum(Main.java:4)</span></div>
                    <div className="flex"><span className="w-5 text-slate-600 select-none text-right pr-2">5</span><span className="text-red-300 ml-4">at Main.main(Main.java:12)</span></div>
                  </div>
                  {/* Chat */}
                  <div className="flex-1 bg-[#181825] p-4 flex flex-col relative">
                    <div className="absolute right-4 -bottom-6 text-blue-400 font-[Caveat,cursive] text-sm rotate-3 z-20 whitespace-nowrap hidden lg:block">
                      Understands your code and helps you debug
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-2xl rounded-tr-sm mb-auto">
                      <div className="flex items-start gap-3 text-[11px] text-slate-200">
                        <img src="/ai-teacher-avatar.jpg" className="w-6 h-6 rounded-full object-cover shrink-0 border border-blue-500/30" alt="Jit" />
                        <p className="leading-snug">Looks like you're trying to access index 5, but the array size is 5 (0 to 4). Can you check how you are using the indices in the loop? What should be the correct range for the inner loop?</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 mt-4">
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors"><AlertTriangle size={12} className="text-blue-400 shrink-0" /> Explain this error</button>
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors"><Code2 size={12} className="text-blue-400 shrink-0" /> Show a counter example</button>
                      <button className="text-[10px] text-left text-slate-300 bg-[#1e1e2e] hover:bg-slate-700/50 border border-slate-700/50 p-2.5 rounded-xl flex items-center gap-2 transition-colors"><Wrench size={12} className="text-blue-400 shrink-0" /> Help me fix the loop range</button>
                    </div>
                    <div className="mt-3 relative">
                      <input type="text" placeholder="Ask Jit something..." className="w-full bg-[#11111b] border border-slate-700/50 text-[11px] text-slate-300 rounded-full py-2 pl-4 pr-10 focus:outline-none" disabled />
                      <button className="absolute right-1 top-1 bottom-1 w-6 bg-blue-600 rounded-full flex items-center justify-center text-white"><Send size={10} /></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Features Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-24 bg-white/60 dark:bg-slate-800/40 backdrop-blur-xl p-8 rounded-[32px] border border-slate-200/50 dark:border-slate-700/50 shadow-2xl shadow-slate-200/40 dark:shadow-none z-10 relative">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0 border border-orange-200 dark:border-orange-500/20 shadow-inner"><Brain size={24} /></div>
              <div>
                <h4 className="text-[15px] font-bold text-slate-900 dark:text-white mb-1 tracking-tight">Concept-Focused Help</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">Build strong fundamentals</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-500/20 shadow-inner"><TrendingUp size={24} /></div>
              <div>
                <h4 className="text-[15px] font-bold text-slate-900 dark:text-white mb-1 tracking-tight">Adaptive to Progress</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">Guidance based on your level</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-500/20 shadow-inner"><Users size={24} /></div>
              <div>
                <h4 className="text-[15px] font-bold text-slate-900 dark:text-white mb-1 tracking-tight">Context-Aware</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">Understands code & history</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-yellow-100 dark:bg-yellow-500/10 text-yellow-500 flex items-center justify-center shrink-0 border border-yellow-200 dark:border-yellow-500/20 shadow-inner"><Zap size={24} /></div>
              <div>
                <h4 className="text-[15px] font-bold text-slate-900 dark:text-white mb-1 tracking-tight">Learn at Your Pace</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">Get help anytime, unjudged</p>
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
                links: ['Problems', 'Contests', 'Leaderboard'],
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
                    <li key={l}><a href={l === 'About' ? '/about' : '#'}>{l}</a></li>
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
