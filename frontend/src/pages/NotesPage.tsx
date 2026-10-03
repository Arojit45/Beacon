import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle2, Circle, Clock, Sparkles, X, FileEdit } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NoteProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Solved' | 'Attempted' | 'Unsolved';
  notedAt: string;
  noteContent: string;
}

const MOCK_NOTES: NoteProblem[] = [
  { 
    id: '1', 
    title: 'Two Sum', 
    difficulty: 'Easy', 
    status: 'Solved', 
    notedAt: '2 hours ago',
    noteContent: 'Use a hash map to store the difference between the target and the current element. This brings the time complexity down from O(n^2) to O(n). Watch out for negative numbers as they are valid inputs.'
  },
  { 
    id: '42', 
    title: 'Trapping Rain Water', 
    difficulty: 'Hard', 
    status: 'Solved', 
    notedAt: '2 days ago',
    noteContent: 'The two-pointer approach is incredible here. Keep track of left_max and right_max. If left_max < right_max, process the left pointer, else process the right pointer. Water trapped at any index is min(left_max, right_max) - height[index]. Memory is O(1) instead of O(n) with the DP array approach!'
  },
  {
    id: '15',
    title: '3Sum',
    difficulty: 'Medium',
    status: 'Attempted',
    notedAt: '1 week ago',
    noteContent: 'Sort the array first. Iterate with i from 0 to n-2, and use two pointers (left=i+1, right=n-1). To avoid duplicates, skip identical values for i, left, and right pointers. Need to dry run the duplicate skipping logic again, kept getting TLE.'
  }
];

