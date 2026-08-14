import type { Example } from '@/features/workspace/types/workspace.types';

interface ExampleBlockProps {
  example: Example;
  index: number;
}

export function ExampleBlock({ example, index }: ExampleBlockProps) {
  return (
    <div className="mb-4">
      <p className="text-sm font-semibold text-[#e8e8e8] mb-2">
        Example {index + 1}:
      </p>
      <div className="bg-[#1a1a1a] border border-[#252525] rounded-lg p-3 text-xs font-mono space-y-1.5">
        <div>
          <span className="text-[#666]">Input: </span>
          <span className="text-[#ccc]">{example.input}</span>
        </div>
        <div>
          <span className="text-[#666]">Output: </span>
          <span className="text-[#ccc]">{example.output}</span>
        </div>
        {example.explanation && (
          <div>
            <span className="text-[#666]">Explanation: </span>
            <span className="text-[#aaa]">{example.explanation}</span>
          </div>
        )}
      </div>
    </div>
  );
}
