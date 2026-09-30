// ─── Difficulty ───────────────────────────────────────────────────────────────
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type DifficultyApi = 'EASY' | 'MEDIUM' | 'HARD';

// Map display -> API value
export const DIFFICULTY_TO_API: Record<string, DifficultyApi> = {
  Easy: 'EASY',
  Medium: 'MEDIUM',
  Hard: 'HARD',
};

// ─── Problem List Item ────────────────────────────────────────────────────────
export interface ProblemListItem {
  problemId: number;
  title: string;
  topic: string;
  difficulty: Difficulty;
  acceptance: number;   // 0-1 float from backend, e.g. 0.495
}

// ─── Filter State ─────────────────────────────────────────────────────────────
export type DifficultyFilter = 'All' | Difficulty;
export type TopicFilter = string; // 'All' or any topic string
export type SortByOption = 'createdAt' | 'id';
export type SortDirOption = 'asc' | 'desc';

export interface ProblemFilters {
  search: string;
  difficulty: DifficultyFilter;
  topic: TopicFilter;
  sortBy: SortByOption;
  sortdir: SortDirOption;
}
