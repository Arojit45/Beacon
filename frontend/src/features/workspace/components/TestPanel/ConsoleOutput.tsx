import type { ConsoleOutput as ConsoleOutputType } from '@/features/workspace/types/workspace.types';
import { Terminal } from 'lucide-react';

interface ConsoleOutputProps {
  output: ConsoleOutputType | null;
}

export function ConsoleOutput({ output }: ConsoleOutputProps) {
  if (!output) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-[#555]">
        <Terminal size={14} />
        <span>Run your code to see output here.</span>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3 slide-up">
      <div>
        <p className="text-xs text-[#555] mb-1">Output</p>
        <p className="text-sm font-mono text-[#e8e8e8] bg-[#1a1a1a] px-3 py-2 rounded-lg border border-[#252525]">
          {output.output}
        </p>
      </div>
      <div>
        <p className="text-xs text-[#555] mb-1">Expected</p>
        <p className="text-sm font-mono text-[#aaa] bg-[#1a1a1a] px-3 py-2 rounded-lg border border-[#252525]">
          {output.expected}
        </p>
      </div>
    </div>
  );
}
