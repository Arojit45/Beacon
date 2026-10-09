import { useParams, useNavigate } from 'react-router-dom';
import { useRef, useState, useCallback } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { WorkspaceHeader } from '@/features/workspace/components/WorkspaceHeader';
import { ProblemPanel } from '@/features/workspace/components/ProblemPanel/ProblemPanel';
import { EditorPanel, type EditorPanelHandle } from '@/features/workspace/components/EditorPanel/EditorPanel';
import { TestPanel } from '@/features/workspace/components/TestPanel/TestPanel';
import { useWorkspace } from '@/features/workspace/hooks/useWorkspace';
import { useAITeacher } from '@/features/ai-teacher/hooks/useAITeacher';
import { AITeacherFloatingWindow } from '@/features/ai-teacher/components/AITeacherFloatingWindow';

export function WorkspacePage() {
  // ── Route param ─────────────────────────────────────────────────────────────
  const { problemId } = useParams<{ problemId: string }>();
  const navigate = useNavigate();

  const numericProblemId = Number(problemId) || 1;
  const editorPanelRef = useRef<EditorPanelHandle>(null);

  // ── Workspace state + API + WebSocket ────────────────────────────────────────
  const { state, isLoading, loadError, actions, languages } = useWorkspace({
    problemId: numericProblemId,
  });

  // ── Navigation (prev / next — would need a problem list to be meaningful) ────
  const handlePrev = () => { navigate(-1); };
  const handleNext = () => { /* future: load next problemId */ };

  // ── AI Teacher ──────────────────────────────────────────────────────────────
  const { state: teacherState, actions: teacherActions } = useAITeacher({
    problem: state.problem,
    code: state.code,
    language: state.language,
    submissionResult: null,
  });

  const handleAskTeacher = useCallback(() => {
    if (teacherState.isOpen) {
      teacherActions.close();
    } else {
      teacherActions.open();
    }
  }, [teacherState.isOpen, teacherActions]);

  const handleOpenNotes = useCallback(() => {
    // Toggle: if already on notes tab, go back to description; otherwise open notes
    actions.setProblemTab(
      state.activeProblemTab === 'notes' ? 'description' : 'notes'
    );
  }, [state.activeProblemTab, actions]);

  // ── Panel resizing ──────────────────────────────────────────────────────────
  const [leftWidth, setLeftWidth] = useState(50);
  const [editorHeight, setEditorHeight] = useState(60);

  const containerRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  // Horizontal drag handler
  const isDraggingH = useRef(false);
  const onMouseDownH = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingH.current = true;
    const onMove = (ev: MouseEvent) => {
      if (!isDraggingH.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setLeftWidth(Math.min(70, Math.max(20, pct)));
    };
    const onUp = () => {
      isDraggingH.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  // Vertical drag handler
  const isDraggingV = useRef(false);
  const onMouseDownV = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingV.current = true;
    const onMove = (ev: MouseEvent) => {
      if (!isDraggingV.current || !rightColRef.current) return;
      const rect = rightColRef.current.getBoundingClientRect();
      const pct = ((ev.clientY - rect.top) / rect.height) * 100;
      setEditorHeight(Math.min(80, Math.max(20, pct)));
    };
    const onUp = () => {
      isDraggingV.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0d0d0d]">
      {/* Top navbar */}
      <AppHeader

        leftContent={
          <WorkspaceHeader
            problemId={numericProblemId}
            onPrevProblem={handlePrev}
            onNextProblem={handleNext}
          />
        }
      />

      {/* Workspace body — fills remaining screen height */}
      <div ref={containerRef} style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>

        {/* LEFT: Problem Description */}
        <div
          style={{ width: `${leftWidth}%`, flexShrink: 0, overflow: 'hidden', borderRight: '1px solid #1f1f1f' }}
        >
          <ProblemPanel
            problem={state.problem}
            problemId={numericProblemId}
            isLoading={isLoading}
            error={loadError}
            submission={state.submission}
            activeTab={state.activeProblemTab}
            onTabChange={actions.setProblemTab}
          />
        </div>

        {/* Horizontal drag handle */}
        <div
          onMouseDown={onMouseDownH}
          style={{ width: '4px', flexShrink: 0, cursor: 'col-resize', backgroundColor: 'transparent', zIndex: 10, touchAction: 'none' }}
          className="hover:bg-amber-500/50 active:bg-amber-500/70 transition-colors duration-150"
        />

        {/* RIGHT: Editor on top + Testcase on bottom */}
        <div
          ref={rightColRef}
          style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minWidth: 0 }}
        >
          {/* Top: Code Editor */}
          <div
            style={{ height: `${editorHeight}%`, flexShrink: 0, overflow: 'hidden', borderBottom: '1px solid #1f1f1f' }}
          >
            <EditorPanel
              ref={editorPanelRef}
              code={state.code}
              language={state.language}
              languages={languages}
              isSaved={state.isSaved}
              isRunning={state.isRunning}
              isSubmitting={state.submission.phase === 'submitting'}
              isTeacherOpen={teacherState.isOpen}
              isNotesOpen={state.activeProblemTab === 'notes'}
              onCodeChange={actions.setCode}
              onLanguageChange={actions.setLanguage}
              onRun={async () => {
                const formatted = await editorPanelRef.current?.formatAndGetCode();
                actions.runCode(formatted);
              }}
              onSubmit={async () => {
                const formatted = await editorPanelRef.current?.formatAndGetCode();
                actions.submitCode(formatted);
              }}
              onAskTeacher={handleAskTeacher}
              onOpenNotes={handleOpenNotes}
            />
          </div>

          {/* Vertical drag handle */}
          <div
            onMouseDown={onMouseDownV}
            style={{ height: '4px', flexShrink: 0, cursor: 'row-resize', backgroundColor: 'transparent', zIndex: 10, touchAction: 'none' }}
            className="hover:bg-amber-500/50 active:bg-amber-500/70 transition-colors duration-150"
          />

          {/* Bottom: Run testcases + Run results — submission is on left panel */}
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
            <TestPanel
              testCases={state.testCases}
              activeTestCaseId={state.activeTestCaseId}
              activeTab={state.activeRunTab}
              run={state.run}
              onTabChange={actions.setRunTab}
              onSelectTestCase={actions.setActiveTestCase}
              onInputChange={actions.updateTestCaseInput}
              onAddTestCase={actions.addTestCase}
              onRemoveTestCase={actions.removeTestCase}
            />
          </div>

        </div>
      </div>

      {/* AI Teacher floating window */}
      <AITeacherFloatingWindow
        state={teacherState}
        actions={teacherActions}
        problemTitle={state.problem.title}
        problemId={numericProblemId}
        language={state.language.label}
        code={state.code}
      />
    </div>
  );
}
