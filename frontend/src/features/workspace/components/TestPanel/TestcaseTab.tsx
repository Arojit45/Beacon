import type { TestCase } from '@/features/workspace/types/workspace.types';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TestcaseTabProps {
  testCases: TestCase[];
  activeId: string;
  onSelect: (id: string) => void;
  onInputChange: (caseId: string, field: string, value: string) => void;
  onAddTestCase: () => void;
  onRemoveTestCase: (id: string) => void;
}

export function TestcaseTab({
  testCases,
  activeId,
  onSelect,
  onInputChange,
  onAddTestCase,
  onRemoveTestCase,
}: TestcaseTabProps) {
  const activeCase = testCases.find((tc) => tc.id === activeId);

  return (
    <div className="flex flex-col h-full">
      {/* Case selector tabs */}
      <div className="flex items-center gap-1.5 px-3 pt-3 pb-2 overflow-x-auto flex-nowrap scrollbar-hide">
        {testCases.map((tc) => {
          const isActive = tc.id === activeId;
          return (
            <div
              key={tc.id}
              className={cn(
                'group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0',
                isActive
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-[#1a1a1a] text-[#666] border border-[#252525] hover:text-[#aaa] hover:border-[#333]'
              )}
              onClick={() => onSelect(tc.id)}
            >
              <span>{tc.label}</span>
              {testCases.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTestCase(tc.id);
                  }}
                  className={cn(
                    'p-0.5 rounded-md hover:bg-black/20 transition-colors',
                    isActive ? 'text-amber-400/70 hover:text-amber-400' : 'text-[#555] hover:text-[#888]'
                  )}
                  title="Remove test case"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}

        {testCases.length < 5 && (
          <button
            onClick={onAddTestCase}
            title="Add test case"
            className="shrink-0 w-7 h-7 ml-1 flex items-center justify-center rounded-lg bg-[#1a1a1a] border border-[#252525] text-[#555] hover:text-amber-400 hover:border-amber-500/30 transition-all duration-150 cursor-pointer"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {/* Inputs */}
      {activeCase && (
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 slide-up">
          {Object.entries(activeCase.inputs).map(([field, value]) => (
            <div key={field}>
              <label className="text-xs text-[#666] mb-1.5 block font-medium">
                {field} =
              </label>
              <textarea
                value={value}
                onChange={(e) =>
                  onInputChange(activeCase.id, field, e.target.value)
                }
                rows={2}
                ref={(el) => {
                  if (el) {
                    el.style.height = 'auto';
                    el.style.height = `${el.scrollHeight}px`;
                  }
                }}
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = `${el.scrollHeight}px`;
                }}
                className="w-full bg-[#1a1a1a] border border-[#252525] rounded-lg px-3 py-2 text-sm font-mono text-[#e8e8e8] resize-none focus:outline-none focus:border-amber-500/50 focus:bg-[#1f1f1f] transition-all duration-150 placeholder-[#444] overflow-hidden"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
