import { API_BASE_URL } from "@/config";
const BASE = `${API_BASE_URL}/beacon/api/v1/user/bookmark`;

const HEADERS = {
  'Content-Type': 'application/json',
  'API-VERSION': '1.0',
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BookmarkedProblem {
  problemId: number;
  title: string;
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  status: 'Solved' | 'Unsolved' | 'Attempted';
  submitAt: string | null;
}

/** Fetch bookmark status for a single problem. */
export async function fetchBookmarkStatus(problemId: number): Promise<boolean> {
  const res = await fetch(`${BASE}/${problemId}`, {
    method: 'GET',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Bookmark status fetch failed: ${res.status}`);
  const json = await res.json();
  return Boolean(json);
}

/** Toggle bookmark for a single problem. Returns true = now bookmarked, false = removed */
export async function toggleBookmark(problemId: number, isCurrentlyBookmarked: boolean): Promise<boolean> {
  const method = isCurrentlyBookmarked ? 'DELETE' : 'POST';
  const res = await fetch(`${BASE}/${problemId}`, {
    method,
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Bookmark toggle failed: ${res.status}`);
  
  const text = await res.text();
  if (text) {
    try {
      return Boolean(JSON.parse(text));
    } catch {
      return !isCurrentlyBookmarked;
    }
  }
  return !isCurrentlyBookmarked;
}

/**
 * Check bookmark status for multiple problems at once.
 * @param problemIds array of problem IDs
 * @returns Record<string, boolean> e.g. { "1": true, "2": false }
 */
export async function fetchBookmarkStatuses(
  problemIds: number[]
): Promise<Record<string, boolean>> {
  if (problemIds.length === 0) return {};
  const ids = problemIds.join(',');
  const res = await fetch(`${BASE}/all/${ids}`, {
    method: 'GET',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Bookmark status fetch failed: ${res.status}`);
  return res.json();
}

/**
 * Fetch paginated list of bookmarked problems.
 * @param pageNo  0-indexed page number (default 0)
 * @param pageLimit max items per page (default 5)
 */
export async function fetchBookmarkedProblems(
  pageNo = 0,
  pageLimit = 5
): Promise<BookmarkedProblem[]> {
  const res = await fetch(`${BASE}/view?pageNo=${pageNo}&pageLimit=${pageLimit}`, {
    method: 'GET',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Bookmarks fetch failed: ${res.status}`);
  return res.json();
}
