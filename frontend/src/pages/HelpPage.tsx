import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import {
  ChevronDown,
  Mail,
  BookOpen,
  Zap,
  Shield,
  Code2,
  Trophy,
  MessageSquare,
  ExternalLink,
  Search,
  HelpCircle,
  Flame,
  BarChart2,
  Bookmark,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

// ─── Types ──────────────────────────────────────────────────────────────────
interface FaqItem {
  question: string;
  answer: string;
}

interface QuickLink {
  icon: React.ReactNode;
  label: string;
  description: string;
  path: string;
  color: string;
  bg: string;
}

// ─── Data ───────────────────────────────────────────────────────────────────
const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does the Daily Streak work?',
    answer:
      'Your streak increases by 1 every day you solve at least one problem. If you miss a day, your streak resets to 0. The calendar on your dashboard shows your activity history — green icons for solved days, red for missed, and amber for today.',
  },
  {
    question: 'How are problems graded (Easy / Medium / Hard)?',
    answer:
      'Problems are tagged by difficulty based on the concepts involved, time complexity required, and average acceptance rate across all users. Easy problems focus on fundamentals, Medium on intermediate data structures and algorithms, and Hard on advanced optimization and complex problem design.',
  },
  {
    question: 'Can I save problems to review later?',
    answer:
      'Yes! Click the bookmark icon on any problem card or inside the coding workspace to save it. You can access all your bookmarked problems from the Bookmarks page in the sidebar.',
  },
  {
    question: 'How do I view my submission history?',
    answer:
      'Navigate to "My Submissions" from the sidebar. You can filter by problem, language, verdict (Accepted / Wrong Answer / TLE), and date.',
  },
  {
    question: 'What programming languages are supported?',
    answer:
      'Beacon currently supports Java and Python. More languages are on the roadmap. Our execution engine is optimised for low latency so your code runs and returns feedback within milliseconds.',
  },
  {
    question: 'How does the AI Hint system work?',
    answer:
      'Inside the workspace, tap the "Get Hint" button to ask the Beacon AI for guidance. Rather than giving you the answer, it uses a Socratic approach — asking questions and providing nudges to help you discover the solution yourself.',
  },
  {
    question: 'Can I take notes while solving problems?',
    answer:
      'Yes. The Notes feature (accessible from the sidebar) lets you create and organise personal notes tied to any topic or problem. Your notes are private and synced to your account.',
  },
  {
    question: 'Is my data and code private?',
    answer:
      'Absolutely. Your submissions, notes, and bookmarks are private to your account. We never share your personal data with third parties. See our privacy policy on the landing page for full details.',
  },
  {
    question: 'How do I report a bug or suggest a feature?',
    answer:
      'Email us at beaconofficial6@gmail.com with the subject line "Bug Report" or "Feature Request". Include as much detail as possible — screenshots and steps to reproduce are always helpful.',
  },
  {
    question: 'What does a "Compiler Error" verdict mean?',
    answer:
      'A Compiler Error means your code has a syntax error — the compiler cannot parse or build it before running. This is different from a Wrong Answer (code runs but gives incorrect output) or a Runtime Error (code crashes mid-execution). Common causes: missing semicolons or closing braces, mismatched parentheses, typos in variable/function names, using a variable before declaring it, or wrong indentation in Python. Read the error message shown beneath the editor — it will pinpoint the exact line number and describe the problem. Fix the syntax issue and resubmit.',
  },
];


const QUICK_LINKS: QuickLink[] = [
  {
    icon: <Code2 size={20} />,
    label: 'Problems',
    description: 'Browse and solve coding problems',
    path: '/dashboard',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/15',
  },
  {
    icon: <Bookmark size={20} />,
    label: 'Bookmarks',
    description: 'Your saved problems',
    path: '/bookmarks',
    color: 'text-sky-400',
    bg: 'bg-sky-500/10 border-sky-500/20 hover:bg-sky-500/15',
  },
  {
    icon: <BarChart2 size={20} />,
    label: 'My Submissions',
    description: 'Review all your past submissions',
    path: '/submissions',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/15',
  },
  {
    icon: <Trophy size={20} />,
    label: 'Leaderboard',
    description: 'See how you rank globally',
    path: '/leaderboard',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/15',
  },
];

