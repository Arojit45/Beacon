import type { Problem } from '@/features/workspace/types/workspace.types';
import { DifficultyBadge } from '@/components/ui/Badge';
import { Tag } from '@/components/ui/Tag';
import { ExampleBlock } from './ExampleBlock';
import { Bookmark, ThumbsUp, ThumbsDown, Star, RefreshCw } from 'lucide-react';
import { formatCount } from '@/lib/utils';

interface ProblemPanelProps {
  problem: Problem;
}

export function ProblemPanel({ problem }: ProblemPanelProps) {
  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f1f1f] flex-shrink-0">
        <div className="flex items-center gap-2">
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>
        <button className="p-1.5 rounded-lg text-[#555] hover:text-amber-500 hover:bg-amber-500/10 transition-all duration-150 cursor-pointer">
          <Bookmark size={15} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Title */}
        <h1 className="text-xl font-bold text-[#e8e8e8] leading-tight">
          {problem.title}
        </h1>

        {/* Topic tags */}
        <div className="flex flex-wrap gap-1.5">
          {problem.topicTags.map((tag) => (
            <Tag key={tag.id}>{tag.name}</Tag>
          ))}
        </div>

        {/* Description */}
        <div
          className="text-sm text-[#aaa] leading-relaxed problem-description"
          dangerouslySetInnerHTML={{
            __html: problem.description
              .replace(
                /<code>/g,
                '<code class="bg-[#1f1f1f] text-amber-400 px-1 py-0.5 rounded text-[12px] font-mono border border-[#2a2a2a]">',
              )
              .replace(/\n\n/g, '</p><p class="mt-3">'),
          }}
        />

        {/* Examples */}
        <div className="space-y-1">
          {problem.examples.map((example, i) => (
            <ExampleBlock key={example.id} example={example} index={i} />
          ))}
        </div>

        {/* Constraints */}
        <div>
          <p className="text-sm font-semibold text-[#e8e8e8] mb-2">Constraints:</p>
          <ul className="space-y-1">
            {problem.constraints.map((c) => (
              <li key={c.id} className="flex items-start gap-2 text-xs text-[#aaa]">
                <span className="text-[#555] mt-0.5 flex-shrink-0">•</span>
                <span
                  className="font-mono"
                  dangerouslySetInnerHTML={{ __html: c.text }}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Panel Footer */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-[#1f1f1f] flex-shrink-0">
        <button className="flex items-center gap-1.5 text-xs text-[#666] hover:text-green-400 transition-colors duration-150 cursor-pointer group">
          <ThumbsUp
            size={14}
            className="group-hover:scale-110 transition-transform duration-150"
          />
          <span>{formatCount(problem.likes)}</span>
        </button>
        <button className="flex items-center gap-1.5 text-xs text-[#666] hover:text-red-400 transition-colors duration-150 cursor-pointer group">
          <ThumbsDown
            size={14}
            className="group-hover:scale-110 transition-transform duration-150"
          />
          <span>{formatCount(problem.dislikes)}</span>
        </button>
        <div className="flex-1" />
        <button className="p-1.5 rounded-lg text-[#555] hover:text-amber-500 hover:bg-amber-500/10 transition-all duration-150 cursor-pointer">
          <Star size={14} />
        </button>
        <button className="p-1.5 rounded-lg text-[#555] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer">
          <RefreshCw size={14} />
        </button>
      </div>
    </div>
  );
}
