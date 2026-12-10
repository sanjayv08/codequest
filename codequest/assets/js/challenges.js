/* =========================================================
   CodeQuest — challenge bank
   Each challenge: id, title, difficulty, category, xp, summary,
   description (HTML), examples, starter code, fn (function name
   to test), tests [{ input: [...args], expected, hidden? }], hints.
   ========================================================= */
window.CHALLENGES = [
  {
    id: 'sum-two', title: 'Sum of Two', difficulty: 'easy', category: 'Basics', xp: 50,
    summary: 'Warm up by adding two numbers together.',
    description: `<p>Write a function <code>sumTwo(a, b)</code> that returns the sum of two numbers.</p>
      <p>This is the classic first quest. Every legend starts somewhere!</p>`,
    examples: [{ input: 'sumTwo(1, 2)', output: '3' }, { input: 'sumTwo(-5, 5)', output: '0' }],
    starter: `function sumTwo(a, b) {\n  // your code here\n}\n`,
    fn: 'sumTwo',
    tests: [
      { input: [1, 2], expected: 3 }, { input: [-5, 5], expected: 0 },
      { input: [100, 250], expected: 350, hidden: true }, { input: [0, 0], expected: 0, hidden: true }
    ],
    hints: ['Use the + operator.', 'The whole body can be: return a + b;']
  },
  {
    id: 'reverse-string', title: 'Reverse a String', difficulty: 'easy', category: 'Strings', xp: 50,
    summary: 'Flip a string back to front.',
    description: `<p>Write <code>reverseString(s)</code> that returns the string reversed.</p>`,
    examples: [{ input: 'reverseString("hello")', output: '"olleh"' }, { input: 'reverseString("CodeQuest")', output: '"tseuQedoC"' }],
    starter: `function reverseString(s) {\n  \n}\n`,
    fn: 'reverseString',
    tests: [
      { input: ['hello'], expected: 'olleh' }, { input: ['CodeQuest'], expected: 'tseuQedoC' },
      { input: [''], expected: '', hidden: true }, { input: ['a b c'], expected: 'c b a', hidden: true }
    ],
    hints: ['Strings can be turned into arrays with split("").', 'Arrays have a reverse() method, and join("") turns them back into a string.']
  },
  {
    id: 'fizzbuzz', title: 'FizzBuzz', difficulty: 'easy', category: 'Basics', xp: 50,
    summary: 'The interview classic: Fizz, Buzz or FizzBuzz.',
    description: `<p>Write <code>fizzBuzz(n)</code> that returns an array of strings for the numbers <code>1</code> to <code>n</code>:</p>
      <p>• <code>"FizzBuzz"</code> if divisible by 3 and 5<br>• <code>"Fizz"</code> if divisible by 3<br>• <code>"Buzz"</code> if divisible by 5<br>• otherwise the number as a string</p>`,
    examples: [{ input: 'fizzBuzz(5)', output: '["1","2","Fizz","4","Buzz"]' }],
    starter: `function fizzBuzz(n) {\n  const result = [];\n  \n  return result;\n}\n`,
    fn: 'fizzBuzz',
    tests: [
      { input: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { input: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
      { input: [1], expected: ['1'], hidden: true }, { input: [0], expected: [], hidden: true }
    ],
    hints: ['Loop from 1 to n with a for loop.', 'Check i % 15 === 0 first, then i % 3, then i % 5.', 'Use String(i) for plain numbers.']
  },
  {
    id: 'palindrome', title: 'Palindrome Check', difficulty: 'easy', category: 'Strings', xp: 50,
    summary: 'Does it read the same forwards and backwards?',
    description: `<p>Write <code>isPalindrome(s)</code> that returns <code>true</code> if <code>s</code> is a palindrome, ignoring case and any non-alphanumeric characters.</p>`,
    examples: [{ input: 'isPalindrome("racecar")', output: 'true' }, { input: 'isPalindrome("A man, a plan, a canal: Panama")', output: 'true' }, { input: 'isPalindrome("hello")', output: 'false' }],
    starter: `function isPalindrome(s) {\n  \n}\n`,
    fn: 'isPalindrome',
    tests: [
      { input: ['racecar'], expected: true }, { input: ['A man, a plan, a canal: Panama'], expected: true }, { input: ['hello'], expected: false },
      { input: [''], expected: true, hidden: true }, { input: ['No lemon, no melon'], expected: true, hidden: true }, { input: ['ab'], expected: false, hidden: true }
    ],
    hints: ['Clean the string first: s.toLowerCase().replace(/[^a-z0-9]/g, "").', 'Compare the cleaned string with its reverse.']
  },
  {
    id: 'find-max', title: 'Find the Maximum', difficulty: 'easy', category: 'Arrays', xp: 50,
    summary: 'Return the largest number in an array.',
    description: `<p>Write <code>findMax(arr)</code> that returns the largest number in a non-empty array.</p><p>Try it without <code>Math.max</code> for extra glory.</p>`,
    examples: [{ input: 'findMax([1, 5, 3])', output: '5' }, { input: 'findMax([-10, -3, -7])', output: '-3' }],
    starter: `function findMax(arr) {\n  \n}\n`,
    fn: 'findMax',
    tests: [
      { input: [[1, 5, 3]], expected: 5 }, { input: [[-10, -3, -7]], expected: -3 },
      { input: [[42]], expected: 42, hidden: true }, { input: [[0, -1, 100, 99]], expected: 100, hidden: true }
    ],
    hints: ['Start with best = arr[0] — not 0, because numbers can be negative.', 'Loop through and update best whenever you find something bigger.']
  },
  {
    id: 'count-vowels', title: 'Count the Vowels', difficulty: 'easy', category: 'Strings', xp: 50,
    summary: 'How many a, e, i, o, u are hiding in the text?',
    description: `<p>Write <code>countVowels(s)</code> that returns how many vowels (<code>a e i o u</code>, any case) appear in <code>s</code>.</p>`,
    examples: [{ input: 'countVowels("hello")', output: '2' }, { input: 'countVowels("AEIOU")', output: '5' }],
    starter: `function countVowels(s) {\n  \n}\n`,
    fn: 'countVowels',
    tests: [
      { input: ['hello'], expected: 2 }, { input: ['AEIOU'], expected: 5 },
      { input: ['rhythm'], expected: 0, hidden: true }, { input: ['Programming is fun'], expected: 5, hidden: true }
    ],
    hints: ['Lower-case the string first.', 'A regex works well: (s.match(/[aeiou]/gi) || []).length']
  },
  {
    id: 'chunk-array', title: 'Chunk an Array', difficulty: 'easy', category: 'Arrays', xp: 50,
    summary: 'Split an array into groups of a given size.',
    description: `<p>Write <code>chunk(arr, size)</code> that splits <code>arr</code> into sub-arrays of length <code>size</code>. The last chunk may be smaller.</p>`,
    examples: [{ input: 'chunk([1, 2, 3, 4, 5], 2)', output: '[[1, 2], [3, 4], [5]]' }],
    starter: `function chunk(arr, size) {\n  \n}\n`,
    fn: 'chunk',
    tests: [
      { input: [[1, 2, 3, 4, 5], 2], expected: [[1, 2], [3, 4], [5]] }, { input: [[1, 2, 3], 3], expected: [[1, 2, 3]] },
      { input: [[], 2], expected: [], hidden: true }, { input: [[1, 2, 3, 4], 1], expected: [[1], [2], [3], [4]], hidden: true }
    ],
    hints: ['Loop with i += size.', 'arr.slice(i, i + size) gives you one chunk.']
  },
  {
    id: 'two-sum', title: 'Two Sum', difficulty: 'medium', category: 'Algorithms', xp: 100,
    summary: 'Find two indices whose values add up to a target.',
    description: `<p>Write <code>twoSum(nums, target)</code> that returns the indices <code>[i, j]</code> (with <code>i &lt; j</code>) of the two numbers that add up to <code>target</code>. Exactly one solution exists.</p>
      <p>Can you do it in a single pass (O(n))?</p>`,
    examples: [{ input: 'twoSum([2, 7, 11, 15], 9)', output: '[0, 1]' }, { input: 'twoSum([3, 2, 4], 6)', output: '[1, 2]' }],
    starter: `function twoSum(nums, target) {\n  \n}\n`,
    fn: 'twoSum',
    tests: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] }, { input: [[3, 2, 4], 6], expected: [1, 2] },
      { input: [[3, 3], 6], expected: [0, 1], hidden: true }, { input: [[1, 5, 9, 13], 22], expected: [2, 3], hidden: true }
    ],
    hints: ['A double loop works but is O(n²).', 'Use a Map from value → index. For each number, check whether target - num is already in the map.']
  },
  {
    id: 'anagram', title: 'Valid Anagram', difficulty: 'medium', category: 'Strings', xp: 100,
    summary: 'Are two words made of exactly the same letters?',
    description: `<p>Write <code>isAnagram(a, b)</code> that returns <code>true</code> if <code>b</code> is an anagram of <code>a</code> (same letters, same counts). Inputs are lower-case letters.</p>`,
    examples: [{ input: 'isAnagram("listen", "silent")', output: 'true' }, { input: 'isAnagram("rat", "car")', output: 'false' }],
    starter: `function isAnagram(a, b) {\n  \n}\n`,
    fn: 'isAnagram',
    tests: [
      { input: ['listen', 'silent'], expected: true }, { input: ['rat', 'car'], expected: false },
      { input: ['anagram', 'nagaram'], expected: true, hidden: true }, { input: ['a', 'ab'], expected: false, hidden: true }, { input: ['aab', 'abb'], expected: false, hidden: true }
    ],
    hints: ['If lengths differ, it is not an anagram.', 'Sorting both strings and comparing works. Counting letters with an object is faster.']
  },
  {
    id: 'fibonacci', title: 'Fast Fibonacci', difficulty: 'medium', category: 'Math', xp: 100,
    summary: 'Compute the nth Fibonacci number — efficiently!',
    description: `<p>Write <code>fib(n)</code> returning the n-th Fibonacci number, where <code>fib(0) = 0</code> and <code>fib(1) = 1</code>.</p>
      <p>⚠️ A hidden test uses <code>n = 50</code>. Naive recursion will hit the time limit.</p>`,
    examples: [{ input: 'fib(10)', output: '55' }, { input: 'fib(1)', output: '1' }],
    starter: `function fib(n) {\n  \n}\n`,
    fn: 'fib',
    tests: [
      { input: [0], expected: 0 }, { input: [1], expected: 1 }, { input: [10], expected: 55 },
      { input: [20], expected: 6765, hidden: true }, { input: [50], expected: 12586269025, hidden: true }
    ],
    hints: ['Plain recursion recomputes the same values again and again.', 'Keep two variables (prev, curr) and loop n times — O(n) time, O(1) memory.']
  },
  {
    id: 'valid-parentheses', title: 'Valid Parentheses', difficulty: 'medium', category: 'Data Structures', xp: 100,
    summary: 'Check if brackets are balanced and properly nested.',
    description: `<p>Write <code>isValid(s)</code> for a string containing only <code>()[]{}</code>. Return <code>true</code> if every opening bracket is closed by the same type, in the correct order.</p>`,
    examples: [{ input: 'isValid("()[]{}")', output: 'true' }, { input: 'isValid("(]")', output: 'false' }, { input: 'isValid("{[]}")', output: 'true' }],
    starter: `function isValid(s) {\n  \n}\n`,
    fn: 'isValid',
    tests: [
      { input: ['()'], expected: true }, { input: ['()[]{}'], expected: true }, { input: ['(]'], expected: false },
      { input: ['([)]'], expected: false, hidden: true }, { input: ['{[]}'], expected: true, hidden: true },
      { input: [''], expected: true, hidden: true }, { input: ['(('], expected: false, hidden: true }, { input: ['))'], expected: false, hidden: true }
    ],
    hints: ['Use an array as a stack.', 'Push opening brackets. On a closing bracket, pop and check it matches.', 'At the end, the stack must be empty.']
  },
  {
    id: 'flatten', title: 'Deep Flatten', difficulty: 'medium', category: 'Arrays', xp: 100,
    summary: 'Flatten an arbitrarily nested array.',
    description: `<p>Write <code>flatten(arr)</code> that returns a new, completely flat array — no matter how deep the nesting. Don't use <code>Array.prototype.flat</code>.</p>`,
    examples: [{ input: 'flatten([1, [2, [3, [4]]], 5])', output: '[1, 2, 3, 4, 5]' }],
    starter: `function flatten(arr) {\n  \n}\n`,
    fn: 'flatten',
    tests: [
      { input: [[1, [2, [3, [4]]], 5]], expected: [1, 2, 3, 4, 5] }, { input: [[[1, 2], [3]]], expected: [1, 2, 3] },
      { input: [[]], expected: [], hidden: true }, { input: [[[[[]]]]], expected: [], hidden: true }, { input: [[1, [2, [3]], [[4]]]], expected: [1, 2, 3, 4], hidden: true }
    ],
    hints: ['Recursion is natural here: if an item is an array, flatten it too.', 'Array.isArray(x) tells you whether to recurse.']
  },
  {
    id: 'roman-to-int', title: 'Roman to Integer', difficulty: 'medium', category: 'Math', xp: 100,
    summary: 'Decode Roman numerals like MCMXCIV.',
    description: `<p>Write <code>romanToInt(s)</code> that converts a Roman numeral to an integer.</p>
      <p>Symbols: I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller value before a larger one is subtracted (IV = 4, IX = 9, CM = 900).</p>`,
    examples: [{ input: 'romanToInt("LVIII")', output: '58' }, { input: 'romanToInt("MCMXCIV")', output: '1994' }],
    starter: `function romanToInt(s) {\n  \n}\n`,
    fn: 'romanToInt',
    tests: [
      { input: ['III'], expected: 3 }, { input: ['LVIII'], expected: 58 }, { input: ['MCMXCIV'], expected: 1994 },
      { input: ['IV'], expected: 4, hidden: true }, { input: ['MMXXVI'], expected: 2026, hidden: true }
    ],
    hints: ['Store symbol values in an object.', 'If the current value is less than the next one, subtract it; otherwise add it.']
  },
  {
    id: 'longest-substring', title: 'Longest Unique Substring', difficulty: 'hard', category: 'Algorithms', xp: 200,
    summary: 'Length of the longest substring without repeats.',
    description: `<p>Write <code>lengthOfLongestSubstring(s)</code> returning the length of the longest substring with no repeating characters.</p>`,
    examples: [{ input: 'lengthOfLongestSubstring("abcabcbb")', output: '3   // "abc"' }, { input: 'lengthOfLongestSubstring("pwwkew")', output: '3   // "wke"' }],
    starter: `function lengthOfLongestSubstring(s) {\n  \n}\n`,
    fn: 'lengthOfLongestSubstring',
    tests: [
      { input: ['abcabcbb'], expected: 3 }, { input: ['bbbbb'], expected: 1 }, { input: ['pwwkew'], expected: 3 },
      { input: [''], expected: 0, hidden: true }, { input: ['dvdf'], expected: 3, hidden: true }, { input: ['abcdefg'], expected: 7, hidden: true }, { input: ['abba'], expected: 2, hidden: true }
    ],
    hints: ['Use the sliding-window technique with two pointers.', 'Keep a Map of character → last index seen.', 'When you see a repeat inside the window, move the left pointer to lastIndex + 1 (never backwards).']
  },
  {
    id: 'merge-intervals', title: 'Merge Intervals', difficulty: 'hard', category: 'Algorithms', xp: 200,
    summary: 'Combine overlapping ranges into one.',
    description: `<p>Write <code>mergeIntervals(intervals)</code> that merges all overlapping intervals and returns them sorted by start.</p>
      <p>Intervals that touch (e.g. <code>[1,4]</code> and <code>[4,5]</code>) count as overlapping.</p>`,
    examples: [{ input: 'mergeIntervals([[1,3],[2,6],[8,10],[15,18]])', output: '[[1,6],[8,10],[15,18]]' }, { input: 'mergeIntervals([[1,4],[4,5]])', output: '[[1,5]]' }],
    starter: `function mergeIntervals(intervals) {\n  \n}\n`,
    fn: 'mergeIntervals',
    tests: [
      { input: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] }, { input: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { input: [[[5, 6], [1, 2]]], expected: [[1, 2], [5, 6]], hidden: true }, { input: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]], hidden: true }, { input: [[]], expected: [], hidden: true }
    ],
    hints: ['Sort by start first: intervals.sort((a, b) => a[0] - b[0]).', 'Walk through; if the current start ≤ last end, extend last end with Math.max.']
  },
  {
    id: 'top-k-words', title: 'Top K Frequent Words', difficulty: 'hard', category: 'Data Structures', xp: 200,
    summary: 'Find the most common words, with tie-breaking.',
    description: `<p>Write <code>topKFrequent(words, k)</code> returning the <code>k</code> most frequent words, sorted by frequency (highest first). Words with the same frequency are sorted alphabetically.</p>`,
    examples: [{ input: 'topKFrequent(["i","love","code","i","love","coding"], 2)', output: '["i","love"]' }],
    starter: `function topKFrequent(words, k) {\n  \n}\n`,
    fn: 'topKFrequent',
    tests: [
      { input: [['i', 'love', 'code', 'i', 'love', 'coding'], 2], expected: ['i', 'love'] },
      { input: [['the', 'day', 'is', 'sunny', 'the', 'the', 'the', 'sunny', 'is', 'is'], 4], expected: ['the', 'is', 'sunny', 'day'] },
      { input: [['b', 'a', 'c'], 2], expected: ['a', 'b'], hidden: true }, { input: [['x'], 1], expected: ['x'], hidden: true }
    ],
    hints: ['Count words with a Map or object.', 'Sort the unique words with a comparator: by count descending, then a.localeCompare(b).', 'Return the first k with slice(0, k).']
  }
];
