import type { RunState } from '@/features/workspace/types/workspace.types';
import { RunLoading } from './RunLoading';
import { RunResultView } from './RunResultView';
import { Play } from 'lucide-react';

interface RunResultPanelProps {
  run: RunState;
}

/**
 * RunResultPanel — routes between Run phases in the bottom-right Result tab:
 *  idle    → "Hit Run to execute"
 *  running → sweeping scan-line animation
 *  done    → per-testcase result cards (no animation)
 */
export function RunResultPanel({ run }: RunResultPanelProps) {
  if (run.phase === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
        <div className="w-9 h-9 rounded-full bg-[#1a1a1a] border border-[#252525] flex items-center justify-center mb-1">
          <Play size={14} className="text-[#444] ml-0.5" />
        </div>
        <p className="text-sm text-[#555] font-medium">No output yet</p>
        <p className="text-xs text-[#3a3a3a] leading-relaxed">
          Click <span className="text-green-500/80 font-semibold">Run</span> to execute
          your code against the testcases below.
        </p>
      </div>
    );
  }

  if (run.phase === 'running') {
    return <RunLoading />;
  }

  return <RunResultView data={run.data} />;
}
