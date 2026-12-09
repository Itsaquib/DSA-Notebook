/* Master cheat sheet: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def suggest_patterns(features):",
    "    # Feature hints suggest candidates; the attached contract must still be proved.",
    "    rules = [('Two pointers', ['sorted', 'pair'], 'Sorted values; move only the endpoint proved impossible.'), ('Sliding window', ['contiguous', 'unique'], 'Maintain uniqueness; use last positions to move the left boundary.'), ('Prefix sum + frequency', ['contiguous', 'sum', 'signed'], 'Count prior prefix totals; seed the empty prefix once.'), ('Binary search', ['sorted', 'lookup'], 'Use a monotone comparison and one consistent interval convention.'), ('BFS', ['graph', 'unweighted'], 'Mark before enqueue; unit edges give shortest hop counts.'), ('Dijkstra', ['graph', 'weighted', 'nonnegative'], 'Settle a live minimum; negative edges require another method.'), ('Topological order', ['graph', 'dependencies'], 'Reject cycles; process prerequisites before dependents.'), ('Monotonic deque', ['contiguous', 'maximum'], 'Expire old indices, then remove dominated tails.'), ('Bounded heap', ['top-k'], 'Define ranking and deterministic tie order before choosing the heap root.'), ('Two heaps', ['stream', 'median'], 'Balance sizes and preserve every lower value <= every upper value.'), ('Dynamic programming', ['overlap', 'optimize'], 'Name a sufficient state and acyclic dependency order.'), ('Backtracking', ['enumerate'], 'Copy accepted answers and undo every local choice.'), ('Union-Find', ['connectivity', 'incremental'], 'Undirected incremental merges; ordinary deletion is unsupported.'), ('KMP / Z', ['text', 'match'], 'Exact code-point matches; specify overlapping and empty-pattern semantics.'), ('Manacher', ['text', 'palindrome'], 'Linear radii reuse; listing all substrings can still be quadratic.')]",
    "    known = {flag for _, flags, _ in rules for flag in flags}",
    "    if not set(features) <= known:",
    "        raise ValueError(\"Unknown feature; use the documented labels\")",
    "    chosen, candidates = set(features), []",
    "    for name, flags, contract in rules:",
    "        if set(flags) <= chosen:",
    "            candidates.append([name, contract])",
    "    return {\"candidates\": candidates,",
    "            \"next\": \"Check each contract with a counterexample\" if candidates else \"Clarify the constraints before choosing a pattern\"}"
  ]
};
  function validate(a){const known=new Set(["connectivity", "contiguous", "dependencies", "enumerate", "graph", "incremental", "lookup", "match", "maximum", "median", "nonnegative", "optimize", "overlap", "pair", "palindrome", "signed", "sorted", "stream", "sum", "text", "top-k", "unique", "unweighted", "weighted"]);if(!Array.isArray(a)||a.length>24||new Set(a).size!==a.length||a.some(x=>!known.has(x)))throw new Error("Use unique documented feature labels in a JSON array.");}

function record(mode,features){validate(features);const r=P.recorder(codes,mode),chosen=new Set(features),candidates=[],rules=[["Two pointers", ["sorted", "pair"], "Sorted values; move only the endpoint proved impossible."], ["Sliding window", ["contiguous", "unique"], "Maintain uniqueness; use last positions to move the left boundary."], ["Prefix sum + frequency", ["contiguous", "sum", "signed"], "Count prior prefix totals; seed the empty prefix once."], ["Binary search", ["sorted", "lookup"], "Use a monotone comparison and one consistent interval convention."], ["BFS", ["graph", "unweighted"], "Mark before enqueue; unit edges give shortest hop counts."], ["Dijkstra", ["graph", "weighted", "nonnegative"], "Settle a live minimum; negative edges require another method."], ["Topological order", ["graph", "dependencies"], "Reject cycles; process prerequisites before dependents."], ["Monotonic deque", ["contiguous", "maximum"], "Expire old indices, then remove dominated tails."], ["Bounded heap", ["top-k"], "Define ranking and deterministic tie order before choosing the heap root."], ["Two heaps", ["stream", "median"], "Balance sizes and preserve every lower value <= every upper value."], ["Dynamic programming", ["overlap", "optimize"], "Name a sufficient state and acyclic dependency order."], ["Backtracking", ["enumerate"], "Copy accepted answers and undo every local choice."], ["Union-Find", ["connectivity", "incremental"], "Undirected incremental merges; ordinary deletion is unsupported."], ["KMP / Z", ["text", "match"], "Exact code-point matches; specify overlapping and empty-pattern semantics."], ["Manacher", ["text", "palindrome"], "Linear radii reuse; listing all substrings can still be quadratic."]];const state=()=>({proseLanes:[1],lanes:[P.lane('Observed problem features',[...chosen]),P.lane('Candidate pattern and required proof',candidates)]});r.emit('chosen, candidates = set(features), []','Start from observed constraints; a keyword is only a clue.',state());for(const[name,flags,contract]of rules){r.emit('if set(flags) <= chosen:',`Check ${name}: requires ${flags.join(', ')}.`,state());if(flags.every(f=>chosen.has(f))){candidates.push([name,contract]);r.emit('candidates.append([name, contract])','Keep this candidate, then check its assumptions on a counterexample.',state());}}const result={candidates,next:candidates.length?'Check each contract with a counterexample':'Clarify the constraints before choosing a pattern'};r.emit('return {"candidates": candidates,','The checklist suggests alternatives; it does not prove a solution.',{...state(),proseLanes:[1,2],lanes:[...state().lanes,P.lane('Next reasoning step',[result.next])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return True if any integer appears more than once. Return False if every value is distinct. For [4, 1, 4], return True.",
    "hints": [
      "Comparing every pair repeats the search for values you have already visited.",
      "Remember previous values in a set: a collection that keeps one copy of each value."
    ],
    "brute": "Compare each value with every later value. Return as soon as a matching pair is found.",
    "bruteCode": "def contains_duplicate_brute(nums):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False",
    "bruteCost": "Worst-case O(n²) time when all values are distinct: n(n − 1)/2 comparisons. O(1) auxiliary space. An early match can make the best case O(1).",
    "optimal": "A hash set uses a calculation to choose where values belong, allowing expected constant-time membership checks. Before storing each value, ask whether it has appeared already. This buys faster expected time by using more memory.",
    "optimalCode": "def contains_duplicate(nums):\n    seen = set()            # Start with no remembered values.\n    for value in nums:\n        if value in seen:   # Expected O(1) membership check.\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(n) auxiliary space. Hash collisions, where different values compete for storage locations, can make the worst-case total O(n²); do not call this an unconditional worst-case linear bound.",
    "trace": [
      [
        "Read 4",
        "4 is new",
        "seen = {4}"
      ],
      [
        "Read 1",
        "1 is new",
        "seen = {4, 1}"
      ],
      [
        "Read 4",
        "4 is already present",
        "return True"
      ]
    ],
    "edges": "Empty and one-item lists return False. Negative values and zero work normally. The list is not changed.",
    "follow": "If extra memory is restricted, sorting first and comparing neighbors is another tradeoff. Include the sort’s time and memory costs.",
    "fn": "contains_duplicate",
    "bruteFn": "contains_duplicate_brute"
  },
  {
    "title": "Valid Palindrome",
    "difficulty": "Easy",
    "slug": "valid-palindrome",
    "problem": "For an ASCII string s, ignore non-alphanumeric characters and letter case, then decide whether the remaining characters read the same in both directions. Empty cleaned text is a palindrome.",
    "hints": [
      "The next meaningful character can come from either end.",
      "Can two indices skip punctuation without allocating a cleaned copy?"
    ],
    "brute": "Build a lowercase list of meaningful characters and compare it with its reversal. This is a simple baseline; a deque could also consume that cleaned sequence from both ends, but still needs linear copied storage.",
    "bruteCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    cleaned = [char.lower() for char in s if char.isalnum()]\n    return cleaned == cleaned[::-1]",
    "bruteCost": "O(n) time and O(n) auxiliary storage for the filtered list and its reverse, plus one boolean output. ASCII validation is another linear scan; it does not change the bound.",
    "optimal": "Move left/right indices inward, skipping punctuation on each side, then compare lowercase characters. Every index advances monotonically; this keeps the two-ended reasoning while removing the copied sequence.",
    "optimalCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True",
    "optimalCost": "O(n) time and O(1) auxiliary space for indices, with one boolean output. Under the ASCII contract, each character check/lowercase conversion has constant cost; the improvement is space, not asymptotic time.",
    "trace": [
      [
        "\"A, b a!\"",
        "Skip !; compare A with a",
        "Match"
      ],
      [
        "Middle region \", b \"",
        "Skip comma/spaces; only b remains",
        "True"
      ],
      [
        "\"race a car\"",
        "Cleaned text is raceacar",
        "An unequal pair gives False"
      ]
    ],
    "edges": "Empty strings, punctuation only, one character, mixed case, and digits. This example rejects non-ASCII text rather than silently choosing a Unicode normalization or case-expansion policy; the numeric lab instead compares exact integer values.",
    "follow": "A deque is useful when values arrive or leave at endpoints. If all text is already indexable, two pointers can avoid constructing a deque; neither approach needs the values to be sorted.",
    "fn": "valid_palindrome"
  },
  {
    "title": "Subarray Sum Equals K",
    "difficulty": "Medium",
    "slug": "subarray-sum-equals-k",
    "problem": "Count all nonempty contiguous subarrays of an integer list whose sum equals k. Values may be negative or zero; return an integer count without changing nums.",
    "hints": [
      "If the current prefix sum is p, a prior prefix p-k starts a valid interval.",
      "Several earlier prefixes may have the same sum, so store counts rather than membership."
    ],
    "brute": "Choose each start, extend its end, and update a running sum. Count every matching end; do not stop after the first because later values may add zero or cancel.",
    "bruteCode": "def subarray_sum(nums, k):\n    answer = 0\n    for start in range(len(nums)):\n        total = 0\n        for end in range(start, len(nums)):\n            total += nums[end]\n            if total == k:\n                answer += 1\n    return answer",
    "bruteCost": "O(n²) time and O(1) auxiliary space, with one integer output. Running sums avoid copying each candidate slice.",
    "optimal": "Start prefix frequencies with {0:1} for the empty prefix before the list. Add the current value, query how many earlier prefixes equal prefix-k, and only then record the current prefix.",
    "optimalCode": "def subarray_sum(nums, k):\n    frequency = {0: 1}\n    prefix = answer = 0\n    for value in nums:\n        prefix += value\n        answer += frequency.get(prefix - k, 0)\n        frequency[prefix] = frequency.get(prefix, 0) + 1\n    return answer",
    "optimalCost": "Expected O(n) time, O(n) auxiliary prefix-count entries, and one integer output; worst-case dictionary degradation can make time O(n²). The count can reach n(n+1)/2, and costs assume fixed-size arithmetic.",
    "trace": [
      [
        "nums=[1,-1,0], k=0",
        "Begin frequency {0:1}",
        "answer=0"
      ],
      [
        "Read 1",
        "prefix 1 has no earlier matching prefix",
        "answer=0"
      ],
      [
        "Read -1",
        "prefix 0 matches one earlier 0; then record current 0",
        "answer=1"
      ],
      [
        "Read 0",
        "prefix 0 matches two earlier 0 prefixes",
        "answer=3"
      ]
    ],
    "edges": "Empty, all zeros, negative values, repeated prefix sums, and intervals starting at index zero. Query before incrementing, especially for k=0, to avoid counting an empty interval.",
    "follow": "A positive-only sliding-window argument fails with negatives. A set also loses how many earlier starts share the same prefix sum; the value must be a frequency.",
    "fn": "subarray_sum"
  },
  {
    "fn": "can_finish",
    "title": "Course Schedule",
    "difficulty": "Medium",
    "slug": "course-schedule",
    "problem": "For n courses and prerequisite pairs [course, prerequisite], decide whether all courses can finish. Duplicate pairs add no new requirement.",
    "brute": "Run a fresh directed path search from each course to see whether it can return to its starting vertex.",
    "bruteCode": "def can_finish(n, prerequisites):\n    adj = [[] for _ in range(n)]\n    for course,pre in prerequisites:\n        adj[pre].append(course)\n    for start in range(n):\n        seen,stack = set(),list(adj[start])\n        while stack:\n            u = stack.pop()\n            if u == start:\n                return False\n            if u not in seen:\n                seen.add(u)\n                stack.extend(adj[u])\n    return True",
    "bruteCost": "O(V(V+E)) time and O(V+E) graph/pending storage.",
    "optimal": "Kahn removes indegree0 courses. Every vertex is removed exactly when all prerequisite edges are satisfied; an incomplete count proves a directed cycle.",
    "optimalCode": "from collections import deque\n\ndef can_finish(n, prerequisites):\n    adj,indegree = [set() for _ in range(n)],[0]*n\n    for course,pre in prerequisites:\n        if course not in adj[pre]:\n            adj[pre].add(course)\n            indegree[course] += 1\n    queue = deque(u for u in range(n) if indegree[u] == 0)\n    count = 0\n    while queue:\n        u = queue.popleft()\n        count += 1\n        for v in adj[u]:\n            indegree[v] -= 1\n            if indegree[v] == 0:\n                queue.append(v)\n    return count == n",
    "optimalCost": "Expected O(V+E) time with set deduplication, O(V+E) graph/state storage. Sets need not determine a unique course order.",
    "hints": [
      "Run a fresh directed path search from each course to see whether it can return to its starting vertex.",
      "Kahn removes indegree0 courses. Every vertex is removed exactly when all prerequisite edges are satisfied; an incomplete count proves a directed cycle."
    ],
    "trace": [
      [
        "n2, [[1,0]]",
        "0 has no prerequisites and unlocks1",
        "True"
      ],
      [
        "Add [0,1]",
        "Neither vertex is ready",
        "False"
      ]
    ],
    "edges": "No prerequisites, duplicate pairs, self prerequisite and disconnected cyclic component.",
    "follow": "The residual can include descendants of a cycle; DFS back-edge parents provide an actual witness."
  },
  {
    "title": "Minimum Window Substring",
    "difficulty": "Hard",
    "slug": "minimum-window-substring",
    "problem": "Return the shortest contiguous substring of s containing every code point of t with at least its required multiplicity. Return an empty string when none exists or t is empty; ties here keep the earliest window.",
    "hints": [
      "A target with two A values needs two A values in the window.",
      "Expand to become valid, then shrink while it stays valid."
    ],
    "brute": "For every start, extend the endpoint and count characters. When all target requirements are met, keep the best bounds; slice only the final answer.",
    "bruteCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    best = None\n    for left in range(len(s)):\n        have = Counter()\n        for right in range(left, len(s)):\n            have[s[right]] += 1\n            if all(have[char] >= count for char, count in need.items()):\n                if best is None or right - left + 1 < best[1] - best[0]:\n                    best = (left, right + 1)\n                break\n    return \"\" if best is None else s[best[0]:best[1]]",
    "bruteCost": "O(|t| + |s|²(d + 1)) expected upper-bound time for d distinct target code points. Counter storage is O(d + a), where a is the maximum distinct source code points in a tested window; output has up to O(|s|) code points.",
    "optimal": "Keep a moving window and count only required code points. Formed counts how many distinct requirements are satisfied; when all are satisfied, advance the left endpoint until one requirement becomes missing.",
    "optimalCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    have = {}\n    formed = left = 0\n    best = None\n    for right, char in enumerate(s):\n        if char in need:\n            have[char] = have.get(char, 0) + 1\n            if have[char] == need[char]:\n                formed += 1\n        while formed == len(need):\n            if best is None or right - left + 1 < best[1] - best[0]:\n                best = (left, right + 1)\n            old = s[left]\n            if old in need:\n                have[old] -= 1\n                if have[old] < need[old]:\n                    formed -= 1\n            left += 1\n    return \"\" if best is None else s[best[0]:best[1]]",
    "optimalCost": "O(|s| + |t|) expected time with expected O(1) dictionary actions; each endpoint moves forward at most |s| times. O(d) auxiliary counts/bounds excluding O(k) returned text for window length k; total extra peak is O(d + k).",
    "trace": [
      [
        "s=ADOBECODEBANC, t=ABC",
        "first valid prefix ends at index 5",
        "ADOBEC"
      ],
      [
        "expand and shrink",
        "left discards surplus and irrelevant letters",
        "requirements stay tracked"
      ],
      [
        "right reaches final C",
        "best valid window is BANC",
        "return BANC"
      ]
    ],
    "edges": "Empty target returns empty; a target longer than the source cannot fit. Repeated target characters must be counted, and s=AAAB, t=AAB returns AAB.",
    "follow": "Why is the nested shrink loop linear overall? The left endpoint never moves backward, so it advances at most |s| times across all right endpoints.",
    "fn": "minimum_window"
  }
];
  const practice=[
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Palindrome",
    "Easy",
    "valid-palindrome",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Missing Number",
    "Easy",
    "missing-number",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Best Time to Buy and Sell Stock",
    "Easy",
    "best-time-to-buy-and-sell-stock",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Subarray Sum Equals K",
    "Medium",
    "subarray-sum-equals-k",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Daily Temperatures",
    "Medium",
    "daily-temperatures",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Coin Change",
    "Medium",
    "coin-change",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Minimum Window Substring",
    "Hard",
    "minimum-window-substring",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Largest Rectangle in Histogram",
    "Hard",
    "largest-rectangle-in-histogram",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ]
];
  const quiz=[
  {
    "question": "Does a matching feature rule prove correctness?",
    "options": [
      "No",
      "Always",
      "Only for sorted arrays"
    ],
    "correct": 0,
    "why": "The attached assumptions still need verification."
  },
  {
    "question": "Which fact permits ordinary Dijkstra?",
    "options": [
      "A connected graph alone",
      "Nonnegative edge weights",
      "A small graph"
    ],
    "correct": 1,
    "why": "Negative edges break its settled-minimum proof."
  },
  {
    "question": "Why distinguish signed sums?",
    "options": [
      "Prefix sums cannot add negatives",
      "Sorting fixes every subarray question",
      "Positive-only shrink rules can fail"
    ],
    "correct": 2,
    "why": "Negative values change window monotonicity."
  },
  {
    "question": "What if several rules match?",
    "options": [
      "Compare valid alternatives",
      "Always pick the first",
      "Reject the problem"
    ],
    "correct": 0,
    "why": "A problem may admit several correct approaches."
  },
  {
    "question": "What does empty features request?",
    "options": [
      "A guessed algorithm",
      "More clarification",
      "An automatic solution"
    ],
    "correct": 1,
    "why": "No sufficient observed constraints were supplied."
  }
];
  const modes={
  "trace": {
    "label": "Match observed features to conditional patterns",
    "fields": [
      "features"
    ]
  }
};
  const samples=[
  {
    "label": "Sorted pair",
    "mode": "trace",
    "values": {
      "features": "[\"sorted\", \"pair\"]"
    }
  },
  {
    "label": "Signed contiguous sum",
    "mode": "trace",
    "values": {
      "features": "[\"contiguous\", \"sum\", \"signed\"]"
    }
  },
  {
    "label": "Streaming median",
    "mode": "trace",
    "values": {
      "features": "[\"stream\", \"median\"]"
    }
  },
  {
    "label": "Multiple candidate techniques",
    "mode": "trace",
    "values": {
      "features": "[\"sorted\", \"pair\", \"lookup\"]"
    }
  },
  {
    "label": "Clarify before choosing",
    "mode": "trace",
    "values": {
      "features": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('features',P.json)];}
  window.CheatSheetLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"suggest_patterns"};
  function boot(){K.mount({id:"cheat-sheet",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('features',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