// ─── Accordion Item ──────────────────────────────────────────────────────────
function AccordionItem({ item, index }: { item: FaqItem; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        'border border-[#1f1f1f] rounded-xl overflow-hidden transition-all duration-200',
        open ? 'bg-[#161616]' : 'bg-[#111] hover:bg-[#141414]',
      )}
    >
      <button
        id={`faq-${index}`}
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
      >
        <span className={cn('text-sm font-semibold transition-colors', open ? 'text-amber-400' : 'text-[#ccc]')}>
          {item.question}
        </span>
        <ChevronDown
          size={16}
          className={cn('flex-shrink-0 text-[#555] transition-transform duration-200', open && 'rotate-180 text-amber-400')}
        />
      </button>
      {open && (
        <div className="px-5 pb-5">
          <div className="h-px bg-[#1f1f1f] mb-4" />
          <p className="text-sm text-[#888] leading-relaxed">{item.answer}</p>
        </div>
      )}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export function HelpPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = FAQ_ITEMS.filter(
    f =>
      search.trim() === '' ||
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-screen bg-[#0d0d0d] overflow-hidden">
      <Sidebar activeItem="help" />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader />

        <main className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
          {/* ── Hero ─────────────────────────────────────── */}
          <div className="relative rounded-2xl overflow-hidden mb-10 bg-gradient-to-br from-[#141414] via-[#0f0f0f] to-[#0a0a0a] border border-[#1f1f1f]">
            {/* Decorative glow */}
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-orange-500/5 blur-3xl pointer-events-none" />

            <div className="relative z-10 px-8 py-10 flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                <BeaconLogo size={36} variant="gold" showRings={false} glow="none" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <HelpCircle size={14} className="text-amber-400" />
                  <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400">Help Center</span>
                </div>
                <h1 className="text-3xl font-extrabold text-white mb-2">How can we help you?</h1>
                <p className="text-sm text-[#666] leading-relaxed max-w-xl">
                  Find answers to common questions, explore features, or reach out to the Beacon team directly.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8 max-w-6xl">
            {/* ── Left: FAQ ───────────────────────────── */}
            <div>
              {/* Search */}
              <div className="relative mb-6">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444] pointer-events-none" />
                <input
                  id="help-search"
                  type="text"
                  placeholder="Search help topics…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-[#111] border border-[#1f1f1f] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#ccc] placeholder-[#444] focus:outline-none focus:border-amber-500/40 focus:bg-[#141414] transition-all duration-150"
                />
              </div>

              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={15} className="text-amber-400" />
                <h2 className="text-sm font-bold text-[#ccc] uppercase tracking-widest">
                  Frequently Asked Questions
                </h2>
              </div>

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <MessageSquare size={32} className="text-[#333] mb-3" />
                  <p className="text-sm text-[#555]">No results for "{search}"</p>
                  <p className="text-xs text-[#444] mt-1">Try different keywords or contact us directly.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filtered.map((item, i) => (
                    <AccordionItem key={i} item={item} index={i} />
                  ))}
                </div>
              )}
            </div>

            {/* ── Right: Sidebar cards ─────────────────── */}
            <div className="flex flex-col gap-5">

              {/* Contact card */}
              <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <Mail size={17} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#eee]">Contact Support</p>
                    <p className="text-[11px] text-[#666]">We respond within 24 hours</p>
                  </div>
                </div>
                <p className="text-xs text-[#777] leading-relaxed mb-4">
                  Have a question that isn't answered here? Found a bug? Have a feature idea? Reach out — we'd love to hear from you.
                </p>
                <a
                  id="help-contact-email"
                  href="mailto:beaconofficial6@gmail.com"
                  className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-colors group"
                >
                  <span className="text-sm font-semibold text-amber-400">beaconofficial6@gmail.com</span>
                  <ExternalLink size={13} className="text-amber-400/60 group-hover:text-amber-400 transition-colors" />
                </a>
              </div>

              {/* Tips card */}
              <div className="rounded-2xl bg-[#111] border border-[#1f1f1f] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Zap size={15} className="text-amber-400" />
                  <p className="text-sm font-bold text-[#ccc]">Pro Tips</p>
                </div>
                <ul className="space-y-3">
                  {[
                    { icon: <Flame size={13} className="text-orange-400 flex-shrink-0 mt-0.5" />, tip: 'Solve at least one problem daily to keep your streak alive.' },
                    { icon: <Shield size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />, tip: 'Use the AI hint system before peeking at solutions to build real intuition.' },
                    { icon: <BookOpen size={13} className="text-sky-400 flex-shrink-0 mt-0.5" />, tip: 'Take notes as you solve — it dramatically improves retention.' },
                    { icon: <Trophy size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />, tip: 'Check the Leaderboard to stay motivated and benchmark your progress.' },
                  ].map((t, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      {t.icon}
                      <p className="text-[11px] text-[#666] leading-relaxed">{t.tip}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick links */}
              <div className="rounded-2xl bg-[#111] border border-[#1f1f1f] p-5">
                <p className="text-sm font-bold text-[#ccc] mb-4">Quick Links</p>
                <div className="flex flex-col gap-2">
                  {QUICK_LINKS.map(link => (
                    <button
                      key={link.path}
                      id={`help-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => navigate(link.path)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer text-left',
                        link.bg,
                      )}
                    >
                      <span className={link.color}>{link.icon}</span>
                      <div className="min-w-0">
                        <p className={cn('text-xs font-semibold', link.color)}>{link.label}</p>
                        <p className="text-[10px] text-[#555] truncate">{link.description}</p>
                      </div>
                      <ExternalLink size={11} className={cn('ml-auto flex-shrink-0 opacity-50', link.color)} />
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
