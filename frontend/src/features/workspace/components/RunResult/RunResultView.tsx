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
function TestCaseCard({ result, index }: { result: RunTestCaseResult; index: number }) {
  const cfg = STATUS_CFG[result.status] ?? STATUS_CFG.INTERNAL_ERROR;
  const isPassed = result.status === 'ACCEPTED';

  return (
    <div className={cn(
      'rounded-xl border overflow-hidden bg-[#111] transition-all duration-150',
      isPassed ? 'border-emerald-500/15' : 'border-red-500/15',
    )}>
      {/* Card header */}
      <div className={cn(
        'flex items-center justify-between px-3 py-2 border-b',
        isPassed ? 'border-emerald-500/10 bg-emerald-500/5' : 'border-red-500/10 bg-red-500/5',
      )}>
        <span className="text-[0.72rem] font-semibold text-[#888]">
          Case {index + 1}
        </span>
        <div className={cn('flex items-center gap-1.5 text-[0.72rem] font-semibold', cfg.color)}>
          {cfg.icon}
          <span>{cfg.label}</span>
          {result.time && (
            <span className="text-[#555] font-normal ml-1">· {result.time}</span>
          )}
        </div>
      </div>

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

// ─── Summary bar ──────────────────────────────────────────────────────────────
function SummaryBar({ results }: { results: RunTestCaseResult[] }) {
  const passed = results.filter((r) => r.status === 'ACCEPTED').length;
  const total = results.length;
  const allPassed = passed === total;

  return (
    <div className={cn(
      'flex items-center justify-between px-3 py-2 rounded-lg border text-xs mb-3',
      allPassed
        ? 'bg-emerald-500/8 border-emerald-500/20 text-emerald-400'
        : 'bg-red-500/8 border-red-500/15 text-red-400',
    )}>
      <span className="font-semibold">
        {allPassed ? '✓ All testcases passed' : `${total - passed} testcase${total - passed > 1 ? 's' : ''} failed`}
      </span>
      <span className="font-bold font-mono">
        {passed} / {total}
      </span>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function RunResultView({ data }: RunResultViewProps) {
  const results = data.runFinalResponseTestcasesDtos ?? [];

  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-xs text-[#555] italic">
        No results returned.
      </div>
    );
  }

  return (
    <div className="px-3 py-3 space-y-2.5">
      <SummaryBar results={results} />
      {results.map((result, i) => (
        <TestCaseCard key={i} result={result} index={i} />
      ))}
    </div>
  );
}
