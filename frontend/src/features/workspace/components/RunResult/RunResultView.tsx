import { useState } from 'react';
import type { RunResponse, RunTestCaseResult, SubmissionStatus } from '@/features/workspace/types/workspace.types';
import { CheckCircle2, XCircle, Clock, AlertTriangle, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RunResultViewProps {
  data: RunResponse;
}

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CFG: Record<
  SubmissionStatus,
  { label: string; color: string; bg: string; border: string; icon: React.ReactNode }
> = {
  ACCEPTED:             { label: 'Passed',           color: 'text-emerald-400', bg: 'bg-emerald-500/8',  border: 'border-emerald-500/20', icon: <CheckCircle2 size={12} /> },
  REJECTED:             { label: 'Wrong Answer',     color: 'text-red-400',     bg: 'bg-red-500/8',      border: 'border-red-500/20',     icon: <XCircle size={12} /> },
  WRONG_ANSWER:         { label: 'Wrong Answer',     color: 'text-red-400',     bg: 'bg-red-500/8',      border: 'border-red-500/20',     icon: <XCircle size={12} /> },
  COMPILATION_ERROR:    { label: 'Compile Error',    color: 'text-purple-400',  bg: 'bg-purple-500/8',   border: 'border-purple-500/20',  icon: <Cpu size={12} /> },
  RUNTIME_ERROR:        { label: 'Runtime Error',    color: 'text-orange-400',  bg: 'bg-orange-500/8',   border: 'border-orange-500/20',  icon: <AlertTriangle size={12} /> },
  TIME_LIMIT_EXCEEDED:  { label: 'Time Limit',       color: 'text-amber-400',   bg: 'bg-amber-500/8',    border: 'border-amber-500/20',   icon: <Clock size={12} /> },
  MEMORY_LIMIT_EXCEEDED:{ label: 'Memory Limit',     color: 'text-amber-400',   bg: 'bg-amber-500/8',    border: 'border-amber-500/20',   icon: <Clock size={12} /> },
  INTERNAL_ERROR:       { label: 'Internal Error',   color: 'text-[#888]',      bg: 'bg-white/5',        border: 'border-white/10',       icon: <XCircle size={12} /> },
  PENDING:              { label: 'Pending',           color: 'text-[#888]',      bg: 'bg-white/5',        border: 'border-white/10',       icon: <Clock size={12} /> },
};

// ─── Single test case result card ─────────────────────────────────────────────
function TestCaseCard({ result }: { result: RunTestCaseResult }) {
  const isPassed = result.status === 'ACCEPTED';

  return (
    <div className={cn(
      'rounded-xl border overflow-hidden bg-[#111] transition-all duration-150',
      isPassed ? 'border-emerald-500/15' : 'border-red-500/15',
    )}>
      {/* Card body */}
      <div className="divide-y divide-[#1a1a1a]">
        {/* Input */}
        <div className="flex items-start gap-2 px-3 py-2 text-[0.76rem]">
          <span className="text-[#555] font-medium shrink-0 w-[5.5rem] text-right pt-px font-sans">
            Input
          </span>
          <code className="text-[#c8c8c8] font-mono leading-relaxed break-all">
            {result.stdin || '—'}
          </code>
        </div>

        {/* Your Output */}
        <div className="flex items-start gap-2 px-3 py-2 text-[0.76rem]">
          <span className="text-[#555] font-medium shrink-0 w-[5.5rem] text-right pt-px font-sans">
            Your Output
          </span>
          <code className={cn(
            'font-mono leading-relaxed break-all',
            isPassed ? 'text-emerald-400' : 'text-red-400',
          )}>
            {result.userOutput || '—'}
          </code>
        </div>

        {/* Expected Output */}
        <div className="flex items-start gap-2 px-3 py-2 text-[0.76rem]">
          <span className="text-[#555] font-medium shrink-0 w-[5.5rem] text-right pt-px font-sans">
            Expected
          </span>
          <code className="text-[#4ec9b0] font-mono leading-relaxed break-all">
            {result.refOutput || '—'}
          </code>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function RunResultView({ data }: RunResultViewProps) {
  const [activeTab, setActiveTab] = useState(0);
  const results = data.runFinalResponseTestcasesDtos ?? [];

  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-xs text-[#555] italic">
        No results returned.
      </div>
    );
  }

  const passed = results.filter((r) => r.status === 'ACCEPTED').length;
  const total = results.length;
  const allPassed = passed === total;
  const activeResult = results[activeTab];
  const activeCfg = STATUS_CFG[activeResult.status] ?? STATUS_CFG.INTERNAL_ERROR;

  return (
    <div className="flex flex-col h-full">
      {/* Summary Header */}
      <div className="px-3 pt-3 pb-2 flex-shrink-0 flex items-center justify-between">
        <div className={cn(
          'flex items-center gap-1.5 text-sm font-semibold',
          allPassed ? 'text-emerald-400' : 'text-red-400'
        )}>
          {allPassed ? '✓ Accepted' : '✗ Wrong Answer'}
          <span className="text-[#555] text-xs font-normal ml-2">
            {passed}/{total} cases passed
          </span>
        </div>
      </div>

      {/* Case Tabs (Horizontal) */}
      <div className="flex items-center gap-1.5 px-3 pb-2 flex-shrink-0 overflow-x-auto flex-nowrap scrollbar-hide">
        {results.map((r, i) => {
          const isPassed = r.status === 'ACCEPTED';
          const isSelected = i === activeTab;
          return (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0',
                isSelected
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-[#1a1a1a] text-[#666] border border-[#252525] hover:text-[#aaa] hover:border-[#333]'
              )}
            >
              <span className={cn('w-1.5 h-1.5 rounded-full', isPassed ? 'bg-emerald-500/80' : 'bg-red-500/80')} />
              Case {i + 1}
            </button>
          );
        })}
      </div>

      {/* Active Tab Result Body */}
      {activeResult && (
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 slide-up">
          {/* Status badge for this specific case */}
          <div className={cn(
            'flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium w-fit',
            activeCfg.bg, activeCfg.border, activeCfg.color
          )}>
            {activeCfg.icon}
            {activeCfg.label}
            {activeResult.time && (
              <span className="text-[#888] font-normal ml-1">· {activeResult.time}</span>
            )}
          </div>
          
          <TestCaseCard result={activeResult} />
        </div>
      )}
    </div>
  );
}
