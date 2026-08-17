import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { useParams, useNavigate } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { WorkspaceHeader } from '@/features/workspace/components/WorkspaceHeader';
import { ProblemPanel } from '@/features/workspace/components/ProblemPanel/ProblemPanel';
import { EditorPanel } from '@/features/workspace/components/EditorPanel/EditorPanel';
import { TestPanel } from '@/features/workspace/components/TestPanel/TestPanel';
import { useWorkspace } from '@/features/workspace/hooks/useWorkspace';
import { MOCK_PROBLEMS } from '@/features/problems/data/mockProblems';

export function WorkspacePage() {
  const { problemId } = useParams<{ problemId: string }>();
  const navigate = useNavigate();
  const { state, actions, languages } = useWorkspace();

  // Find current problem index for prev/next navigation
  const currentIndex = MOCK_PROBLEMS.findIndex(p => p.problemId === Number(problemId));
  const prevProblem = currentIndex > 0 ? MOCK_PROBLEMS[currentIndex - 1] : null;
  const nextProblem = currentIndex < MOCK_PROBLEMS.length - 1 ? MOCK_PROBLEMS[currentIndex + 1] : null;

  const handlePrev = () => { if (prevProblem) navigate(`/problems/${prevProblem.problemId}`); };
  const handleNext = () => { if (nextProblem) navigate(`/problems/${nextProblem.problemId}`); };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0d0d0d]">
      {/* Main workspace column */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top navbar with workspace nav injected on left */}
        <AppHeader
          showSearch={false}
          leftContent={
            <WorkspaceHeader
              onPrevProblem={handlePrev}
              onNextProblem={handleNext}
            />
          }
        />

        {/* 3-panel resizable layout */}
        <div className="flex-1 overflow-hidden">
          <PanelGroup
            orientation="horizontal"
            className="h-full"
            defaultLayout={{ 'problem-panel': 28, 'editor-panel': 42, 'test-panel': 30 }}
          >
            {/* Panel 1: Problem Description */}
            <Panel id="problem-panel" defaultSize="28%" minSize="18%" maxSize="45%">
              <div className="h-full border-r border-[#1f1f1f]">
                <ProblemPanel problem={state.problem} />
              </div>
            </Panel>

            <PanelResizeHandle className="panel-resize-handle" />

            {/* Panel 2: Code Editor */}
            <Panel id="editor-panel" defaultSize="42%" minSize="25%">
              <div className="h-full border-r border-[#1f1f1f]">
                <EditorPanel
                  code={state.code}
                  language={state.language}
                  languages={languages}
                  activeTab={state.activeEditorTab}
                  consoleOutput={state.consoleOutput}
                  isSaved={state.isSaved}
                  isRunning={state.isRunning}
                  onCodeChange={actions.setCode}
                  onLanguageChange={actions.setLanguage}
                  onTabChange={actions.setEditorTab}
                  onClearConsole={() => {}}
                />
              </div>
            </Panel>

            <PanelResizeHandle className="panel-resize-handle" />

            {/* Panel 3: Test Cases & Results */}
            <Panel id="test-panel" defaultSize="30%" minSize="20%" maxSize="45%">
              <TestPanel
                testCases={state.testCases}
                activeTestCaseId={state.activeTestCaseId}
                activeTab={state.activeResultTab}
                submissionResult={state.submissionResult}
                isRunning={state.isRunning}
                isSubmitting={state.isSubmitting}
                onTabChange={actions.setResultTab}
                onSelectTestCase={actions.setActiveTestCase}
                onInputChange={actions.updateTestCaseInput}
                onRun={actions.runCode}
                onSubmit={actions.submitCode}
              />
            </Panel>
          </PanelGroup>
        </div>
      </div>
    </div>
  );
}
