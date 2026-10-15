import type { SubmissionWsResult, RunReq, RunResponse, PastSubmission, SubmissionDetail } from '../types/workspace.types';

import { API_BASE_URL } from '@/config';
import { normaliseApiString, normaliseApiStringArray } from '@/utils/stringUtils';

// ─── All URLs use API_BASE_URL ───────────────
const BASE_URL = `${API_BASE_URL}/beacon/api/v1/code/problem`;
const SUBMIT_URL = `${API_BASE_URL}/beacon/api/v1/code/submission/`;
const RUN_URL = `${API_BASE_URL}/beacon/api/v1/code/submission/run`;

// ─── Test case shape from backend ─────────────────────────────────────────────
export interface TestCaseResDto {
  testCaseId: number;
  input: string;
  expectedOutput: string;
  testCaseVisibility: 'EXAMPLE' | 'HIDDEN';
  problemSummaryDto: {
    problemId: number;
    problemTitle: string;
  };
}

// ─── Response shape from GET /problem/codespace/:id?lang=JAVA ─────────────────
export interface CodespaceApiResponse {
  problemId: number;
  title: string;
  description: string;
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  constrain: string[];
  companies: string[];
  solutionSignature: string;
  testCaseResDtoList: TestCaseResDto[];
}

const COMMON_HEADERS = {
  'Content-Type': 'application/json',
  'API-VERSION': '1.0',
};

export async function fetchCodespace(
  problemId: number,
  lang: string,
): Promise<CodespaceApiResponse> {
  const response = await fetch(
    `${BASE_URL}/codespace/${problemId}?lang=${encodeURIComponent(lang)}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: COMMON_HEADERS,
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch codespace: ${response.status} ${response.statusText}`,
    );
  }

  const data: CodespaceApiResponse = await response.json();

  // ── Normalise all string fields at the API boundary ────────────────────────
  // The backend serialises strings with literal escape sequences (e.g. "\n"
  // instead of a real newline). Fix them all here once so every consumer
  // (editor, description, examples, test cases) gets clean data automatically.
  data.title             = normaliseApiString(data.title);
  data.description       = normaliseApiString(data.description);
  data.topic             = normaliseApiString(data.topic);
  data.solutionSignature = normaliseApiString(data.solutionSignature);
  data.constrain         = normaliseApiStringArray(data.constrain);
  data.companies         = normaliseApiStringArray(data.companies ?? []);
  data.testCaseResDtoList = (data.testCaseResDtoList ?? []).map((tc) => ({
    ...tc,
    input:          normaliseApiString(tc.input),
    expectedOutput: normaliseApiString(tc.expectedOutput),
  }));

  return data;
}

// ─── Extract the method body from "class Solution { <body> }" ─────────────────
// The editor shows the full class; the backend only wants the method inside it.
export function extractInnerCode(fullCode: string, languageId: string): string {
  if (languageId.toLowerCase().includes('python')) {
    let cleanCode = fullCode.trim();
    // Legacy fallback: if the user's editor still has the old Java wrapper, strip it out.
    if (cleanCode.startsWith('class Solution {') && cleanCode.endsWith('}')) {
      const openBrace = cleanCode.indexOf('{');
      const closeBrace = cleanCode.lastIndexOf('}');
      const inner = cleanCode.slice(openBrace + 1, closeBrace);
      
      const lines = inner.split('\n');
      const nonEmpty = lines.filter(l => l.trim().length > 0);
      if (nonEmpty.length > 0) {
        const minIndent = Math.min(...nonEmpty.map(l => l.match(/^\s*/)?.[0].length || 0));
        return lines.map(l => l.startsWith(' '.repeat(minIndent)) ? l.slice(minIndent) : l).join('\n').trim();
      }
    }
    return cleanCode;
  }
  const openBrace = fullCode.indexOf('{');
  const closeBrace = fullCode.lastIndexOf('}');
  if (openBrace === -1 || closeBrace === -1) return fullCode.trim();
  
  const inner = fullCode.slice(openBrace + 1, closeBrace);
  
  // Dedent the inner code by finding the minimum indentation of non-empty lines
  const lines = inner.split('\n');
  const nonEmpty = lines.filter(l => l.trim().length > 0);
  if (nonEmpty.length === 0) return inner.trim();
  
  const minIndent = Math.min(...nonEmpty.map(l => l.match(/^\s*/)?.[0].length || 0));
  return lines.map(l => l.startsWith(' '.repeat(minIndent)) ? l.slice(minIndent) : l).join('\n').trim();
}

// ─── Submission ───────────────────────────────────────────────────────────────
export interface SubmissionReq {
  ProblemId: number;
  language: string;
  sourceCode: string;
}

export async function submitSolution(req: SubmissionReq): Promise<number> {
  const response = await fetch(SUBMIT_URL, {
    method: 'POST',
    credentials: 'include',
    headers: COMMON_HEADERS,
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    throw new Error(`Submit failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// ─── Run ───────────────────────────────────────────────────────────────────────
// Run is synchronous — backend returns results directly in the POST response.
// Test cases are the CURRENT state from the editor (user may have modified them).
// Each test case is sent as { stdin: "<raw input string>" }.
export async function runSolution(req: RunReq): Promise<RunResponse> {
  const response = await fetch(RUN_URL, {
    method: 'POST',
    credentials: 'include',
    headers: COMMON_HEADERS,
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    throw new Error(`Run failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export type { SubmissionWsResult };

// ─── Past submissions list for a problem ──────────────────────────────────────────
const PAST_SUBMISSIONS_URL = `${API_BASE_URL}/beacon/api/v1/code/submission/problem`;
const SUBMISSION_DETAIL_URL = `${API_BASE_URL}/beacon/api/v1/code/submission`;

export async function fetchPastSubmissions(problemId: number): Promise<PastSubmission[]> {
  try {
    const response = await fetch(`${PAST_SUBMISSIONS_URL}/${problemId}`, {
      method: 'GET',
      credentials: 'include',
      headers: COMMON_HEADERS,
    });

    // When a user has no previous submissions for this problem, the backend returns 400, 404, or 204
    if (response.status === 400 || response.status === 404 || response.status === 204) {
      return [];
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch past submissions: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return [];
    }

    const data = await response.json();
    if (Array.isArray(data)) {
      return data;
    }

    // Backend returned non-array (e.g. error message object or empty payload)
    return [];
  } catch (err: any) {
    if (err?.message?.includes('400') || err?.message?.includes('404')) {
      return [];
    }
    throw err;
  }
}

export async function fetchSubmissionDetail(submissionId: number): Promise<SubmissionDetail> {
  const response = await fetch(`${SUBMISSION_DETAIL_URL}/${submissionId}`, {
    method: 'GET',
    credentials: 'include',
    headers: COMMON_HEADERS,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch submission detail: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export type { SubmissionWsResult as SubmissionWsResultType };
