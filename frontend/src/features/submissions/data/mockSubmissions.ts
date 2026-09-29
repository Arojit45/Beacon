
// ── Mock submission data ──────────────────────────────────────────────────────
export interface Submission {
  id: string;
  problemId: number;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error' | 'Compilation Error';
  language: string;
  runtime: string;
  memory: string;
  submittedAt: Date;
}

function daysAgo(d: number): Date {
  const dt = new Date();
  dt.setDate(dt.getDate() - d);
  return dt;
}
function hoursAgo(h: number): Date {
  const dt = new Date();
  dt.setHours(dt.getHours() - h);
  return dt;
}

export const MOCK_SUBMISSIONS: Submission[] = [
  { id: 's001', problemId: 1001, title: 'Two Sum',                                     topic: 'Array',              difficulty: 'Easy',   status: 'Accepted',              language: 'TypeScript', runtime: '68ms',   memory: '44.1MB', submittedAt: hoursAgo(2) },
  { id: 's002', problemId: 1003, title: 'Longest Substring Without Repeating Characters', topic: 'String',            difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '85ms',   memory: '48.2MB', submittedAt: hoursAgo(5) },
  { id: 's003', problemId: 1020, title: 'Valid Parentheses',                            topic: 'Stack',              difficulty: 'Easy',   status: 'Accepted',              language: 'TypeScript', runtime: '55ms',   memory: '42.8MB', submittedAt: daysAgo(1) },
  { id: 's004', problemId: 1010, title: 'Regular Expression Matching',                  topic: 'Dynamic Programming', difficulty: 'Hard',   status: 'Wrong Answer',          language: 'TypeScript', runtime: '—',      memory: '—',      submittedAt: daysAgo(1) },
  { id: 's005', problemId: 1010, title: 'Regular Expression Matching',                  topic: 'Dynamic Programming', difficulty: 'Hard',   status: 'Accepted',              language: 'TypeScript', runtime: '102ms',  memory: '52.4MB', submittedAt: daysAgo(2) },
  { id: 's006', problemId: 1021, title: 'Merge Two Sorted Lists',                       topic: 'Linked List',        difficulty: 'Easy',   status: 'Accepted',              language: 'Java',       runtime: '72ms',   memory: '41.5MB', submittedAt: daysAgo(2) },
  { id: 's007', problemId: 1011, title: 'Container With Most Water',                    topic: 'Two Pointers',       difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '90ms',   memory: '47.9MB', submittedAt: daysAgo(3) },
  { id: 's008', problemId: 1005, title: 'Longest Palindromic Substring',                topic: 'Dynamic Programming', difficulty: 'Medium', status: 'Time Limit Exceeded',  language: 'Python',     runtime: '—',      memory: '—',      submittedAt: daysAgo(3) },
  { id: 's009', problemId: 1005, title: 'Longest Palindromic Substring',                topic: 'Dynamic Programming', difficulty: 'Medium', status: 'Accepted',              language: 'Python',     runtime: '210ms',  memory: '56.7MB', submittedAt: daysAgo(4) },
  { id: 's010', problemId: 1004, title: 'Median of Two Sorted Arrays',                  topic: 'Binary Search',      difficulty: 'Hard',   status: 'Accepted',              language: 'TypeScript', runtime: '115ms',  memory: '50.1MB', submittedAt: daysAgo(5) },
  { id: 's011', problemId: 1033, title: 'Search in Rotated Sorted Array',               topic: 'Binary Search',      difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '78ms',   memory: '44.8MB', submittedAt: daysAgo(6) },
  { id: 's012', problemId: 1023, title: 'Merge k Sorted Lists',                         topic: 'Heap',               difficulty: 'Hard',   status: 'Runtime Error',         language: 'Java',       runtime: '—',      memory: '—',      submittedAt: daysAgo(7) },
  { id: 's013', problemId: 1023, title: 'Merge k Sorted Lists',                         topic: 'Heap',               difficulty: 'Hard',   status: 'Accepted',              language: 'Java',       runtime: '190ms',  memory: '60.3MB', submittedAt: daysAgo(8) },
  { id: 's014', problemId: 1015, title: '3Sum',                                         topic: 'Two Pointers',       difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '130ms',  memory: '52.2MB', submittedAt: daysAgo(9) },
  { id: 's015', problemId: 1036, title: 'Valid Sudoku',                                  topic: 'Hash Table',         difficulty: 'Medium', status: 'Accepted',              language: 'Python',     runtime: '98ms',   memory: '48.6MB', submittedAt: daysAgo(10) },
  { id: 's016', problemId: 1017, title: 'Letter Combinations of a Phone Number',         topic: 'Backtracking',       difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '62ms',   memory: '43.1MB', submittedAt: daysAgo(11) },
  { id: 's017', problemId: 1022, title: 'Generate Parentheses',                          topic: 'Backtracking',       difficulty: 'Medium', status: 'Wrong Answer',          language: 'TypeScript', runtime: '—',      memory: '—',      submittedAt: daysAgo(12) },
  { id: 's018', problemId: 1022, title: 'Generate Parentheses',                          topic: 'Backtracking',       difficulty: 'Medium', status: 'Accepted',              language: 'TypeScript', runtime: '58ms',   memory: '42.4MB', submittedAt: daysAgo(13) },
  { id: 's019', problemId: 1026, title: 'Remove Duplicates from Sorted Array',           topic: 'Array',              difficulty: 'Easy',   status: 'Accepted',              language: 'TypeScript', runtime: '60ms',   memory: '43.7MB', submittedAt: daysAgo(14) },
  { id: 's020', problemId: 1007, title: 'Reverse Integer',                               topic: 'Math',               difficulty: 'Easy',   status: 'Accepted',              language: 'Java',       runtime: '52ms',   memory: '41.1MB', submittedAt: daysAgo(15) },
  { id: 's021', problemId: 1009, title: 'Palindrome Number',                             topic: 'Math',               difficulty: 'Easy',   status: 'Accepted',              language: 'Python',     runtime: '70ms',   memory: '43.5MB', submittedAt: daysAgo(16) },
  { id: 's022', problemId: 1013, title: 'Roman to Integer',                              topic: 'Math',               difficulty: 'Easy',   status: 'Accepted',              language: 'TypeScript', runtime: '64ms',   memory: '43.9MB', submittedAt: daysAgo(17) },
  { id: 's023', problemId: 1032, title: 'Longest Valid Parentheses',                     topic: 'Dynamic Programming', difficulty: 'Hard',   status: 'Compilation Error',    language: 'Java',       runtime: '—',      memory: '—',      submittedAt: daysAgo(18) },
  { id: 's024', problemId: 1032, title: 'Longest Valid Parentheses',                     topic: 'Dynamic Programming', difficulty: 'Hard',   status: 'Accepted',              language: 'Java',       runtime: '145ms',  memory: '54.8MB', submittedAt: daysAgo(19) },
  { id: 's025', problemId: 1025, title: 'Reverse Nodes in k-Group',                      topic: 'Linked List',        difficulty: 'Hard',   status: 'Accepted',              language: 'TypeScript', runtime: '178ms',  memory: '58.2MB', submittedAt: daysAgo(20) },
];

