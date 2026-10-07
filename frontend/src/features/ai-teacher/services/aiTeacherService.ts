import type { TeacherApiReqDto, TeacherApiResponse } from '../types/aiTeacher.types';

// ─────────────────────────────────────────────────────────────────────────────
// AI Teacher Service
//
// Sends messages to: POST http://localhost:8071/beacon/api/v1/ai/teacher/chat
//
// Request  → TeacherAiReqDto  (matches backend Java record)
// Response → TeacherAiResponse
// ─────────────────────────────────────────────────────────────────────────────

const AI_TEACHER_API = 'http://localhost:8071/beacon/api/v1/ai/teacher/chat';

// ─── Source code extraction ────────────────────────────────────────────────────
/**
 * Extracts only the inner body of `class Solution { ... }`.
 * This matches what the submission/run services send to the backend.
 *
 * For Python / JS (no class wrapper) it returns the full code.
 */
export function extractSolutionBody(fullCode: string): string {
  if (!fullCode.trim()) return '';

  // Match the content between the first `{` and the last matching `}` of class Solution
  const match = fullCode.match(/class\s+Solution\s*\{([\s\S]*)\}\s*$/);
  if (match && match[1] !== undefined) {
    return match[1].trim();
  }

  // For non-Java / non-C++ languages (Python, JS) there's no class wrapper
  return fullCode.trim();
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Send a message to the AI Teacher backend.
 *
 * @param req - Full request DTO matching TeacherAiReqDto on the backend
 * @returns Parsed TeacherApiResponse
 */
export async function sendTeacherMessage(req: TeacherApiReqDto): Promise<TeacherApiResponse> {
  const response = await fetch(AI_TEACHER_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',  // send session cookies for auth
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`AI Teacher API error ${response.status}: ${errorText}`);
  }

  const data: TeacherApiResponse = await response.json();
  return data;
}

/**
 * Build the API request DTO from workspace state.
 *
 * @param params - Problem ID, full editor code, language, message, input mode, avatar gender
 * @returns TeacherApiReqDto ready to send
 */
export function buildTeacherRequest(params: {
  problemId: number;
  fullCode: string;
  language: string;
  userMessage: string;
  isAudio: boolean;
  voiceArtist: 'MALE' | 'FEMALE';
}): TeacherApiReqDto {
  return {
    problemId: params.problemId,
    sourceCode: extractSolutionBody(params.fullCode),
    lang: params.language.toUpperCase(),
    userMessage: params.userMessage,
    isAudio: params.isAudio,
    voiceArtist: params.voiceArtist,
  };
}
