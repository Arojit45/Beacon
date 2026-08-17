import { cn } from '@/lib/utils';
import { ALL_TOPICS } from '@/features/problems/data/mockProblems';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

const QUICK_TABS = ['All', 'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Graph', 'Math'];

interface TopicTabsProps {
  activeTopic: string;
  onTopicChange: (topic: string) => void;
}

export function TopicTabs({ activeTopic, onTopicChange }: TopicTabsProps) {
  const [showMore, setShowMore] = useState(false);
  const moreTabs = ALL_TOPICS.filter(t => !QUICK_TABS.includes(t));

  return (
    <div className="flex items-center gap-1 border-b border-[#1f1f1f] pb-0 -mx-4 px-4 overflow-x-auto scrollbar-hide">
      {QUICK_TABS.map(tab => (
        <button
          key={tab}
          onClick={() => onTopicChange(tab)}
          className={cn(
            'px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-150 cursor-pointer flex-shrink-0 -mb-px',
            activeTopic === tab
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-[#666] hover:text-[#ccc]',
          )}
        >
          {tab}
        </button>
      ))}

      {/* More dropdown */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => setShowMore(o => !o)}
          className={cn(
            'flex items-center gap-1 px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-150 cursor-pointer -mb-px',
            !QUICK_TABS.includes(activeTopic) && activeTopic !== 'All'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-[#666] hover:text-[#ccc]',
          )}
        >
          More
          <ChevronDown size={13} className={cn('transition-transform', showMore && 'rotate-180')} />
        </button>
        {showMore && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto max-h-64 fade-in">
            {moreTabs.map(tab => (
              <button
                key={tab}
                onClick={() => { onTopicChange(tab); setShowMore(false); }}
                className={cn(
                  'w-full text-left px-3.5 py-2 text-sm transition-colors hover:bg-white/5',
                  activeTopic === tab ? 'text-amber-500 bg-amber-500/5' : 'text-[#777]',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
