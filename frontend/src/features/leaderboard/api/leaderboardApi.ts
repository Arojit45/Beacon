import { API_BASE_URL } from '@/config';

// Correct endpoint: /beacon/api/v1/user/profile/leaderboard
const BASE = `${API_BASE_URL}/beacon/api/v1/user/profile/leaderboard`;

const HEADERS = {
  'Content-Type': 'application/json',
  'API-VERSION': '1.0',
};

/** One entry in the leaderboard list */
export interface UsersInfoForLeaderBoardDto {
  name: string;
  rank: number;
  totalProblemsSolved: number;
}

/** Full response from GET /profile/leaderboard */
export interface LeaderboardResponse {
  usersInfoForLeaderBoardDtos: UsersInfoForLeaderBoardDto[];
  currentUsername: string;
  rank: number;
  totalProblemsSolved: number;
  longestStreak: number;
}

export async function fetchLeaderboard(): Promise<LeaderboardResponse> {
  let res: Response;
  try {
    res = await fetch(BASE, {
      method: 'GET',
      credentials: 'include',
      headers: HEADERS,
    });
  } catch {
    // Network-level failure (offline, DNS, CORS preflight block, etc.)
    throw new Error('NETWORK_ERROR');
  }

  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }

  // Guard: backend might return an HTML error page instead of JSON
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('UNEXPECTED_RESPONSE');
  }

  return res.json() as Promise<LeaderboardResponse>;
}
