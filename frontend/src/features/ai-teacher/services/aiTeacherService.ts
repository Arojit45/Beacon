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

// ─── Rate Limiting ───────────────────────────────────────────────────────────
export class RateLimitError extends Error {
  readonly status = 429;
  readonly apiPath?: string;
  readonly timestamp?: string;

  constructor(message: string, apiPath?: string, timestamp?: string) {
    super(message);
    this.name = 'RateLimitError';
    this.apiPath = apiPath;
    this.timestamp = timestamp;
  }
}

const RATE_LIMIT_STORAGE_KEY = 'beacon_ai_teacher_rate_limit';

export function markRateLimitedToday(message?: string): void {
  try {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem(
      RATE_LIMIT_STORAGE_KEY,
      JSON.stringify({
        date: today,
        message: message || "You've reached your daily AI Teacher limit. Please try again tomorrow.",
      }),
    );
  } catch { /* ignore storage errors */ }
}

export function getTodayRateLimit(): { isLimited: boolean; message: string } {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_STORAGE_KEY);
    if (!raw) return { isLimited: false, message: '' };
    const parsed = JSON.parse(raw);
    const today = new Date().toISOString().slice(0, 10);
    if (parsed && parsed.date === today) {
      return {
        isLimited: true,
        message: parsed.message || "You've reached your daily AI Teacher limit. Please try again tomorrow.",
      };
    }
  } catch { /* ignore */ }
  return { isLimited: false, message: '' };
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
    if (response.status === 429) {
      let errorMessage = "You've reached your daily AI Teacher limit. Please try again tomorrow.";
      let apiPath: string | undefined;
      let timestamp: string | undefined;

      try {
        const errJson = await response.json();
        if (errJson && typeof errJson === 'object') {
          if (typeof errJson.message === 'string' && errJson.message.trim()) {
            errorMessage = errJson.message.trim();
          }
          apiPath = typeof errJson.apiPath === 'string' ? errJson.apiPath : undefined;
          timestamp = typeof errJson.timestamp === 'string' ? errJson.timestamp : undefined;
        }
      } catch {
        // Fallback to default message if body isn't JSON
      }

      markRateLimitedToday(errorMessage);
      throw new RateLimitError(errorMessage, apiPath, timestamp);
    }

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
