import type {
  SubmissionStatus,
  SubmissionResultMeta,
  SubmissionWsTestCase,
} from '@/features/workspace/types/workspace.types';
import {
  XCircle, Clock, AlertTriangle, Cpu, WifiOff,
} from 'lucide-react';

interface RejectedViewProps {
  status: SubmissionStatus;
  meta: SubmissionResultMeta | null;
  submittedAt: string;
}

// ─── Status metadata — label, icon, colors ─────────────────────────────────
const STATUS_META: Record<
  Exclude<SubmissionStatus, 'ACCEPTED' | 'PENDING'>,
  { label: string; color: string; bg: string; border: string; icon: React.ReactNode }
> = {
  REJECTED: {
    label: 'Wrong Answer',
    color: 'text-red-400', bg: 'bg-red-500/8', border: 'border-red-500/20',
    icon: <XCircle size={16} />,
  },
  WRONG_ANSWER: {
    label: 'Wrong Answer',
    color: 'text-red-400', bg: 'bg-red-500/8', border: 'border-red-500/20',
    icon: <XCircle size={16} />,
  },
  COMPILATION_ERROR: {
    label: 'Compilation Error',
    color: 'text-purple-400', bg: 'bg-purple-500/8', border: 'border-purple-500/20',
    icon: <Cpu size={16} />,
  },
  RUNTIME_ERROR: {
    label: 'Runtime Error',
    color: 'text-orange-400', bg: 'bg-orange-500/8', border: 'border-orange-500/20',
    icon: <AlertTriangle size={16} />,
  },
  TIME_LIMIT_EXCEEDED: {
    label: 'Time Limit Exceeded',
    color: 'text-amber-400', bg: 'bg-amber-500/8', border: 'border-amber-500/20',
    icon: <Clock size={16} />,
  },
  MEMORY_LIMIT_EXCEEDED: {
    label: 'Memory Limit Exceeded',
    color: 'text-amber-400', bg: 'bg-amber-500/8', border: 'border-amber-500/20',
    icon: <Clock size={16} />,
  },
  INTERNAL_ERROR: {
    label: 'Internal Error',
    color: 'text-[#888]', bg: 'bg-white/5', border: 'border-white/10',
    icon: <WifiOff size={16} />,
  },
};

function formatMs(seconds: number): string {
  return `${(seconds * 1000).toFixed(0)} ms`;
}

function formatMemory(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// ─── Failing test case block ───────────────────────────────────────────────
function FailingTestCase({
  tc,
  actualOutput,
}: {
  tc: SubmissionWsTestCase;
  actualOutput: string | null;
}) {
  const inputLines = tc.input.split('\n').filter((l) => l.trim() !== '');

  return (
    <div className="rounded-xl border border-[#242424] bg-[#121212] overflow-hidden text-[0.78rem]">
      {/* Input */}
      <div className="px-3 py-2.5 border-b border-[#1e1e1e] space-y-1">
        {inputLines.map((line, i) => (
          <div key={i} className="flex items-baseline gap-2 font-mono">
            <span className="text-[#555] min-w-[4.5rem] text-right shrink-0">
              {i === 0 ? 'Input:' : ''}
            </span>
            <code className="text-[#c8c8c8] tracking-wide">{line}</code>
          </div>
        ))}
      </div>

      {/* Expected output */}
      <div className="px-3 py-2.5 border-b border-[#1e1e1e]">
        <div className="flex items-baseline gap-2 font-mono">
          <span className="text-[#555] min-w-[4.5rem] text-right shrink-0">Expected:</span>
          <code className="text-[#4ec9b0] font-medium tracking-wide">{tc.expectedOutput}</code>
        </div>
      </div>

      {/* Actual output from user code */}
      <div className="px-3 py-2.5">
        <div className="flex items-baseline gap-2 font-mono">
          <span className="text-[#555] min-w-[4.5rem] text-right shrink-0">Output:</span>
          {actualOutput != null && actualOutput.trim() !== '' ? (
            <code className="text-red-400 tracking-wide">{actualOutput}</code>
          ) : (
            <code className="text-[#444] tracking-wide">—</code>
          )}
        </div>
      </div>
    </div>
  );
}

export function RejectedView({ status, meta, submittedAt }: RejectedViewProps) {
  const key = status as keyof typeof STATUS_META;
  const cfg = STATUS_META[key] ?? STATUS_META.INTERNAL_ERROR;

  const passed = meta?.testcasePass ?? 0;
  const total = meta?.totalTestcase ?? 0;
  const errorTc = meta?.errorTestcase ?? null;

  return (
    <div className="px-3 py-3 space-y-3 animate-fade-in">
      {/* Status badge */}
      <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${cfg.bg} ${cfg.border}`}>
        <span className={cfg.color}>{cfg.icon}</span>
        <div>
          <p className={`text-[0.875rem] font-bold leading-none ${cfg.color}`}>{cfg.label}</p>
          <p className="text-[0.68rem] text-[#555] mt-0.5 font-mono">
            {new Date(submittedAt).toLocaleTimeString()}
          </p>
        </div>
        {total > 0 && (
          <span className={`ml-auto text-xs font-mono font-semibold ${cfg.color}`}>
            {passed}/{total}
          </span>
        )}
      </div>

      {/* Stats row */}
      {meta && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-[#555] uppercase tracking-widest mb-1">Runtime</p>
            <p className="text-sm font-bold text-[#e8e8e8] font-mono">
              {formatMs(meta.executionTime)}
            </p>
          </div>
          <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-[#555] uppercase tracking-widest mb-1">Memory</p>
            <p className="text-sm font-bold text-[#e8e8e8] font-mono">
              {formatMemory(meta.memoryUsed)}
            </p>
          </div>
        </div>
      )}

      {/* Failing test case */}
      {errorTc && (
        <div>
          <p className="text-[0.72rem] font-semibold text-[#666] uppercase tracking-wider mb-1.5">
            Failed on testcase
          </p>
          <FailingTestCase
            tc={errorTc}
            actualOutput={meta?.actualResultOfTheErrorTestcase ?? null}
          />
        </div>
      )}

      {/* No meta — show minimal info */}
      {!meta && (
        <p className="text-xs text-[#555] text-center italic py-4">
          No detailed results available.
        </p>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.35s ease-out both;
        }
      `}</style>
    </div>
  );
}
