import { Code2 } from 'lucide-react';

interface AITeacherContextBadgeProps {
  problemTitle: string;
  language: string;
}

export function AITeacherContextBadge({ problemTitle, language }: AITeacherContextBadgeProps) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111118] border-b border-[#1e1e2a] text-[10px] text-[#555]">
      <Code2 size={10} className="text-violet-600 flex-shrink-0" />
      <span>
        Teacher is viewing:{' '}
        <span className="text-violet-400/80 font-medium">{problemTitle}</span>
        {' • '}
        <span className="text-[#666]">{language}</span>
      </span>
    </div>
  );
}
