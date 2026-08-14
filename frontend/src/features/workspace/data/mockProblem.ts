import type { Problem, Language, TestCase, SubmissionResult, ConsoleOutput } from '../types/workspace.types';

// ─── Mock Problem ─────────────────────────────────────────────────────────────
export const MOCK_PROBLEM: Problem = {
  id: 1,
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  isPremium: false,
  description: `Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>.

You may assume that each input would have exactly one solution, and you may not use the same element twice.`,
  topicTags: [
    { id: '1', name: 'Array', slug: 'array' },
    { id: '2', name: 'Hash Table', slug: 'hash-table' },
    { id: '3', name: 'Algorithms', slug: 'algorithms' },
  ],
  examples: [
    {
      id: 1,
      input: 'nums = [2,7,11,15], target = 9',
      output: '[0,1]',
      explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
    },
    {
      id: 2,
      input: 'nums = [3,2,4], target = 6',
      output: '[1,2]',
    },
    {
      id: 3,
      input: 'nums = [3,3], target = 6',
      output: '[0,1]',
    },
  ],
  constraints: [
    { id: 1, text: '2 <= nums.length <= 10⁴' },
    { id: 2, text: '-10⁹ <= nums[i] <= 10⁹' },
    { id: 3, text: '-10⁹ <= target <= 10⁹' },
    { id: 4, text: 'Only one valid answer exists.' },
  ],
  likes: 12400,
  dislikes: 342,
};

// ─── Supported Languages ──────────────────────────────────────────────────────
export const SUPPORTED_LANGUAGES: Language[] = [
  { id: 'java', label: 'Java', monacoLanguage: 'java' },
  { id: 'python3', label: 'Python3', monacoLanguage: 'python' },
  { id: 'cpp', label: 'C++', monacoLanguage: 'cpp' },
  { id: 'javascript', label: 'JavaScript', monacoLanguage: 'javascript' },
  { id: 'typescript', label: 'TypeScript', monacoLanguage: 'typescript' },
  { id: 'golang', label: 'Go', monacoLanguage: 'go' },
  { id: 'rust', label: 'Rust', monacoLanguage: 'rust' },
  { id: 'kotlin', label: 'Kotlin', monacoLanguage: 'kotlin' },
];

// ─── Starter Code ─────────────────────────────────────────────────────────────
export const STARTER_CODE: Record<string, string> = {
  java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        
        return new int[] {};
    }
}`,
  python3: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []`,
  cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> map;
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            if (map.count(complement)) {
                return {map[complement], i};
            }
            map[nums[i]] = i;
        }
        return {};
    }
};`,
  javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
};`,
  typescript: `function twoSum(nums: number[], target: number): number[] {
    const map = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement)!, i];
        }
        map.set(nums[i], i);
    }
    return [];
};`,
  golang: `func twoSum(nums []int, target int) []int {
    seen := make(map[int]int)
    for i, num := range nums {
        complement := target - num
        if j, ok := seen[complement]; ok {
            return []int{j, i}
        }
        seen[num] = i
    }
    return nil
}`,
  rust: `impl Solution {
    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
        let mut map = std::collections::HashMap::new();
        for (i, &num) in nums.iter().enumerate() {
            let complement = target - num;
            if let Some(&j) = map.get(&complement) {
                return vec![j as i32, i as i32];
            }
            map.insert(num, i);
        }
        vec![]
    }
}`,
  kotlin: `class Solution {
    fun twoSum(nums: IntArray, target: Int): IntArray {
        val map = HashMap<Int, Int>()
        for (i in nums.indices) {
            val complement = target - nums[i]
            if (map.containsKey(complement)) {
                return intArrayOf(map[complement]!!, i)
            }
            map[nums[i]] = i
        }
        return intArrayOf()
    }
}`,
};

// ─── Mock Test Cases ──────────────────────────────────────────────────────────
export const MOCK_TEST_CASES: TestCase[] = [
  {
    id: 'case-1',
    label: 'Case 1',
    inputs: {
      nums: '[2,7,11,15]',
      target: '9',
    },
  },
  {
    id: 'case-2',
    label: 'Case 2',
    inputs: {
      nums: '[3,2,4]',
      target: '6',
    },
  },
  {
    id: 'case-3',
    label: 'Case 3',
    inputs: {
      nums: '[3,3]',
      target: '6',
    },
  },
];

// ─── Mock Submission Result ───────────────────────────────────────────────────
export const MOCK_SUBMISSION_RESULT: SubmissionResult = {
  status: 'Accepted',
  runtimeMs: 45,
  memoryMb: 23.6,
  timestamp: 'a few seconds ago',
  caseResults: [
    { caseId: 'case-1', label: 'Case 1', status: 'Passed', timeMs: 45 },
    { caseId: 'case-2', label: 'Case 2', status: 'Passed', timeMs: 31 },
    { caseId: 'case-3', label: 'Case 3', status: 'Passed', timeMs: 28 },
  ],
};

// ─── Mock Console Output ──────────────────────────────────────────────────────
export const MOCK_CONSOLE_OUTPUT: ConsoleOutput = {
  output: '[0,1]',
  expected: '[0,1]',
};