// ── Aggregate solved counts per topic ─────────────────────────────────────────
export interface TopicStat {
  topic: string;
  solved: number;
  total: number;      // approximate total in the problem set
  easy: number;
  medium: number;
  hard: number;
  color: string;
  emoji: string;
}

const topicColors: Record<string, string> = {
  'Array':               '#22c55e',
  'String':              '#3b82f6',
  'Hash Table':          '#8b5cf6',
  'Dynamic Programming': '#f59e0b',
  'Binary Search':       '#06b6d4',
  'Two Pointers':        '#ec4899',
  'Linked List':         '#f97316',
  'Stack':               '#84cc16',
  'Heap':                '#a855f7',
  'Backtracking':        '#14b8a6',
  'Math':                '#fb923c',
  'Graph':               '#6366f1',
};

const topicEmojis: Record<string, string> = {
  'Array': '⚡',
  'String': '🔤',
  'Hash Table': '#️⃣',
  'Dynamic Programming': '🧬',
  'Binary Search': '🔭',
  'Two Pointers': '👆',
  'Linked List': '🔗',
  'Stack': '📚',
  'Heap': '🏔',
  'Backtracking': '🔄',
  'Math': '∑',
  'Graph': '🕸',
};

export const TOPIC_STATS: TopicStat[] = (() => {
  const acceptedSubs = MOCK_SUBMISSIONS.filter(s => s.status === 'Accepted');
  const byTopic: Record<string, { solved: number; easy: number; medium: number; hard: number }> = {};
  acceptedSubs.forEach(s => {
    if (!byTopic[s.topic]) byTopic[s.topic] = { solved: 0, easy: 0, medium: 0, hard: 0 };
    byTopic[s.topic].solved++;
    if (s.difficulty === 'Easy')   byTopic[s.topic].easy++;
    if (s.difficulty === 'Medium') byTopic[s.topic].medium++;
    if (s.difficulty === 'Hard')   byTopic[s.topic].hard++;
  });
  const totalMap: Record<string, number> = {
    'Array': 20, 'String': 18, 'Hash Table': 12, 'Dynamic Programming': 15,
    'Binary Search': 10, 'Two Pointers': 8, 'Linked List': 10, 'Stack': 8,
    'Heap': 6, 'Backtracking': 7, 'Math': 12, 'Graph': 14,
  };
  return Object.entries(byTopic).map(([topic, s]) => ({
    topic,
    solved: s.solved,
    total: totalMap[topic] ?? 10,
    easy: s.easy,
    medium: s.medium,
    hard: s.hard,
    color: topicColors[topic] ?? '#888',
    emoji: topicEmojis[topic] ?? '•',
  })).sort((a, b) => b.solved - a.solved);
})();
