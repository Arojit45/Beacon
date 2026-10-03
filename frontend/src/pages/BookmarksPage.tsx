import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Bookmark as BookmarkIcon, CheckCircle2, Circle, Clock, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookmarkProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Solved' | 'Attempted' | 'Unsolved';
  bookmarkedAt: string;
}

const MOCK_BOOKMARKS: BookmarkProblem[] = [
  { id: '1', title: 'Two Sum', difficulty: 'Easy', status: 'Solved', bookmarkedAt: '2 hours ago' }
];

export function BookmarksPage() {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shadow-[0_0_10px_rgba(52,211,153,0.1)]';
      case 'Medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20 shadow-[0_0_10px_rgba(251,191,36,0.1)]';
      case 'Hard': return 'text-red-400 bg-red-400/10 border-red-400/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Solved': return <CheckCircle2 size={16} className="text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />;
      case 'Attempted': return <Clock size={16} className="text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" />;
      case 'Unsolved': return <Circle size={16} className="text-gray-500" />;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#050505]">
      <Sidebar activeItem="bookmarks" />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        
        {/* Futuristic Ambient Background */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-amber-600/5 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/5 blur-[120px] pointer-events-none" />
        <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-blue-600/5 blur-[100px] pointer-events-none" />

        <AppHeader showSearch={false} />
        
        <main className="flex-1 min-w-0 overflow-y-auto px-8 py-10 relative z-10 scrollbar-hide scroll-smooth transform-gpu">
          <div className="max-w-4xl mx-auto">
            
            {/* Minimal Action Bar */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
                  <BookmarkIcon size={16} className="text-amber-500" />
                  <span className="text-amber-100">{MOCK_BOOKMARKS.length} Bookmarks</span>
                </div>
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141414] border border-[#222] text-[#666] cursor-pointer hover:bg-[#1a1a1a] transition-colors">
                  Filter by Topic
                </div>
              </div>
              <div className="flex items-center">
                 <button className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/30 text-amber-400 text-sm font-semibold transition-all duration-300 flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:shadow-[0_0_25px_rgba(245,158,11,0.2)]">
                   <Sparkles size={16} />
                   Practice Mode
                 </button>
              </div>
            </div>

            {/* Bookmarks List or Empty State */}
            {MOCK_BOOKMARKS.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-4 text-center mt-8 rounded-[2rem] bg-[#0a0a0a]/80 backdrop-blur-sm border border-dashed border-[#2a2a2a] relative overflow-hidden group transform-gpu">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                
                <div className="w-24 h-24 mb-8 rounded-full bg-[#111] flex items-center justify-center relative shadow-[0_0_50px_rgba(245,158,11,0.05)] border border-[#222]">
                  <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-[ping_3s_ease-in-out_infinite]" />
                  <BookmarkIcon size={36} className="text-[#555] group-hover:text-amber-400 transition-colors duration-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                </div>
                
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">No saved problems yet</h3>
                <p className="text-[#777] max-w-md mb-10 leading-relaxed text-sm md:text-base">
                  You haven't bookmarked any challenges. Explore the problem set and save the ones you want to revisit or master!
                </p>
                
                <button
                  onClick={() => navigate('/dashboard')}
                  className="relative px-8 py-3.5 rounded-2xl bg-[#141414] border border-[#333] hover:border-amber-500/50 hover:bg-[#1a1a1a] text-[#eee] font-semibold transition-all duration-300 overflow-hidden flex items-center gap-3 shadow-lg hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:-translate-y-0.5 cursor-pointer"
                >
                  <Sparkles size={18} className="text-amber-400" />
                  Explore Problems
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {MOCK_BOOKMARKS.map((problem, index) => (
                  <div
                    key={problem.id}
                    onMouseEnter={() => setHoveredId(problem.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => navigate(`/codespace/${problem.id}`)}
                    className="group relative flex items-center justify-between p-5 md:p-6 rounded-3xl bg-[#0a0a0a]/80 backdrop-blur-sm border border-[#1a1a1a] hover:border-amber-500/30 hover:bg-[#111111]/90 transition-all duration-300 cursor-pointer overflow-hidden isolate transform-gpu will-change-transform"
                    style={{
                      transform: hoveredId === problem.id ? 'translateY(-3px) scale(1.005)' : 'translateY(0) scale(1)',
                      boxShadow: hoveredId === problem.id 
                        ? '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 20px 0 rgba(245, 158, 11, 0.05) inset' 
                        : '0 4px 20px -10px rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    {/* Subtle Gradient Hover Effect */}
                    <div 
                      className={cn(
                        "absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"
                      )} 
                    />
                    
                    {/* Left Highlight Indicator */}
                    <div className={cn(
                      "absolute left-0 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full transition-all duration-500",
                      hoveredId === problem.id ? "h-1/2 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" : "h-0 bg-transparent"
                    )} />
                    
                    {/* Content */}
                    <div className="flex items-center gap-6 ml-2">
                      {/* Index or Icon placeholder */}
                      <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#141414] border border-[#222] items-center justify-center text-[#555] font-mono text-sm group-hover:text-amber-500/50 group-hover:border-amber-500/20 transition-colors">
                        {String(index + 1).padStart(2, '0')}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <h3 className="text-lg md:text-xl font-semibold text-[#e8e8e8] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-amber-200 transition-all duration-300">
                          {problem.title}
                        </h3>
                        <div className="flex items-center gap-4 text-xs font-medium">
                          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/5">
                            {getStatusIcon(problem.status)}
                            <span className={cn(
                              problem.status === 'Solved' ? 'text-emerald-400' : 
                              problem.status === 'Attempted' ? 'text-amber-400' : 'text-gray-400'
                            )}>{problem.status}</span>
                          </span>
                          <span className="text-[#444] hidden xs:inline">•</span>
                          <span className="text-[#555] flex items-center gap-1">
                            <Clock size={12} />
                            {problem.bookmarkedAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side Actions & Badges */}
                    <div className="flex items-center gap-4 md:gap-6">
                      {/* Difficulty Badge */}
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-bold border tracking-wide uppercase",
                        getDifficultyColor(problem.difficulty)
                      )}>
                        {problem.difficulty}
                      </span>

                      {/* Action Button */}
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                        hoveredId === problem.id 
                          ? "bg-gradient-to-br from-amber-400 to-amber-600 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)] scale-110" 
                          : "bg-[#141414] text-[#666] border border-[#2a2a2a] scale-100"
                      )}>
                        <ChevronRight size={20} className={cn(
                          "transition-transform duration-500",
                          hoveredId === problem.id ? "translate-x-0.5" : "translate-x-0"
                        )} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* End of list flair */}
            {MOCK_BOOKMARKS.length > 0 && (
              <div className="mt-12 flex justify-center pb-10">
                 <div className="w-1 h-1 rounded-full bg-[#333] shadow-[20px_0_0_#333,-20px_0_0_#333]"></div>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
