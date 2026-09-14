import type { TeacherContext } from '../types/aiTeacher.types';

// ─────────────────────────────────────────────────────────────────────────────
// AI Teacher Service
//
// This is the ONLY file you need to modify to connect your backend.
//
// TODO (Backend Integration):
//   1. Replace `mockSendMessage` with a real `fetch` to your API endpoint.
//   2. Example:
//      const response = await fetch('/api/teacher/chat', {
//        method: 'POST',
//        headers: { 'Content-Type': 'application/json' },
//        body: JSON.stringify(context),
//      });
//      const data = await response.json();
//      return data.response; // or whatever your backend returns
//
// ─────────────────────────────────────────────────────────────────────────────

const MOCK_DELAY_MS = 1400;

// ─── Mock Responses ───────────────────────────────────────────────────────────
// Realistic tutor-style responses for UI development only.
// Remove when connecting your backend.

const OPENING_MESSAGES = [
  "Hey! 👋 I'm your AI Teacher. Stuck on something? Walk me through what you're thinking so far.",
  "Hi there! 😊 I'm here to help you think through this — not just give you the answer. What part is giving you trouble?",
  "Hello! Let's work through this together. What's your current approach?",
];

const HINT_RESPONSES = [
  "Sure! Think about what information you'd need to remember about the elements you've already visited. What data structure lets you look things up in O(1) time?",
  "Here's a nudge: instead of checking every pair of numbers, ask yourself — when you see a number, what do you already need to know from the previous numbers you've seen?",
  "Think about this: for any number `x` in the array, you need to find if `target - x` exists. How would you check that efficiently?",
];

const DEBUG_RESPONSES = [
  "Let's slow this down. Before changing anything — what does your code do when it encounters the same value twice? Trace through it mentally.",
  "Okay, let's trace through your code step by step. Take the input `[2,7,11,15], target=9`. What's the value of `complement` when `i=0`? Is it in your map at that point?",
  "I see what might be happening. Check your loop condition — are you iterating over all elements, or stopping early? Walk me through one iteration.",
];

const CONCEPT_RESPONSES = [
  "A Hash Map stores key-value pairs and gives you O(1) average lookup. The idea here is: as you traverse the array, store each number as a key and its index as the value. Then for each new number, check if its complement already exists in the map. ✨",
  "Two Sum is a classic Hash Table problem. The naive O(n²) approach checks every pair. The optimized approach trades space for time — one pass, one map. The key insight: you don't need to find the pair simultaneously; you can find one number and *remember* what you need later.",
  "The Hash Map approach works because for any element `nums[i]`, the complement is `target - nums[i]`. If you've seen the complement before, you have your answer. If not, store the current number for future lookups. That's it — elegant and O(n).",
];

const APPROACH_RESPONSES = [
  "Your approach is on the right track! 👍 You're thinking about it correctly. Now focus on what happens when the same value appears more than once. Does your code handle that case?",
  "Good thinking! You've identified the right algorithm. Let me ask you this: does the order in which you check and insert matter? Try `[3,2,4], target=6` with your current logic.",
  "You're actually quite close! 🎯 The structure is right. The question is whether you're checking for the complement *before* or *after* inserting the current element. Order matters here.",
];

const GENERIC_RESPONSES = [
  "Interesting! Let's think about that more carefully. What would happen if we had a duplicate value in the array?",
  "Good question. Before I answer directly — what does your intuition say? Sometimes the first idea that comes to mind is more right than you think.",
  "Okay, let's step back and look at the big picture. What's the fundamental operation you're trying to speed up here?",
  "You're on the right path. 😊 Keep going with that thought. What's the next logical step?",
  "Let's not change the code yet. First, let's make sure the *idea* is right. Can you explain your approach in plain English?",
];

function detectIntent(message: string, context: TeacherContext): string[] {
  const lower = message.toLowerCase();
  if (lower.includes('hint') || lower.includes('clue') || lower.includes('stuck')) {
    return HINT_RESPONSES;
  }
  if (lower.includes('debug') || lower.includes('wrong') || lower.includes('error') || lower.includes('not working')) {
    return DEBUG_RESPONSES;
  }
  if (lower.includes('explain') || lower.includes('concept') || lower.includes('how does') || lower.includes('what is')) {
    return CONCEPT_RESPONSES;
  }
  if (lower.includes('approach') || lower.includes('idea') || lower.includes('algorithm') || lower.includes('strategy')) {
    return APPROACH_RESPONSES;
  }
  // Context-aware: first message in session
  if (context.conversation.length === 0) {
    return OPENING_MESSAGES;
  }
  return GENERIC_RESPONSES;
}

let mockResponseIndex: Record<string, number> = {};

function mockSendMessage(context: TeacherContext): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const responses = detectIntent(context.userMessage, context);
      const key = responses[0].slice(0, 10);
      const idx = (mockResponseIndex[key] ?? 0) % responses.length;
      mockResponseIndex[key] = idx + 1;
      resolve(responses[idx]);
    }, MOCK_DELAY_MS);
  });
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Send a message to the AI Teacher.
 *
 * @param context - Full context including problem, code, language, conversation history
 * @returns AI Teacher's response text
 *
 * @todo Replace mockSendMessage with your real backend call:
 *   const res = await fetch('/api/teacher/chat', { method:'POST', body: JSON.stringify(context) });
 *   const data = await res.json();
 *   return data.response;
 */
export async function sendTeacherMessage(context: TeacherContext): Promise<string> {
  // ── MOCK LAYER — remove and replace with fetch when backend is ready ──
  return mockSendMessage(context);
  // ── END MOCK LAYER ──────────────────────────────────────────────────────
}

/**
 * Build the teacher context from workspace state.
 * Call this before sendTeacherMessage.
 */
export function buildTeacherContext(params: {
  problem: TeacherContext['problem'];
  code: string;
  language: string;
  userMessage: string;
  conversation: TeacherContext['conversation'];
  submissionResult: TeacherContext['submissionResult'];
}): TeacherContext {
  return {
    problem: params.problem,
    code: params.code,
    language: params.language,
    userMessage: params.userMessage,
    conversation: params.conversation,
    submissionResult: params.submissionResult,
  };
}
