import { Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function StudyProgress() {
  const navigate = useNavigate();
  const solved = 24;
  const target = 50;
  const pct = Math.round((solved / target) * 100);

  return (
    <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <span className="text-sm font-semibold text-[#ccc]">Study Progress</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#555] border border-[#2a2a2a]">
          This Week
        </span>
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-4">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-xs text-[#555]">Solved</span>
          <span className="text-xs text-[#555]">
            <span className="text-base font-bold text-[#ccc]">{solved}</span>
            <span className="text-[#444]"> / {target} problems</span>
          </span>
        </div>
        {/* Track */}
        <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[10px] text-[#3a3a3a]">0</span>
          <span className="text-[10px] text-amber-500/70 font-semibold">{pct}%</span>
          <span className="text-[10px] text-[#3a3a3a]">{target}</span>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="mx-3 mb-3 px-3 py-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/15">
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Zap size={14} className="text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#ccc]">Ready to compete?</p>
            <p className="text-[11px] text-[#555] mt-0.5">Join a contest and challenge yourself!</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/contests')}
          className="mt-2.5 w-full py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/25 text-xs font-semibold text-amber-400 hover:bg-amber-500/30 transition-all cursor-pointer text-center"
        >
          🏆 Explore Contests
        </button>
      </div>
    </div>
  );
}
