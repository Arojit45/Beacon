import { API_BASE_URL } from "@/config";
const BASE_URL = `${API_BASE_URL}/beacon/api/v1/code/problem`;

// ─── Types matching backend response ──────────────────────────────────────────
export interface ProblemApiItem {
  problemId: number;
  title: string;
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  acceptance: number;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;         // current page (0-indexed)
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export type SortByOption = 'createdAt' | 'id';
export type SortDirOption = 'asc' | 'desc';

export interface FetchProblemsParams {
  title?: string;
  difficulty?: string;   // 'EASY' | 'MEDIUM' | 'HARD' or empty for all
  topic?: string;
  pageNo?: number;       // 0-indexed
  pageSize?: number;
  sortBy?: SortByOption;
  sortdir?: SortDirOption;
}

/** Build a query string, omitting undefined/empty values */
function buildQuery(params: Record<string, string | number | undefined>): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

export async function fetchProblems(
  params: FetchProblemsParams = {}
): Promise<PagedResponse<ProblemApiItem>> {
  const {
    title,
    difficulty,
    topic,
    pageNo = 0,
    pageSize = 10,
    sortBy = 'id',
    sortdir = 'asc',
  } = params;

  const query = buildQuery({
    title,
    difficulty,
    topic,
    pageNo,
    pageSize,
    sortBy,
    sortdir,
  });

  const response = await fetch(`${BASE_URL}/all${query}`, {
    method: 'GET',
    credentials: 'include',          // sends session cookie automatically
    headers: {
      'Content-Type': 'application/json',
      'API-VERSION': '1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch problems: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
