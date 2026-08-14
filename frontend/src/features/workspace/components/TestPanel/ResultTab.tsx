import type { SubmissionResult } from '@/features/workspace/types/workspace.types';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Clock, ArrowRight } from 'lucide-react';

interface ResultTabProps {
  result: SubmissionResult | null;
  isSubmitting: boolean;
}

const statusConfig = {
  Accepted: {
    icon: <CheckCircle2 size={18} />,
    className: 'text-green-400',
    bgClassName: 'bg-green-500/10 border-green-500/20',
  },
  'Wrong Answer': {
    icon: <XCircle size={18} />,
    className: 'text-red-400',
    bgClassName: 'bg-red-500/10 border-red-500/20',
  },
  TLE: {
    icon: <Clock size={18} />,
    className: 'text-amber-400',
    bgClassName: 'bg-amber-500/10 border-amber-500/20',
  },
  'Runtime Error': {
    icon: <XCircle size={18} />,
    className: 'text-red-400',
    bgClassName: 'bg-red-500/10 border-red-500/20',
  },
  Pending: {
    icon: <Clock size={18} />,
    className: 'text-[#888]',
    bgClassName: 'bg-white/5 border-white/10',
  },
};

export function ResultTab({ result, isSubmitting }: ResultTabProps) {
  if (isSubmitting) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#555]">Submitting…</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-[#444] italic">
        Submit your code to see results.
      </div>
    );
  }

  const config = statusConfig[result.status];

  return (
    <div className="p-3 space-y-4 slide-up">
      {/* Last run header */}
      <div>
        <p className="text-xs text-[#555] mb-2">
          Last Run{' '}
          <span className="text-[#444]">({result.timestamp})</span>
        </p>

        {/* Status */}
        <div
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border mb-3',
            config.bgClassName,
          )}
        >
          <span className={config.className}>{config.icon}</span>
          <span className={cn('text-base font-bold', config.className)}>
            {result.status}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-[#1a1a1a] border border-[#252525] rounded-lg p-3">
            <p className="text-[10px] text-[#555] uppercase tracking-wide mb-1">Runtime</p>
            <p className="text-lg font-bold text-[#e8e8e8]">
              {result.runtimeMs}{' '}
              <span className="text-xs text-[#555] font-normal">ms</span>
            </p>
          </div>
          <div className="bg-[#1a1a1a] border border-[#252525] rounded-lg p-3">
            <p className="text-[10px] text-[#555] uppercase tracking-wide mb-1">Memory</p>
            <p className="text-lg font-bold text-[#e8e8e8]">
              {result.memoryMb}{' '}
              <span className="text-xs text-[#555] font-normal">MB</span>
            </p>
          </div>
        </div>

        {/* Case results table */}
        <div className="border border-[#1f1f1f] rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1f1f1f] bg-[#1a1a1a]">
                <th className="text-left px-3 py-2 text-[#555] font-medium">Testcase</th>
                <th className="text-left px-3 py-2 text-[#555] font-medium">Status</th>
                <th className="text-right px-3 py-2 text-[#555] font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {result.caseResults.map((cr, idx) => (
                <tr
                  key={cr.caseId}
                  className={cn(
                    'border-b border-[#1a1a1a] last:border-0 transition-colors duration-100 hover:bg-white/2',
                  )}
                >
                  <td className="px-3 py-2 text-[#aaa]">{cr.label}</td>
                  <td className="px-3 py-2">
                    <span
                      className={cn(
                        'flex items-center gap-1 font-medium',
                        cr.status === 'Passed'
                          ? 'text-green-400'
                          : 'text-red-400',
                      )}
                    >
                      {cr.status === 'Passed' ? (
                        <CheckCircle2 size={11} />
                      ) : (
                        <XCircle size={11} />
                      )}
                      {cr.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-[#666]">
                    {cr.timeMs} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* View all submissions */}
        <button className="flex items-center gap-1.5 mt-3 text-xs text-[#555] hover:text-amber-400 transition-colors duration-150 cursor-pointer group">
          <span>View All Submissions</span>
          <ArrowRight
            size={11}
            className="group-hover:translate-x-0.5 transition-transform duration-150"
          />
        </button>
      </div>
    </div>
  );
}
