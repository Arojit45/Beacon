import { AlignJustify, ChevronLeft, ChevronRight } from 'lucide-react';

interface WorkspaceHeaderProps {
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
}

export function WorkspaceHeader({ onPrevProblem, onNextProblem }: WorkspaceHeaderProps) {
  return (
    <div className="h-12 flex items-center px-3 gap-2 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0">
      {/* Problem list button */}
      <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#888] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer text-sm font-medium">
        <AlignJustify size={15} />
        <span>Problem List</span>
      </button>

      {/* Prev / Next */}
      <div className="flex items-center border border-[#2a2a2a] rounded-lg overflow-hidden">
        <button
          onClick={onPrevProblem}
          className="p-1.5 text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer border-r border-[#2a2a2a]"
          title="Previous problem"
        >
          <ChevronLeft size={15} />
        </button>
        <button
          onClick={onNextProblem}
          className="p-1.5 text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer"
          title="Next problem"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
