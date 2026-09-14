import { Lightbulb, Bug, BookOpen, BarChart2, Zap } from 'lucide-react';
import type { QuickActionType } from '../types/aiTeacher.types';

interface QuickAction {
  type: QuickActionType;
  label: string;
  icon: React.ReactNode;
  prompt: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    type: 'hint',
    label: 'Give me a hint',
    icon: <Lightbulb size={11} />,
    prompt: 'Can you give me a hint without revealing the full solution?',
  },
  {
    type: 'explain-mistake',
    label: 'Debug my code',
    icon: <Bug size={11} />,
    prompt: 'Can you help me debug my current code? I think something is wrong with my logic.',
  },
  {
    type: 'explain-concept',
    label: 'Explain concept',
    icon: <BookOpen size={11} />,
    prompt: 'Can you explain the key concept or data structure I should use for this problem?',
  },
  {
    type: 'analyze-approach',
    label: 'Analyze approach',
    icon: <Zap size={11} />,
    prompt: 'Can you analyze my current approach and tell me if I\'m on the right track?',
  },
  {
    type: 'help-complexity',
    label: 'Time complexity',
    icon: <BarChart2 size={11} />,
    prompt: 'What is the time and space complexity of my current solution? Can we do better?',
  },
];

interface AITeacherQuickActionsProps {
  onAction: (prompt: string) => void;
  disabled?: boolean;
}

export function AITeacherQuickActions({ onAction, disabled }: AITeacherQuickActionsProps) {
  return (
    <div className="flex flex-wrap gap-1.5 px-3 py-2 border-t border-[#1e1e2a]">
      {QUICK_ACTIONS.map((action) => (
        <button
          key={action.type}
          id={`quick-action-${action.type}`}
          onClick={() => onAction(action.prompt)}
          disabled={disabled}
          aria-label={action.label}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium
            bg-[#111118] border border-[#2a2a3a] text-[#666]
            hover:bg-violet-900/20 hover:border-violet-700/40 hover:text-violet-400
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-150 cursor-pointer"
        >
          {action.icon}
          {action.label}
        </button>
      ))}
    </div>
  );
}
