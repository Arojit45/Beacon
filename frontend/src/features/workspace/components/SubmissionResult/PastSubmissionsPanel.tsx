import { useState, useEffect, useCallback } from 'react';
import {
  Clock, Zap, HardDrive, RefreshCw, Loader2,
  CheckCircle2, XCircle, AlertTriangle, Cpu, ChevronRight, History, AlertCircle,
} from 'lucide-react';
import type { PastSubmission, SubmissionStatus, SubmissionDetail } from '@/features/workspace/types/workspace.types';
import { fetchPastSubmissions, fetchSubmissionDetail } from '@/features/workspace/api/codespaceApi';
import { SubmissionDetailModal } from './SubmissionDetailModal';

interface PastSubmissionsPanelProps {
  problemId: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatMemory(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMs(ms: number): string {
  return `${ms} ms`;
}

function timeAgo(iso: string): string {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  } catch {
    return iso;
  }
}

// ─── Status config ────────────────────────────────────────────────────────────
type StatusMeta = { label: string; color: string; bg: string; border: string; dot: string; icon: React.ReactNode };

function getStatusMeta(status: SubmissionStatus): StatusMeta {
  const map: Partial<Record<SubmissionStatus, StatusMeta>> = {
    ACCEPTED: {
      label: 'Accepted', color: 'text-emerald-400', bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25', dot: 'bg-emerald-400',
      icon: <CheckCircle2 size={13} />,
    },
    REJECTED: {
      label: 'Wrong Answer', color: 'text-red-400', bg: 'bg-red-500/10',
      border: 'border-red-500/25', dot: 'bg-red-400',
      icon: <XCircle size={13} />,
    },
    WRONG_ANSWER: {
      label: 'Wrong Answer', color: 'text-red-400', bg: 'bg-red-500/10',
      border: 'border-red-500/25', dot: 'bg-red-400',
      icon: <XCircle size={13} />,
    },
    COMPILATION_ERROR: {
      label: 'Compile Error', color: 'text-purple-400', bg: 'bg-purple-500/10',
      border: 'border-purple-500/25', dot: 'bg-purple-400',
      icon: <Cpu size={13} />,
    },
    RUNTIME_ERROR: {
      label: 'Runtime Error', color: 'text-orange-400', bg: 'bg-orange-500/10',
      border: 'border-orange-500/25', dot: 'bg-orange-400',
      icon: <AlertTriangle size={13} />,
    },
    TIME_LIMIT_EXCEEDED: {
      label: 'TLE', color: 'text-amber-400', bg: 'bg-amber-500/10',
      border: 'border-amber-500/25', dot: 'bg-amber-400',
      icon: <Clock size={13} />,
    },
    MEMORY_LIMIT_EXCEEDED: {
      label: 'MLE', color: 'text-amber-400', bg: 'bg-amber-500/10',
      border: 'border-amber-500/25', dot: 'bg-amber-400',
      icon: <HardDrive size={13} />,
    },
    PENDING: {
      label: 'Pending', color: 'text-[#888]', bg: 'bg-white/5',
      border: 'border-white/10', dot: 'bg-[#666]',
      icon: <Clock size={13} />,
    },
    INTERNAL_ERROR: {
      label: 'Error', color: 'text-[#888]', bg: 'bg-white/5',
      border: 'border-white/10', dot: 'bg-[#666]',
      icon: <Cpu size={13} />,
    },
  };
  return map[status] ?? {
    label: status, color: 'text-[#888]', bg: 'bg-white/5',
    border: 'border-white/10', dot: 'bg-[#666]',
    icon: <Cpu size={13} />,
  };
}

// ─── Row component ────────────────────────────────────────────────────────────
function SubmissionRow({
  sub,
  index,
  onClick,
  isLoading,
}: {
  sub: PastSubmission;
  index: number;
  onClick: (sub: PastSubmission, index: number) => void;
  isLoading: boolean;
}) {
  const meta = getStatusMeta(sub.status);

  return (
    <button
      onClick={() => onClick(sub, index)}
      disabled={isLoading}
      className="w-full text-left group relative flex items-center gap-3 px-4 py-3 border-b border-[#161616] hover:bg-white/[0.03] transition-all duration-150 cursor-pointer disabled:cursor-wait"
      style={{ animation: `row-in 0.2s ease both ${index * 35}ms` }}
    >
      {/* Index */}
      <span className="text-[0.65rem] font-mono text-[#3e3e3e] w-5 text-right flex-shrink-0 select-none">
        {index + 1}
      </span>

      {/* Status badge */}
      <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${meta.bg} ${meta.border} flex-shrink-0`}>
        <span className={meta.color}>{meta.icon}</span>
        <span className={`text-[0.68rem] font-semibold ${meta.color}`}>{meta.label}</span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 ml-1 flex-1 min-w-0">
        <div className="flex items-center gap-1 text-[0.65rem] text-[#555]">
          <Zap size={10} className="text-amber-500/60 flex-shrink-0" />
          <span className="font-mono">{formatMs(sub.executionTime)}</span>
        </div>
        <div className="flex items-center gap-1 text-[0.65rem] text-[#555]">
          <HardDrive size={10} className="text-blue-500/60 flex-shrink-0" />
          <span className="font-mono">{formatMemory(sub.memoryUsed)}</span>
        </div>
      </div>

      {/* Time */}
      <span className="text-[0.62rem] font-mono text-[#444] flex-shrink-0">
        {timeAgo(sub.submittedAt)}
      </span>

      {/* Arrow */}
      {isLoading ? (
        <Loader2 size={12} className="text-[#444] animate-spin flex-shrink-0" />
      ) : (
        <ChevronRight size={12} className="text-[#333] group-hover:text-[#666] transition-colors flex-shrink-0" />
      )}
    </button>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────
export function PastSubmissionsPanel({ problemId }: PastSubmissionsPanelProps) {
  const [submissions, setSubmissions] = useState<PastSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);
  const [modalDetail, setModalDetail] = useState<SubmissionDetail | null>(null);

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchPastSubmissions(problemId)
      .then(setSubmissions)
      .catch(() => setError('Failed to load submission history.'))
      .finally(() => setIsLoading(false));
  }, [problemId]);

  useEffect(() => { load(); }, [load]);

  const handleRowClick = async (sub: PastSubmission, index: number) => {
    setLoadingRowId(index);
    try {
      const detail = await fetchSubmissionDetail(sub.submissionId);
      setModalDetail(detail);
    } catch {
      // Silently ignore — could show a toast here
    } finally {
      setLoadingRowId(null);
    }
  };

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-[#555]">
        <Loader2 size={22} className="animate-spin text-amber-500/70" />
        <p className="text-xs">Loading history…</p>
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
        <div className="w-10 h-10 rounded-full bg-[#1e1515] border border-red-500/20 flex items-center justify-center mb-1 text-red-400/90 shadow-sm">
          <AlertCircle size={18} />
        </div>
        <p className="text-sm text-[#ddd] font-medium">Unable to load submission history</p>
        <p className="text-xs text-[#666] max-w-[260px] leading-relaxed">
          Something went wrong while fetching your records. Please check your connection.
        </p>
        <button
          onClick={load}
          className="mt-1 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/30 rounded-lg transition-all cursor-pointer active:scale-95 shadow-sm"
        >
          <RefreshCw size={12} />
          Try Again
        </button>
      </div>
    );
  }

  // ── Empty ──
  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-5">
        <div className="w-10 h-10 rounded-full bg-[#1a1a1a] border border-[#252525] flex items-center justify-center mb-1">
          <History size={16} className="text-[#444]" />
        </div>
        <p className="text-sm text-[#555] font-medium">No submissions yet</p>
        <p className="text-xs text-[#3a3a3a] leading-relaxed">
          Submit your solution to see your history here.
        </p>
      </div>
    );
  }

  // ── List ──
  return (
    <>
      {/* Table header */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-[#1a1a1a] flex-shrink-0 bg-[#0f0f0f]">
        <span className="text-[0.58rem] text-[#3a3a3a] uppercase tracking-widest font-semibold w-5 text-right">#</span>
        <span className="text-[0.58rem] text-[#3a3a3a] uppercase tracking-widest font-semibold flex-shrink-0 w-[110px]">Status</span>
        <span className="text-[0.58rem] text-[#3a3a3a] uppercase tracking-widest font-semibold flex-1">Runtime · Memory</span>
        <span className="text-[0.58rem] text-[#3a3a3a] uppercase tracking-widest font-semibold">Time</span>
        <span className="w-3" />
      </div>

      <div className="flex-1 overflow-y-auto">
        {submissions.map((sub, i) => (
          <SubmissionRow
            key={i}
            sub={sub}
            index={i}
            onClick={handleRowClick}
            isLoading={loadingRowId === i}
          />
        ))}
      </div>

      {/* Detail modal */}
      {modalDetail && (
        <SubmissionDetailModal
          detail={modalDetail}
          onClose={() => setModalDetail(null)}
        />
      )}

      <style>{`
        @keyframes row-in {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
