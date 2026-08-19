import { Tabs } from '@/components/ui/Tabs';
import { TestcaseTab } from './TestcaseTab';
import { ResultTab } from './ResultTab';
import type {
  TestCase,
  ActiveResultTab,
  SubmissionResult,
} from '@/features/workspace/types/workspace.types';
import { Settings2 } from 'lucide-react';

interface TestPanelProps {
  testCases: TestCase[];
  activeTestCaseId: string;
  activeTab: ActiveResultTab;
  submissionResult: SubmissionResult | null;
  isSubmitting: boolean;
  onTabChange: (tab: ActiveResultTab) => void;
  onSelectTestCase: (id: string) => void;
  onInputChange: (caseId: string, field: string, value: string) => void;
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
  isSubmitting,
  onTabChange,
  onSelectTestCase,
  onInputChange,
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
    </div>
  );
}