export function NotesPage() {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<NoteProblem | null>(null);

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
      <Sidebar activeItem="notes" />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        
        {/* Futuristic Ambient Background */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/5 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none" />
        <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-indigo-600/5 blur-[100px] pointer-events-none" />

        <AppHeader showSearch={false} />
        
        <main className="flex-1 min-w-0 overflow-y-auto px-8 py-10 relative z-10 scrollbar-hide scroll-smooth transform-gpu">
          <div className="max-w-4xl mx-auto">
            
            {/* Minimal Action Bar */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.05)]">
                  <FileText size={16} className="text-blue-500" />
                  <span className="text-blue-100">{MOCK_NOTES.length} Notes</span>
                </div>
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141414] border border-[#222] text-[#666] cursor-pointer hover:bg-[#1a1a1a] transition-colors">
                  Filter by Topic
                </div>
              </div>
              <div className="flex items-center">
                 <button className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-500/20 to-indigo-500/20 hover:from-blue-500/30 hover:to-indigo-500/30 border border-blue-500/30 text-blue-400 text-sm font-semibold transition-all duration-300 flex items-center gap-2 shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:shadow-[0_0_25px_rgba(59,130,246,0.2)]">
                   <Sparkles size={16} />
                   Review Notes
                 </button>
              </div>
            </div>

            {/* Notes List or Empty State */}
            {MOCK_NOTES.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-4 text-center mt-8 rounded-[2rem] bg-[#0a0a0a]/80 backdrop-blur-sm border border-dashed border-[#2a2a2a] relative overflow-hidden group transform-gpu">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                
                <div className="w-24 h-24 mb-8 rounded-full bg-[#111] flex items-center justify-center relative shadow-[0_0_50px_rgba(59,130,246,0.05)] border border-[#222]">
                  <div className="absolute inset-0 rounded-full border border-blue-500/20 animate-[ping_3s_ease-in-out_infinite]" />
                  <FileText size={36} className="text-[#555] group-hover:text-blue-400 transition-colors duration-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                </div>
                
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">No notes written yet</h3>
                <p className="text-[#777] max-w-md mb-10 leading-relaxed text-sm md:text-base">
                  You haven't added any notes. When solving problems in the codespace, jot down your thoughts and they will appear here!
                </p>
                
                <button
                  onClick={() => navigate('/dashboard')}
                  className="relative px-8 py-3.5 rounded-2xl bg-[#141414] border border-[#333] hover:border-blue-500/50 hover:bg-[#1a1a1a] text-[#eee] font-semibold transition-all duration-300 overflow-hidden flex items-center gap-3 shadow-lg hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:-translate-y-0.5 cursor-pointer"
                >
                  <Sparkles size={18} className="text-blue-400" />
                  Solve Problems
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {MOCK_NOTES.map((problem, index) => (
                  <div
                    key={problem.id}
                    onMouseEnter={() => setHoveredId(problem.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => setSelectedNote(problem)}
                    className="group relative flex items-center justify-between p-5 md:p-6 rounded-3xl bg-[#0a0a0a]/80 backdrop-blur-sm border border-[#1a1a1a] hover:border-blue-500/30 hover:bg-[#111111]/90 transition-all duration-300 cursor-pointer overflow-hidden isolate transform-gpu will-change-transform"
                    style={{
                      transform: hoveredId === problem.id ? 'translateY(-3px) scale(1.005)' : 'translateY(0) scale(1)',
                      boxShadow: hoveredId === problem.id 
                        ? '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 20px 0 rgba(59, 130, 246, 0.05) inset' 
                        : '0 4px 20px -10px rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    {/* Subtle Gradient Hover Effect */}
                    <div 
                      className={cn(
                        "absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"
                      )} 
                    />
                    
                    {/* Left Highlight Indicator */}
                    <div className={cn(
                      "absolute left-0 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full transition-all duration-500",
                      hoveredId === problem.id ? "h-1/2 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" : "h-0 bg-transparent"
                    )} />
                    
                    {/* Content */}
                    <div className="flex items-center gap-6 ml-2">
                      {/* Index or Icon placeholder */}
                      <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#141414] border border-[#222] items-center justify-center text-[#555] font-mono text-sm group-hover:text-blue-500/50 group-hover:border-blue-500/20 transition-colors">
                        {String(index + 1).padStart(2, '0')}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <h3 className="text-lg md:text-xl font-semibold text-[#e8e8e8] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-blue-200 transition-all duration-300">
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
                            {problem.notedAt}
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

                      {/* Action Button - FileEdit Icon instead of Chevron */}
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                        hoveredId === problem.id 
                          ? "bg-gradient-to-br from-blue-400 to-blue-600 text-black shadow-[0_0_20px_rgba(59,130,246,0.4)] scale-110" 
                          : "bg-[#141414] text-[#666] border border-[#2a2a2a] scale-100"
                      )}>
                        <FileEdit size={18} className={cn(
                          "transition-transform duration-500",
                          hoveredId === problem.id ? "scale-110" : "scale-100"
                        )} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* End of list flair */}
            {MOCK_NOTES.length > 0 && (
              <div className="mt-12 flex justify-center pb-10">
                 <div className="w-1 h-1 rounded-full bg-[#333] shadow-[20px_0_0_#333,-20px_0_0_#333]"></div>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* Floating Note Modal Overlay */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setSelectedNote(null)}
          />
          
          {/* Modal Container */}
          <div className="relative w-full max-w-lg bg-[#0f0f0f] border border-[#1f1f1f] rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8),0_0_20px_rgba(59,130,246,0.1)] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Glow accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1f1f1f] bg-[#141414]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FileText className="text-blue-400" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white truncate max-w-[250px]">{selectedNote.title}</h3>
                  <p className="text-xs text-[#888]">{selectedNote.notedAt}</p>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setSelectedNote(null); }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#888] hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Scrollable Content */}
            <div className="px-6 py-6 overflow-y-auto custom-scrollbar max-h-[50vh]">
              <div className="text-[#ccc] text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {selectedNote.noteContent}
              </div>
            </div>
            
            {/* Footer with action */}
            <div className="px-6 py-4 border-t border-[#1f1f1f] bg-[#141414]/50 flex justify-end">
              <button
                onClick={() => navigate(`/codespace/${selectedNote.id}`)}
                className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-blue-500/10 hover:border-blue-500/30 text-white text-sm font-semibold transition-colors flex items-center gap-2"
              >
                Go to Codespace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
