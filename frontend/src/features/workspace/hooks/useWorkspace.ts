import { useState, useCallback, useEffect } from 'react';
import type {
  WorkspaceState,
  Language,
  ActiveEditorTab,
  ActiveRunTab,
  ActiveProblemTab,
  Problem,
  TestCase,
  SubmissionState,
  SubmissionWsResult,
  RunState,
} from '../types/workspace.types';
import { SUPPORTED_LANGUAGES } from '../types/workspace.constants';
import {
  fetchCodespace,
  submitSolution,
  runSolution,
  extractInnerCode,
} from '../api/codespaceApi';
import { useWebSocket } from './useWebSocket';

const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES[0]; // JAVA

const DEFAULT_TEST_CASES: TestCase[] = [
  { id: 'case-1', label: 'Case 1', inputs: { input: '' } }
];

// ─── Build "class Solution { <signature> }" wrapper ──────────────────────────
function buildStarterCode(solutionSignature: string, languageId: string): string {
  if (languageId.toLowerCase().includes('python')) {
    return solutionSignature;
  }
  const indented = solutionSignature
    .split('\n')
    .map((line) => '    ' + line)
    .join('\n');
  return `class Solution {\n${indented}\n}`;
}

// ─── Normalise difficulty: EASY → Easy ───────────────────────────────────────
function normaliseDifficulty(d: string): Problem['difficulty'] {
  const map: Record<string, Problem['difficulty']> = {
    EASY: 'Easy',
    MEDIUM: 'Medium',
    HARD: 'Hard',
  };
  return map[d?.toUpperCase()] ?? 'Medium';
}

// ─── Parse multiline input "1 3\n2" → { input1: "1 3", input2: "2" } ─────────
// Handles both real newline characters AND literal "\n" strings sent by the API.
function parseInputFields(raw: string): Record<string, string> {
  // Normalise literal "\n" (two chars: backslash + n) to a real newline
  const normalised = raw.replace(/\\n/g, '\n');
  const lines = normalised.split('\n').filter((l) => l.trim() !== '');
  if (lines.length === 0) return { input: raw };
  if (lines.length === 1) return { input: lines[0] };
  const result: Record<string, string> = {};
  lines.forEach((line, i) => { result[`input${i + 1}`] = line; });
  return result;
}

/**
 * Reconstruct a raw stdin string from the editor test case inputs map.
 * Inverse of parseInputFields: { input1: "a", input2: "b" } → "a\nb"
 */
function buildStdin(inputs: Record<string, string>): string {
  return Object.values(inputs).join('\n');
}

const EMPTY_PROBLEM: Problem = {
  id: 0, title: '', difficulty: 'Medium',
  description: '', topic: '', constraints: [], apiTestCases: [],
};

const initialState: WorkspaceState = {
  problem: EMPTY_PROBLEM,
  language: DEFAULT_LANGUAGE,
  code: '',
  testCases: DEFAULT_TEST_CASES,
  activeTestCaseId: DEFAULT_TEST_CASES[0].id,
  activeProblemTab: 'description',
  activeEditorTab: 'console',
  activeRunTab: 'testcase',
  submission: { phase: 'idle' },
  run: { phase: 'idle' },
  consoleOutput: null,
  isSaved: true,
  isRunning: false,
};

interface UseWorkspaceOptions {
  problemId: number;
}

