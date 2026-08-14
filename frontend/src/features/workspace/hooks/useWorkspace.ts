import { useState, useCallback } from 'react';
import type {
  WorkspaceState,
  Language,
  ActiveEditorTab,
  ActiveResultTab,
} from '../types/workspace.types';
import {
  MOCK_PROBLEM,
  MOCK_TEST_CASES,
  MOCK_SUBMISSION_RESULT,
  MOCK_CONSOLE_OUTPUT,
  SUPPORTED_LANGUAGES,
  STARTER_CODE,
} from '../data/mockProblem';

const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES[0]; // Java

const initialState: WorkspaceState = {
  problem: MOCK_PROBLEM,
  language: DEFAULT_LANGUAGE,
  code: STARTER_CODE[DEFAULT_LANGUAGE.id],
  testCases: MOCK_TEST_CASES,
  activeTestCaseId: MOCK_TEST_CASES[0].id,
  activeEditorTab: 'console',
  activeResultTab: 'testcase',
  submissionResult: MOCK_SUBMISSION_RESULT,
  consoleOutput: MOCK_CONSOLE_OUTPUT,
  isSaved: true,
  isRunning: false,
  isSubmitting: false,
};

export function useWorkspace() {
  const [state, setState] = useState<WorkspaceState>(initialState);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({
      ...prev,
      language,
      code: STARTER_CODE[language.id] ?? prev.code,
      isSaved: false,
    }));
  }, []);

  const setCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, code, isSaved: false }));
  }, []);

  const setActiveTestCase = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeTestCaseId: id }));
  }, []);

  const setEditorTab = useCallback((tab: ActiveEditorTab) => {
    setState((prev) => ({ ...prev, activeEditorTab: tab }));
  }, []);

  const setResultTab = useCallback((tab: ActiveResultTab) => {
    setState((prev) => ({ ...prev, activeResultTab: tab }));
  }, []);

  const updateTestCaseInput = useCallback(
    (caseId: string, field: string, value: string) => {
      setState((prev) => ({
        ...prev,
        testCases: prev.testCases.map((tc) =>
          tc.id === caseId
            ? { ...tc, inputs: { ...tc.inputs, [field]: value } }
            : tc,
        ),
      }));
    },
    [],
  );

  const runCode = useCallback(() => {
    setState((prev) => ({ ...prev, isRunning: true, activeEditorTab: 'console' }));
    // Simulate async run
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        isRunning: false,
        consoleOutput: MOCK_CONSOLE_OUTPUT,
        isSaved: true,
      }));
    }, 1200);
  }, []);

  const submitCode = useCallback(() => {
    setState((prev) => ({ ...prev, isSubmitting: true, activeResultTab: 'result' }));
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        submissionResult: MOCK_SUBMISSION_RESULT,
        isSaved: true,
      }));
    }, 1800);
  }, []);

  const resetCode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      code: STARTER_CODE[prev.language.id] ?? '',
      isSaved: false,
    }));
  }, []);

  return {
    state,
    actions: {
      setLanguage,
      setCode,
      setActiveTestCase,
      setEditorTab,
      setResultTab,
      updateTestCaseInput,
      runCode,
      submitCode,
      resetCode,
    },
    languages: SUPPORTED_LANGUAGES,
  };
}
