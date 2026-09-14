import { X, Maximize2 } from 'lucide-react';

interface AITeacherHeaderProps {
  onClose: () => void;
  onExpand: () => void;
}

export function AITeacherHeader({ onClose, onExpand }: AITeacherHeaderProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#1e1e2a] flex-shrink-0 bg-[#0e0e18]">
      {/* Left: Avatar + title + status */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full overflow-hidden border border-violet-500/40 flex-shrink-0">
          <img src="/ai-teacher-avatar.jpg" alt="" className="w-full h-full object-cover object-top" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-xs font-semibold text-[#e8e8e8]">AI Teacher</span>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-[pulse_3s_ease-in-out_infinite]" />
            <span className="text-[10px] text-[#555]">Online</span>
          </div>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-0.5">
        {/* Expand to full view */}
        <button
          id="teacher-expand-btn"
          onClick={onExpand}
          aria-label="Expand teacher view"
          title="Open full teacher experience"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-[#444]
            hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
        >
          <Maximize2 size={13} />
        </button>

        {/* Close */}
        <button
          id="teacher-close-btn"
          onClick={onClose}
          aria-label="Close AI Teacher"
          title="Close"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-[#444]
            hover:text-red-400 hover:bg-red-900/10 transition-all duration-150 cursor-pointer"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
