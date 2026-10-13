// ─── My Submissions API ───────────────────────────────────────────────────────

import { API_BASE_URL } from '@/config';

const BASE = `${API_BASE_URL}/beacon/api/v1/code/submission`;
const COMMON_HEADERS = {
  'Content-Type': 'application/json',
  'API-VERSION': '1.0',
};

export type MySubmissionStatus =
  | 'ACCEPTED'
  | 'PENDING'
  | 'REJECTED'
  | 'WRONG_ANSWER'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR';

export type MySubmissionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

/** Shape returned by GET /submission/mysubmission?PageNo=1&PageLimit=10 */
export interface MySubmissionDto {
  problem_title: string;
  problemTopic: string;
  language: string;
  difficulty: MySubmissionDifficulty;
  executionTime: number;
  status: MySubmissionStatus;
  submissionDaysPass: number;
}

export async function fetchMySubmissions(
  pageNo: number,
  pageLimit: number,
): Promise<MySubmissionDto[]> {
  const url = `${BASE}/mysubmission?PageNo=${pageNo}&PageLimit=${pageLimit}`;
  const res = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: COMMON_HEADERS,
  });
  if (!res.ok) {
    throw new Error(`fetchMySubmissions failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}
