import type { SubmissionState } from '@/features/workspace/types/workspace.types';
import { SubmissionLoading } from './SubmissionLoading';
import { AcceptedView } from './AcceptedView';
import { RejectedView } from './RejectedView';
import { Send } from 'lucide-react';

interface SubmissionResultPanelProps {
  submission: SubmissionState;
}

/**
 * SubmissionResultPanel — routes between the three submission phases:
 *  idle       → prompt to submit
 *  submitting → Neural Pulse loading animation
 *  done       → AcceptedView (ACCEPTED) or RejectedView (everything else)
 */
export function SubmissionResultPanel({ submission }: SubmissionResultPanelProps) {
  // ── Idle ──────────────────────────────────────────────────────────────────
  if (submission.phase === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
        <div className="w-10 h-10 rounded-full bg-[#1a1a1a] border border-[#252525] flex items-center justify-center mb-1">
          <Send size={16} className="text-[#444]" />
        </div>
        <p className="text-sm text-[#555] font-medium">No submission yet</p>
        <p className="text-xs text-[#3a3a3a] leading-relaxed">
          Click <span className="text-amber-500/80 font-semibold">Submit</span> to evaluate
          your code against all test cases.
        </p>
      </div>
    );
  }

  // ── Submitting (waiting for WS push) ──────────────────────────────────────
  if (submission.phase === 'submitting') {
    return <SubmissionLoading />;
  }

  // ── Done ─────────────────────────────────────────────────────────────────
  const { data } = submission;

  if (data.status === 'ACCEPTED') {
    return (
      <AcceptedView
        meta={data.submissionResultMetaDTo}
        submittedAt={data.submittedAt}
      />
    );
  }

  return (
    <RejectedView
      status={data.status}
      meta={data.submissionResultMetaDTo}
      submittedAt={data.submittedAt}
    />
  );
}