export function useWorkspace({ problemId }: UseWorkspaceOptions) {
  const [state, setState] = useState<WorkspaceState>(initialState);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // ── Load problem from API ─────────────────────────────────────────────────
  const loadProblem = useCallback(async (lang: Language) => {
    if (!problemId) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchCodespace(problemId, lang.id);

      const apiTestCases = (data.testCaseResDtoList ?? [])
        .filter((tc) => tc.testCaseVisibility === 'EXAMPLE')
        .map((tc) => ({
          id: tc.testCaseId,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        }));

      const testCases: TestCase[] = (data.testCaseResDtoList ?? [])
        .filter((tc) => tc.testCaseVisibility === 'EXAMPLE')
        .map((tc, i) => ({
          id: `case-${tc.testCaseId}`,
          label: `Case ${i + 1}`,
          inputs: parseInputFields(tc.input),
          expectedOutput: tc.expectedOutput,
        }));

      const problem: Problem = {
        id: data.problemId,
        title: data.title,
        description: data.description,
        topic: data.topic,
        difficulty: normaliseDifficulty(data.difficulty),
        constraints: data.constrain,
        companies: data.companies ?? [],
        apiTestCases,
        likes: 0,
        dislikes: 0,
      };

      const starterCode = buildStarterCode(data.solutionSignature, lang.id);
      const firstCaseId = testCases.length > 0 ? testCases[0].id : DEFAULT_TEST_CASES[0].id;

      setState((prev) => ({
        ...prev,
        problem,
        language: lang,
        code: starterCode,
        testCases: testCases.length > 0 ? testCases : DEFAULT_TEST_CASES,
        activeTestCaseId: firstCaseId,
        activeProblemTab: 'description',
        submission: { phase: 'idle' },
        run: { phase: 'idle' },
        activeRunTab: 'testcase',
        isSaved: true,
      }));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load problem');
    } finally {
      setIsLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    loadProblem(DEFAULT_LANGUAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemId]);

  // ── WebSocket — backend auto-pushes submission result ─────────────────────
  const handleSubmissionResult = useCallback((data: SubmissionWsResult) => {
    console.log('[Workspace] WS submission result — status:', data.status);
    setState((prev) => ({
      ...prev,
      submission: { phase: 'done', data },
      activeProblemTab: 'submission',
    }));
  }, []);

  useWebSocket({ onSubmissionResult: handleSubmissionResult, problemId });

  // ── Actions ───────────────────────────────────────────────────────────────
  const setLanguage = useCallback(
    (language: Language) => loadProblem(language),
    [loadProblem],
  );

  const setCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, code, isSaved: false }));
  }, []);

  const setActiveTestCase = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeTestCaseId: id }));
  }, []);

  const setEditorTab = useCallback((tab: ActiveEditorTab) => {
    setState((prev) => ({ ...prev, activeEditorTab: tab }));
  }, []);

  const setRunTab = useCallback((tab: ActiveRunTab) => {
    setState((prev) => ({ ...prev, activeRunTab: tab }));
  }, []);

  const setProblemTab = useCallback((tab: ActiveProblemTab) => {
    setState((prev) => ({ ...prev, activeProblemTab: tab }));
  }, []);

  const updateTestCaseInput = useCallback(
    (caseId: string, field: string, value: string) => {
      setState((prev) => ({
        ...prev,
        testCases: prev.testCases.map((tc) =>
          tc.id === caseId ? { ...tc, inputs: { ...tc.inputs, [field]: value } } : tc,
        ),
      }));
    },
    [],
  );

  const addTestCase = useCallback(() => {
    setState((prev) => {
      if (prev.testCases.length >= 5) return prev; // max 5 test cases

      const newId = `custom-${Date.now()}`;
      // Copy inputs template from the first test case, or use a default if empty
      const templateInputs = prev.testCases[0]?.inputs ?? { input: '' };
      const emptyInputs = Object.keys(templateInputs).reduce((acc, key) => {
        acc[key] = '';
        return acc;
      }, {} as Record<string, string>);

      const newCase: TestCase = {
        id: newId,
        label: `Case ${prev.testCases.length + 1}`,
        inputs: emptyInputs,
      };

      return {
        ...prev,
        testCases: [...prev.testCases, newCase],
        activeTestCaseId: newId, // auto-select the new one
      };
    });
  }, []);

  const removeTestCase = useCallback((id: string) => {
    setState((prev) => {
      if (prev.testCases.length <= 1) return prev; // must have at least 1

      const newTestCases = prev.testCases.filter((tc) => tc.id !== id);
      // Re-label them sequentially
      newTestCases.forEach((tc, idx) => {
        tc.label = `Case ${idx + 1}`;
      });

      return {
        ...prev,
        testCases: newTestCases,
        activeTestCaseId: prev.activeTestCaseId === id ? newTestCases[0].id : prev.activeTestCaseId,
      };
    });
  }, []);

  // ── RUN — sequential sync request, completely separate from submission ─────
  // Sends current state of test cases (user may have edited/removed some).
  // Switches bottom-right panel to Result tab while running.
  const runCode = useCallback(async (codeOverride?: string) => {
    setState((prev) => ({
      ...prev,
      run: { phase: 'running' },
      activeRunTab: 'result',    // switch to result tab in bottom-right panel
      isRunning: true,
    }));

    try {
      const innerCode = extractInnerCode(codeOverride ?? state.code, state.language.id);

      // Build stdin for each test case from current editor state
      const testCases = state.testCases.map((tc) => ({
        stdin: buildStdin(tc.inputs),
      }));

      console.log('[Workspace] Sending run request — testcases:', testCases.length);

      const result = await runSolution({
        ProblemId: state.problem.id,
        language: state.language.id,
        sourceCode: innerCode,
        testCases,
      });

      console.log('[Workspace] Run result received:', result);

      setState((prev) => ({
        ...prev,
        run: { phase: 'done', data: result },
        isRunning: false,
      }));
    } catch (err) {
      console.error('[Workspace] Run error:', err);
      setState((prev) => ({
        ...prev,
        run: { phase: 'idle' },
        isRunning: false,
        activeRunTab: 'testcase',  // go back if error
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.problem.id, state.language.id, state.code, state.testCases]);

  // ── SUBMIT — extract inner code, POST, wait for WS auto-push ─────────────
  const submitCode = useCallback(async (codeOverride?: string) => {
    setState((prev) => ({
      ...prev,
      submission: { phase: 'submitting' },
      activeProblemTab: 'submission',
    }));

    try {
      const innerCode = extractInnerCode(codeOverride ?? state.code, state.language.id);
      const submissionId = await submitSolution({
        ProblemId: state.problem.id,
        language: state.language.id,
        sourceCode: innerCode,
      });
      console.log('[Workspace] Submission created, id:', submissionId, '— waiting for WS push…');
    } catch (err) {
      console.error('[Workspace] Submit error:', err);
      setState((prev) => ({ ...prev, submission: { phase: 'idle' } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.problem.id, state.language.id, state.code]);

  const resetCode = useCallback(() => {
    loadProblem(state.language);
  }, [loadProblem, state.language]);

  return {
    state,
    isLoading,
    loadError,
    actions: {
      setLanguage,
      setCode,
      setActiveTestCase,
      setEditorTab,
      setRunTab,
      setProblemTab,
      updateTestCaseInput,
      addTestCase,
      removeTestCase,
      runCode,
      submitCode,
      resetCode,
    },
    languages: SUPPORTED_LANGUAGES,
  };
}
