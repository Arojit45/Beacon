import React, { useMemo } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { 
  Mail, Phone, MapPin, 
  Trophy, Flame, Star, Terminal, Zap, Code2, 
  Award, Target
} from 'lucide-react';

// Generate dummy contribution data (365 days)
const generateActivityData = () => {
  return Array.from({ length: 364 }).map(() => {
    // 70% chance of 0 activity, otherwise random 1-4
    return Math.random() > 0.7 ? Math.floor(Math.random() * 4) + 1 : 0;
  });
};

export function ProfilePage() {
  const { user } = useAuth();
  const activityData = useMemo(() => generateActivityData(), []);

  // Map activity levels to cosmic glowing colors
  const getActivityColor = (level: number) => {
    switch (level) {
      case 1: return 'bg-indigo-900/40 border-indigo-500/20';
      case 2: return 'bg-indigo-600/60 border-indigo-400/40';
      case 3: return 'bg-purple-500 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]';
      case 4: return 'bg-amber-400 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.8)] z-10';
      default: return 'bg-[#141414] border-[#1f1f1f]';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader showSearch={false} />

        <main className="flex-1 min-w-0 overflow-y-auto px-6 py-8 md:px-10 hide-scrollbar">
          
          {/* 1. Profile Hero Section */}
          <div className="relative rounded-3xl overflow-hidden bg-[#0d0d0d] border border-[#1f1f1f] shadow-2xl mb-8">
            {/* Banner Background */}
            <div className="h-48 w-full bg-gradient-to-r from-[#1a0b2e] via-[#4a1d75] to-[#1a0b2e] relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay"></div>
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-500/20 to-transparent z-0"></div>
            </div>
            
            {/* Profile Info */}
            <div className="px-8 pb-10 relative">
              <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 mb-8">
                {/* Avatar */}
                <div className="relative group">
                  <div className="w-32 h-32 rounded-3xl border-4 border-[#0d0d0d] bg-[#1a1a1a] flex items-center justify-center overflow-hidden z-10 shadow-2xl rotate-3 transition-transform duration-300 group-hover:rotate-0">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Felix'}&backgroundColor=transparent`} 
                      alt="avatar" 
                      className="w-full h-full object-cover scale-110"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-amber-400 text-black text-xs font-bold px-2 py-1 rounded-lg z-20 shadow-[0_0_10px_rgba(251,191,36,0.5)] rotate-12">
                    Lvl 42
                  </div>
                </div>

                <div className="flex-1 mb-2">
                  <h1 className="text-4xl font-extrabold text-white tracking-tight">{user?.name || 'Developer'}</h1>
                  <p className="text-amber-400 flex items-center gap-2 mt-2 font-medium">
                    <Trophy size={16}/> Rank: Grandmaster <span className="text-[#555] mx-2">•</span> <span className="text-purple-400">Top 1%</span>
                  </p>
                </div>

                {/* Social Actions */}
                <div className="flex flex-wrap gap-3 mb-2">
                  <a href="https://github.com" target="_blank" rel="noreferrer" className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center gap-2 transition-all hover:scale-105 cursor-pointer">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg> 
                    <span className="text-sm font-medium">GitHub</span>
                  </a>
                  <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="px-4 py-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 flex items-center gap-2 transition-all hover:scale-105 cursor-pointer">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                    <span className="text-sm font-medium">LinkedIn</span>
                  </a>
                </div>
              </div>

              {/* Bio & Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h3 className="text-xs font-bold text-[#555] uppercase tracking-wider mb-3">About Me</h3>
                  <p className="text-[#aaa] text-sm leading-relaxed">
                    Passionate software engineer obsessed with algorithms and scalable architectures. 
                    Building distributed systems by day, conquering competitive programming challenges by night. 
                    I love contributing to open-source and learning about artificial intelligence. 
                    Always pushing the boundaries of what's possible with code.
                  </p>
                  
                  {/* Highlight Badges */}
                  <div className="flex flex-wrap gap-3 mt-6">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
                      <Flame size={14}/> 50 Day Streak
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                      <Terminal size={14}/> 1000+ Commits
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold">
                      <Award size={14}/> 2025 Code Jam Finalist
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 p-5 rounded-2xl bg-[#141414] border border-[#1f1f1f]">
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><Mail size={14}/></div>
                    {user?.email || 'user@example.com'}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><Phone size={14}/></div>
                    +1 (555) 123-4567
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><MapPin size={14}/></div>
                    San Francisco, CA
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Coding Activity Map (Cosmic Style) */}
          <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 mb-8 shadow-xl">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Zap size={18} className="text-amber-400" />
                  Cosmic Activity Map
                </h2>
                <p className="text-xs text-[#666] mt-1">324 submissions in the last year</p>
              </div>
              <div className="flex gap-2 items-center text-xs text-[#555]">
                Less 
                <div className="w-3 h-3 rounded-sm bg-[#141414] border border-[#1f1f1f]"></div>
                <div className="w-3 h-3 rounded-sm bg-indigo-900/40 border border-indigo-500/20"></div>
                <div className="w-3 h-3 rounded-sm bg-indigo-600/60 border border-indigo-400/40"></div>
                <div className="w-3 h-3 rounded-sm bg-purple-500 border border-purple-400"></div>
                <div className="w-3 h-3 rounded-sm bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
                More
              </div>
            </div>

            <div className="overflow-x-auto pb-4 hide-scrollbar">
              <div className="inline-flex gap-[3px]">
                {Array.from({ length: 52 }).map((_, colIndex) => (
                  <div key={colIndex} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }).map((_, rowIndex) => {
                      const dayIndex = colIndex * 7 + rowIndex;
                      const level = activityData[dayIndex] || 0;
                      return (
                        <div 
                          key={rowIndex} 
                          className={`w-3 h-3 rounded-[3px] border transition-all duration-300 hover:scale-150 hover:z-20 cursor-crosshair ${getActivityColor(level)}`}
                          title={`${level > 0 ? level * 3 : 0} submissions on this day`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Stats & Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            
            {/* Problem Stats */}
            <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 shadow-xl flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
                  <Target size={18} className="text-emerald-400" />
                  Problem Solving
                </h2>
                <div className="flex items-center gap-8 mb-8">
                  {/* Donut Chart Mock */}
                  <div className="relative w-32 h-32 flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1a1a1a" strokeWidth="8" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#22c55e" strokeWidth="8" strokeDasharray="251" strokeDashoffset="150" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#eab308" strokeWidth="8" strokeDasharray="251" strokeDashoffset="200" strokeDashoffset={251 - (251 * 0.4)} className="origin-center rotate-[100deg]" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ef4444" strokeWidth="8" strokeDasharray="251" strokeDashoffset="251" strokeDashoffset={251 - (251 * 0.15)} className="origin-center rotate-[244deg]" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold text-white">450</span>
                      <span className="text-[10px] text-[#666] uppercase tracking-wider">Solved</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col gap-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-emerald-400 font-medium">Easy</span>
                        <span className="text-white">200 / <span className="text-[#555]">500</span></span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: '40%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-amber-400 font-medium">Medium</span>
                        <span className="text-white">200 / <span className="text-[#555]">800</span></span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: '25%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-red-400 font-medium">Hard</span>
                        <span className="text-white">50 / <span className="text-[#555]">300</span></span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: '16%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Topics */}
            <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 shadow-xl">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
                <Code2 size={18} className="text-purple-400" />
                Top Skills
              </h2>
              <div className="flex flex-col gap-5">
                {[
                  { name: 'Arrays & Hashing', count: 120, total: 150, color: 'bg-indigo-500' },
                  { name: 'Dynamic Programming', count: 85, total: 120, color: 'bg-purple-500' },
                  { name: 'Graphs & Trees', count: 64, total: 100, color: 'bg-emerald-500' },
                  { name: 'Two Pointers', count: 42, total: 50, color: 'bg-amber-500' },
                  { name: 'Backtracking', count: 28, total: 40, color: 'bg-rose-500' },
                ].map(topic => (
                  <div key={topic.name}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#ccc]">{topic.name}</span>
                      <span className="text-[#888]"><span className="text-white">{topic.count}</span> problems</span>
                    </div>
                    <div className="h-2 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${topic.color} relative overflow-hidden`} style={{ width: `${(topic.count / topic.total) * 100}%` }}>
                        <div className="absolute inset-0 bg-white/20 w-1/2 -skew-x-12 translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </main>
      </div>
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes shimmer {
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
}
