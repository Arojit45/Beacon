// ─── Difficulty ───────────────────────────────────────────────────────────────
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

// ─── Topic Tag ────────────────────────────────────────────────────────────────
export interface TopicTag {
  id: string;
  name: string;
  slug: string;
}

// ─── Example ──────────────────────────────────────────────────────────────────
export interface Example {
  id: number;
  input: string;
  output: string;
  explanation?: string;
}

// ─── Constraint ───────────────────────────────────────────────────────────────
export interface Constraint {
  id: number;
  text: string; // supports LaTeX-style superscript notation
}

// ─── Problem ──────────────────────────────────────────────────────────────────
export interface Problem {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  description: string;
  topicTags: TopicTag[];
  examples: Example[];
  constraints: Constraint[];
  likes: number;
  dislikes: number;
  isPremium: boolean;
}

// ─── Language ─────────────────────────────────────────────────────────────────
export type SupportedLanguage =
  | 'java'
  | 'python'
  | 'python3'
  | 'cpp'
  | 'c'
  | 'javascript'
  | 'typescript'
  | 'golang'
  | 'rust'
  | 'kotlin';

export interface Language {
  id: SupportedLanguage;
  label: string;
  monacoLanguage: string;
}

// ─── Test Case ────────────────────────────────────────────────────────────────
export interface TestCase {
  id: string;
  label: string;
  inputs: Record<string, string>;
}

// ─── Submission Result ────────────────────────────────────────────────────────
export type SubmissionStatus = 'Accepted' | 'Wrong Answer' | 'TLE' | 'Runtime Error' | 'Pending';

export interface CaseResult {
  caseId: string;
  label: string;
  status: 'Passed' | 'Failed' | 'Error';
  timeMs: number;
}

export interface SubmissionResult {
  status: SubmissionStatus;
  runtimeMs: number;
  memoryMb: number;
  timestamp: string;
  caseResults: CaseResult[];
}

// ─── Console Output ───────────────────────────────────────────────────────────
export interface ConsoleOutput {
  output: string;
  expected: string;
}

// ─── Workspace State ──────────────────────────────────────────────────────────
export type ActiveEditorTab = 'console' | 'testcase' | 'debugger';
export type ActiveResultTab = 'testcase' | 'result';

export interface WorkspaceState {
  problem: Problem;
  language: Language;
  code: string;
  testCases: TestCase[];
  activeTestCaseId: string;
  activeEditorTab: ActiveEditorTab;
  activeResultTab: ActiveResultTab;
  submissionResult: SubmissionResult | null;
  consoleOutput: ConsoleOutput | null;
  isSaved: boolean;
  isRunning: boolean;
  isSubmitting: boolean;
}
