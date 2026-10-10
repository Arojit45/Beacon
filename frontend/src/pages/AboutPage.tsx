import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Brain, Code2, LineChart, LayoutList } from 'lucide-react';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { MouseCodeTrail } from '@/components/ui/MouseCodeTrail';

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-200 overflow-x-hidden selection:bg-purple-500/30 font-sans relative">
      <MouseCodeTrail />
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sky-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 bg-[#0a0a0f]/80 backdrop-blur-md border-b border-white/5">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 group cursor-pointer text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Home</span>
        </button>
        <div className="flex items-center gap-2 opacity-50">
          <BeaconLogo size={24} variant="gradient" showRings={false} />
          <span className="font-bold tracking-tight text-lg">beacon</span>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24 relative z-10">
        <div className="mb-8 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold uppercase tracking-widest text-purple-400">
          <Sparkles size={14} /> Version 1.0
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-500">
          About Beacon
        </h1>

        <div className="space-y-12 text-lg md:text-xl text-slate-400 leading-relaxed">
          
          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">What is Beacon?</h2>
            <p>
              Beacon is a next-generation coding platform built to bridge the gap between practicing algorithms and actually understanding them. Rather than just giving you a place to write code, Beacon integrates intelligent, Socratic AI mentors that guide you through your thought process, ensuring you truly learn the underlying concepts.
            </p>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Why is it important?</h2>
            <p>
              Traditional competitive programming platforms often encourage pattern matching and memorization. When you get stuck, the instinct is to look at the solution, which bypasses the critical struggle required for deep learning. Beacon is important because it changes this paradigm. By providing AI tutors that give hints instead of answers, we cultivate genuine problem-solving intuition—the kind that passes elite technical interviews and builds great software engineers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">How does it help?</h2>
            <p>
              We completely eliminate distractions. From the distraction-free IDE to our zero-latency Java & Python execution engine, every millisecond of your time is spent in flow state. When you make a mistake, our AI doesn't just say "Wrong Answer" — it analyzes your code, reviews the failing test case, and helps you understand exactly where your logic went off track.
            </p>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 my-16">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">Current Features (v1)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 shrink-0"><Code2 size={24}/></div>
                <div>
                  <h3 className="text-white font-bold mb-1">Advanced Codespace</h3>
                  <p className="text-sm">A beautiful Monaco-based editor with real-time execution for Java and Python.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 shrink-0"><Brain size={24}/></div>
                <div>
                  <h3 className="text-white font-bold mb-1">AI Tutors (Myra & Jit)</h3>
                  <p className="text-sm">Socratic AI mentors integrated directly into your coding workflow.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0"><LineChart size={24}/></div>
                <div>
                  <h3 className="text-white font-bold mb-1">Streaks & Tracking</h3>
                  <p className="text-sm">Visual streak tracking, heatmaps, and analytics to keep you consistent.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 shrink-0"><LayoutList size={24}/></div>
                <div>
                  <h3 className="text-white font-bold mb-1">Integrated Notes</h3>
                  <p className="text-sm">Rich-text markdown notes attached directly to specific problems.</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Future Plans</h2>
            <p>
              This is just version 1. Our vision extends far beyond a single-player experience. In upcoming releases, we are building <strong>Real-time Multiplayer Rooms</strong> so you can pair-program with friends, <strong>Global Contests</strong> with live leaderboards, and an expansive <strong>Community Discussion</strong> forum. The future of Beacon is a thriving, interconnected ecosystem of learners building better tomorrows.
            </p>
          </section>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="text-center py-12 text-sm text-slate-600 relative z-10 border-t border-white/5">
        Built with <span className="text-purple-500">♥</span> for developers everywhere. <br/>
        © {new Date().getFullYear()} Beacon
      </footer>
    </div>
  );
}
