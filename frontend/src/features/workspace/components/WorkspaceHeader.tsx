import { AlignJustify, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { fetchBookmarkStatus, toggleBookmark } from '@/features/problems/api/bookmarkApi';
import { cn } from '@/lib/utils';

interface WorkspaceHeaderProps {
  problemId?: number;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
}

export function WorkspaceHeader({ problemId, onPrevProblem, onNextProblem }: WorkspaceHeaderProps) {
  const navigate = useNavigate();
  const [bookmarked, setBookmarked] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!problemId) return;
    fetchBookmarkStatus(problemId)
      .then(setBookmarked)
      .catch(() => {});
  }, [problemId]);

  const handleBookmark = async () => {
    if (!problemId || toggling) return;
    setToggling(true);
    const prev = bookmarked;
    setBookmarked(!prev); // Optimistic UI
    try {
      const res = await toggleBookmark(problemId, prev);
      setBookmarked(res);
    } catch {
      setBookmarked(prev); // Revert on failure
    } finally {
      setToggling(false);
    }
  };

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

      {/* Bookmark Toggle */}
      {problemId && (
        <button
          onClick={handleBookmark}
          disabled={toggling}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark this problem'}
          className={cn(
            'flex items-center justify-center p-1.5 rounded-lg transition-all duration-150 cursor-pointer ml-1',
            bookmarked
              ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 hover:text-amber-300'
              : 'text-[#666] hover:text-[#ccc] hover:bg-white/5',
            toggling && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      )}
    </div>
  );
}
