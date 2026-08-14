import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { TestcaseTab } from './TestcaseTab';
import { ResultTab } from './ResultTab';
import type {
  TestCase,
  ActiveResultTab,
  SubmissionResult,
  ConsoleOutput,
} from '@/features/workspace/types/workspace.types';
import { Play, Send, Settings2 } from 'lucide-react';

interface TestPanelProps {
  testCases: TestCase[];
  activeTestCaseId: string;
  activeTab: ActiveResultTab;
  submissionResult: SubmissionResult | null;
  isRunning: boolean;
  isSubmitting: boolean;
  onTabChange: (tab: ActiveResultTab) => void;
  onSelectTestCase: (id: string) => void;
  onInputChange: (caseId: string, field: string, value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
}

const RESULT_TABS = [
  { id: 'testcase' as const, label: 'Testcase' },
  { id: 'result' as const, label: 'Result' },
];

export function TestPanel({
  testCases,
  activeTestCaseId,
  activeTab,
  submissionResult,
  isRunning,
  isSubmitting,
  onTabChange,
  onSelectTestCase,
  onInputChange,
  onRun,
  onSubmit,
}: TestPanelProps) {
  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] overflow-hidden">
      {/* Tabs header */}
      <div className="border-b border-[#1f1f1f] px-2 flex-shrink-0">
        <Tabs
          tabs={RESULT_TABS}
          active={activeTab}
          onChange={onTabChange}
          variant="underline"
        />
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'testcase' ? (
          <TestcaseTab
            testCases={testCases}
            activeId={activeTestCaseId}
            onSelect={onSelectTestCase}
            onInputChange={onInputChange}
          />
        ) : (
          <ResultTab result={submissionResult} isSubmitting={isSubmitting} />
        )}
      </div>

      {/* Run / Submit actions */}
      <div className="flex-shrink-0 border-t border-[#1f1f1f] px-3 py-3">
        <div className="flex items-center gap-2">
          <Button
            id="run-code-btn"
            variant="run"
            size="md"
            leftIcon={<Play size={13} fill="currentColor" />}
            loading={isRunning}
            onClick={onRun}
            className="flex-1"
          >
            {isRunning ? 'Running…' : 'Run'}
          </Button>
          <Button
            id="submit-code-btn"
            variant="submit"
            size="md"
            leftIcon={<Send size={13} />}
            loading={isSubmitting}
            onClick={onSubmit}
            className="flex-1"
          >
            {isSubmitting ? 'Submitting…' : 'Submit'}
          </Button>
          <button className="p-2 rounded-lg border border-[#2a2a2a] text-[#555] hover:text-[#aaa] hover:border-[#333] transition-all duration-150 cursor-pointer flex-shrink-0">
            <Settings2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
