import { API_BASE_URL } from "@/config";
const BASE = `${API_BASE_URL}/beacon/api/v1/user/note`;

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

/** Shape returned by GET /mynotes */
export interface MyNote {
  problemId: number;
  title: string;
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  status: 'Solved' | 'Unsolved' | 'Attempted';
  submitAt: string | null;
  notes: string;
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

/**
 * Fetch all notes for the authenticated user.
 * GET /mynotes — user identity from session cookie.
 */
export async function fetchMyNotes(): Promise<MyNote[]> {
  const res = await fetch(`${BASE}/mynotes`, {
    method: 'GET',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`My notes fetch failed: ${res.status}`);
  return res.json();
}

/**
 * Delete a note by problemId.
 * DELETE /{problemId}
 */
export async function deleteNote(problemId: number): Promise<void> {
  const res = await fetch(`${BASE}/${problemId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`Note delete failed: ${res.status}`);
}
