import { AlignJustify, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WorkspaceHeaderProps {
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
}

export function WorkspaceHeader({ onPrevProblem, onNextProblem }: WorkspaceHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2">
      {/* Problem list button – navigates back to / */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#888] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer text-sm font-medium"
      >
        <AlignJustify size={15} />
        <span>Problem List</span>
      </button>

      {/* Prev / Next */}
      <div className="flex items-center border border-[#2a2a2a] rounded-lg overflow-hidden ml-1">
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
