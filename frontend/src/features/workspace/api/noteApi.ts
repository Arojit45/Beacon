const BASE = 'http://localhost:8071/beacon/api/v1/user/note';

const HEADERS = {
  'Content-Type': 'application/json',
  'API-VERSION': '1.0',
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NoteResponse {
  /** The saved note content */
  contend: string;
  /**
   * true  → note exists in DB (may be empty string)
   * false → note has never been created for this problem
   */
  isExist: boolean;
}

// ─── API ──────────────────────────────────────────────────────────────────────

/**
 * Fetch the note for a problem.
 * Response: { contend: string, isExist: boolean }
 */
export async function fetchNote(problemId: number): Promise<NoteResponse> {
  const res = await fetch(`${BASE}/${problemId}`, {
    method: 'GET',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Note fetch failed: ${res.status}`);
  return res.json();
}

/**
 * Create or update a note (same endpoint for both).
 * Sends { problemId, content } — content may be empty string.
 */
export async function saveNote(problemId: number, content: string): Promise<NoteResponse> {
  const res = await fetch(`${BASE}/`, {
    method: 'POST',
    credentials: 'include',
    headers: HEADERS,
    body: JSON.stringify({ problemId, content }),
  });
  if (!res.ok) throw new Error(`Note save failed: ${res.status}`);
  return res.json();
}
