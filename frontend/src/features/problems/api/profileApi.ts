import { API_BASE_URL } from "@/config";
const BASE = `${API_BASE_URL}/beacon/api/v1/user/profile`;

// ─── Response types ────────────────────────────────────────────────────────────
export interface TopSkillDto {
  topic: string;
  Solve_count: number;
}

export interface ProfileSubmissionView {
  total_Submission: number;
  submission_Date: string; // ISO date string
}

export interface ProfileInfo {
  user_rank: number;
  git_link: string | null;
  linkedin_link: string | null;
  email: string;
  ph_number: string | null;
  address: string | null;
  user_bio: string | null;
  user_name: string;
  avatarUrl: string | null;        // profile photo (Base64 or URL from backend)
  total_activeDays: number;
  submissions: ProfileSubmissionView[];
  easy_level_Q_solve: number;
  medium_level_Q_solve: number;
  hard_level_Q_solve: number;
  topSkills_Dto: TopSkillDto[];
}

// ─── Update payload (matches backend ProfileDto) ───────────────────────────────
export interface ProfileUpdateDto {
  displayName?: string;
  avatarUrl?: string;       // Base64 string
  bio?: string;
  address?: string;
  github?: string;
  linkedin?: string;
}

// ─── Cache ─────────────────────────────────────────────────────────────────────
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
let cachedProfile: ProfileInfo | null = null;
let cacheTimestamp = 0;

export async function fetchProfileInfo(): Promise<ProfileInfo> {
  const now = Date.now();
  if (cachedProfile && now - cacheTimestamp < CACHE_TTL_MS) {
    console.log('[profileApi] Serving from cache');
    return cachedProfile;
  }

  const res = await fetch(`${BASE}/info`, {
    method: 'GET',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'API-VERSION': '1.0' },
  });

  if (!res.ok) throw new Error(`Profile fetch failed: ${res.status} ${res.statusText}`);

  const data: ProfileInfo = await res.json();
  cachedProfile = data;
  cacheTimestamp = Date.now();
  return data;
}

/** PUT /beacon/api/v1/user/profile/impro — update profile fields.
 *  avatarUrl must be a Base64-encoded data URL string.
 *  Response is void; caller should re-fetch profile after success. */
export async function updateProfileInfo(dto: ProfileUpdateDto): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/beacon/api/v1/user/profile/impro`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'API-VERSION': '1.0' },
    body: JSON.stringify(dto),
  });

  if (!res.ok) throw new Error(`Profile update failed: ${res.status} ${res.statusText}`);

  // Invalidate cache so the next fetchProfileInfo() hits the backend
  cachedProfile = null;
  cacheTimestamp = 0;
}

export function invalidateProfileCache() {
  cachedProfile = null;
  cacheTimestamp = 0;
}
