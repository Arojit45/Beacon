import { Tabs } from '@/components/ui/Tabs';
import { TestcaseTab } from './TestcaseTab';
import { RunResultPanel } from '../RunResult';
import type {
  TestCase,
  ActiveRunTab,
  RunState,
} from '@/features/workspace/types/workspace.types';

interface TestPanelProps {
  testCases: TestCase[];
  activeTestCaseId: string;
  activeTab: ActiveRunTab;
  run: RunState;
  onTabChange: (tab: ActiveRunTab) => void;
  onSelectTestCase: (id: string) => void;
  onInputChange: (caseId: string, field: string, value: string) => void;
  onAddTestCase: () => void;
  onRemoveTestCase: (id: string) => void;
}

const RUN_TABS = [
  { id: 'testcase' as const, label: 'Testcase' },
  { id: 'result'   as const, label: 'Result' },
];

/**
 * TestPanel — bottom-right panel for the Run workflow ONLY.
 *
 * Testcase tab: editable test cases (user can modify inputs, add/remove cases).
 * Result tab:   RunResultPanel showing the run output per test case.
 *
 * This panel has ZERO connection to the Submit workflow.
 * Submission lives in the left ProblemPanel → Submission tab.
 */
export function TestPanel({
  testCases,
  activeTestCaseId,
  activeTab,
  run,
  onTabChange,
  onSelectTestCase,
  onInputChange,
  onAddTestCase,
  onRemoveTestCase,
}: TestPanelProps) {
  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] overflow-hidden">
      {/* Tabs header */}
      <div className="border-b border-[#1f1f1f] px-2 flex-shrink-0">
        <Tabs
          tabs={RUN_TABS}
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
            onAddTestCase={onAddTestCase}
            onRemoveTestCase={onRemoveTestCase}
          />
        ) : (
          <RunResultPanel run={run} />
        )}
      </div>
    </div>
  );
}
