import { cn } from '@/lib/utils';
import { LayoutGrid, BoxSelect, Type, Hash, GitBranch, Share2, Sigma, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';

const ALL_TOPICS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Binary Search',
  'Two Pointers', 'Linked List', 'Stack', 'Heap', 'Backtracking', 'Math',
  'Graph', 'Tree', 'Greedy', 'Sorting', 'Sliding Window', 'Bit Manipulation',
];

const QUICK_TABS = [
  { name: 'All', count: '1000+', icon: LayoutGrid, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { name: 'Array', count: '180', icon: BoxSelect, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { name: 'String', count: '150', icon: Type, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { name: 'Hash Table', count: '90', icon: Hash, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { name: 'Dynamic Programming', count: '120', icon: GitBranch, color: 'text-sky-400', bg: 'bg-sky-400/10' },
  { name: 'Graph', count: '100', icon: Share2, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  { name: 'Math', count: '80', icon: Sigma, color: 'text-teal-400', bg: 'bg-teal-400/10' },
];

interface TopicTabsProps {
  activeTopic: string;
  onTopicChange: (topic: string) => void;
}

export function TopicTabs({ activeTopic, onTopicChange }: TopicTabsProps) {
  const [showMore, setShowMore] = useState(false);
  const moreTabs = ALL_TOPICS.filter(t => !QUICK_TABS.map(q => q.name).includes(t));

  return (
    <div className="flex flex-wrap items-center gap-3 py-6">
      {QUICK_TABS.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTopic === tab.name;
        return (
          <button
            key={tab.name}
            onClick={() => onTopicChange(tab.name)}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer min-w-[130px]',
              isActive
                ? 'border-amber-500/50 bg-[#1f1f1f] shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                : 'border-[#2a2a2a] bg-[#141414] hover:bg-[#1a1a1a] hover:border-[#3a3a3a]'
            )}
          >
            <div className={cn('flex items-center justify-center w-8 h-8 rounded-lg', tab.bg)}>
              <Icon size={16} className={tab.color} />
            </div>
            <div className="text-left flex flex-col">
              <span className={cn('text-sm font-semibold leading-tight', isActive ? 'text-[#eee]' : 'text-[#aaa]')}>{tab.name}</span>
              <span className="text-[11px] text-[#555] font-medium leading-tight">{tab.count}</span>
            </div>
          </button>
        );
      })}

      {/* More dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowMore(o => !o)}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer h-full',
            (!QUICK_TABS.find(t => t.name === activeTopic) && activeTopic !== 'All')
              ? 'border-amber-500/50 bg-[#1f1f1f]'
              : 'border-[#2a2a2a] bg-[#141414] hover:bg-[#1a1a1a] hover:border-[#3a3a3a]'
          )}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#222]">
            <MoreHorizontal size={16} className="text-[#888]" />
          </div>
          <span className="text-sm font-semibold text-[#aaa]">More</span>
        </button>
        {showMore && (
          <div className="absolute top-full right-0 mt-2 w-48 bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-y-auto max-h-64 fade-in">
            {moreTabs.map(tab => (
              <button
                key={tab}
                onClick={() => { onTopicChange(tab); setShowMore(false); }}
                className={cn(
                  'w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/5',
                  activeTopic === tab ? 'text-amber-500 bg-amber-500/5' : 'text-[#888]'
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
