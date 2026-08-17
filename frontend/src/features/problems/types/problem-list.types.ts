// ─── Difficulty ───────────────────────────────────────────────────────────────
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

// ─── Problem List Item (matches backend DTO) ──────────────────────────────────
export interface ProblemListItem {
  problemId: number;
  title: string;
  topic: string;
  difficulty: Difficulty;
  AcceptanceRate: string;
  solveCount: string;
}

// ─── Filter State ─────────────────────────────────────────────────────────────
export type DifficultyFilter = 'All' | Difficulty;
export type TopicFilter = string; // 'All' or any topic string

export interface ProblemFilters {
  search: string;
  difficulty: DifficultyFilter;
  topic: TopicFilter;
}
