import { API_BASE_URL } from "@/config";
﻿const DASH_URL = `${API_BASE_URL}/beacon/api/v1/user/profile/dash`;

export interface DashProfile {
  userId: number;
  email: string;
  name: string;
  registerAt?: string;   // e.g. "2026-09-13"
  ActiveDate: string[];
  longestSteak: number;
  currentSteak: number;
  easy: number;
  medium: number;
  hard: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedProfile: DashProfile | null = null;
let cacheTimestamp = 0;

export async function fetchDashProfile(): Promise<DashProfile> {
  const now = Date.now();
  if (cachedProfile && now - cacheTimestamp < CACHE_TTL_MS) {
    console.log('[dashboardApi] Serving profile from cache');
    return cachedProfile;
  }

  console.log('[dashboardApi] Fetching fresh profile from backend');
  const response = await fetch(DASH_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'API-VERSION': '1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch dashboard profile: ${response.status} ${response.statusText}`);
  }

  const data: DashProfile = await response.json();
  cachedProfile = data;
  cacheTimestamp = Date.now();
  return data;
}

export function invalidateDashCache() {
  cachedProfile = null;
  cacheTimestamp = 0;
}
