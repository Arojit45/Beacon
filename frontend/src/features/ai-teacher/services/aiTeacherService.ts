import { API_BASE_URL, API_VERSION } from "@/config";
import type { TeacherApiReqDto, TeacherApiResponse } from '../types/aiTeacher.types';

// ─────────────────────────────────────────────────────────────────────────────
// AI Teacher Service
//
// Sends messages to: POST ${API_BASE_URL}/beacon/api/v1/ai/teacher/chat
//
// Request  → TeacherAiReqDto  (matches backend Java record)
// Response → TeacherAiResponse
// ─────────────────────────────────────────────────────────────────────────────

const AI_TEACHER_API = `${API_BASE_URL}/beacon/api/v1/ai/teacher/chat`;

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
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'API-VERSION': API_VERSION,
  };

  const response = await fetch(AI_TEACHER_API, {
    method: 'POST',
    headers,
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
  // Instruct the AI to be conversational if it's voice mode
  const prompt = params.isAudio
    ? `${params.userMessage}\n\n[Respond as a real human DSA teacher speaking out loud. Be conversational, concise, and empathetic. Do NOT use markdown, code blocks, or special formatting.]`
    : params.userMessage;

  return {
    problemId: params.problemId,
    sourceCode: extractSolutionBody(params.fullCode),
    lang: params.language.toUpperCase(),
    userMessage: prompt,
    isAudio: params.isAudio,
    voiceArtist: params.voiceArtist,
  };
}
