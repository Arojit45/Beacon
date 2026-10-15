// ─── Difficulty ───────────────────────────────────────────────────────────────
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

// ─── Topic Tag ────────────────────────────────────────────────────────────────
export interface TopicTag {
  id: string;
  name: string;
  slug: string;
}

// ─── Problem ──────────────────────────────────────────────────────────────────
export interface Problem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  topic: string;
  constraints: string[];
  companies?: string[];
  apiTestCases?: { id: number; input: string; expectedOutput: string }[];
  slug?: string;
  topicTags?: { id: string; name: string; slug: string }[];
  examples?: Example[];
  likes?: number;
  dislikes?: number;
  isPremium?: boolean;
}

export interface Example {
  id: number;
  input: string;
  output: string;
  explanation?: string;
}

// ─── Language ─────────────────────────────────────────────────────────────────
export type SupportedLanguage = 'JAVA' | 'PYTHON' | 'C' | 'CPP' | 'JAVASCRIPT';

export interface Language {
  id: SupportedLanguage;
  label: string;
  monacoLanguage: string;
}

// ─── Test Case (for the Run / testcase tab) ───────────────────────────────────
export interface TestCase {
  id: string;
  label: string;
  inputs: Record<string, string>;
  expectedOutput?: string;
}

// ─── Submission — status enum (shared with Run results) ──────────────────────
export type SubmissionStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WRONG_ANSWER'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR';

// ─── Submission — WebSocket push types ───────────────────────────────────────
export interface SubmissionWsTestCase {
  id: number;
  input: string;
  expectedOutput: string;
  visibility: 'EXAMPLE' | 'PUBLIC' | 'HIDDEN';
}

export interface SubmissionResultMeta {
  executionTime: number;                      // seconds, e.g. 0.13
  memoryUsed: number;                         // bytes, e.g. 15952
  testCase: SubmissionWsTestCase[];
  errorTestcase: SubmissionWsTestCase | null;
  actualResultOfTheErrorTestcase: string | null;  // user code's actual output for the failing test case
  totalTestcase: number;
  testcasePass: number;
}

export interface SubmissionWsResult {
  id: number;
  status: SubmissionStatus;
  language: string;
  sourceCode: string;
  submittedAt: string;
  submissionResultMetaDTo: SubmissionResultMeta | null;
}

// ─── Submission State machine ─────────────────────────────────────────────────
export type SubmissionState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'done'; data: SubmissionWsResult };

// ─── Past Submission (list item from GET /submission/problem/:id) ─────────────
export interface PastSubmission {
  submissionId: number;  // backend-provided submission ID
  status: SubmissionStatus;
  language: string;
  executionTime: number;
  memoryUsed: number;
  submittedAt: string;
}

// ─── Submission Detail (from GET /submission/:id) ─────────────────────────────
export interface SubmissionDetail {
  id: number;
  sourceCode: string;
  status: SubmissionStatus;
  executionTime: number;
  memoryUsed: number;
  submittedAt: string;
}

// ─── Run — Request types ──────────────────────────────────────────────────────
/** Each test case sent to the run API — just the raw stdin string */
export interface RunTestCaseReq {
  stdin: string;
}

/** Full run request payload */
export interface RunReq {
  ProblemId: number;
  language: string;
  sourceCode: string;        // inner method body only (same as submit)
  testCases: RunTestCaseReq[];
}

// ─── Run — Response types ─────────────────────────────────────────────────────
/** Result for a single test case from the run API */
export interface RunTestCaseResult {
  stdin: string;
  userOutput: string;
  refOutput: string;
  status: SubmissionStatus;
  time: string;
}

/** Full run response */
export interface RunResponse {
  source: string;
  runFinalResponseTestcasesDtos: RunTestCaseResult[];
}

// ─── Run State machine (independent from Submission) ─────────────────────────
export type RunState =
  | { phase: 'idle' }
  | { phase: 'running' }
  | { phase: 'done'; data: RunResponse };

// ─── Console Output ───────────────────────────────────────────────────────────
export interface ConsoleOutput {
  output: string;
  expected: string;
}

// ─── Workspace State ──────────────────────────────────────────────────────────
export type ActiveEditorTab = 'console' | 'testcase' | 'debugger';
export type ActiveRunTab = 'testcase' | 'result';   // bottom-right panel tabs
export type ActiveProblemTab = 'description' | 'submission' | 'notes' | 'record';  // left panel tabs

export interface WorkspaceState {
  problem: Problem;
  language: Language;
  code: string;
  testCases: TestCase[];
  activeTestCaseId: string;
  activeProblemTab: ActiveProblemTab;
  activeEditorTab: ActiveEditorTab;
  activeRunTab: ActiveRunTab;     // controls bottom-right Run panel
  submission: SubmissionState;
  run: RunState;                  // completely separate from submission
  consoleOutput: ConsoleOutput | null;
  isSaved: boolean;
  isRunning: boolean;
}
