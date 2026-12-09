/* 12-week study plan: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def build_study_plan(hours, completed):",
    "    # completed is a learned syllabus prefix, not browser completion state.",
    "    # Each unit is 30 minutes; estimates are adjustable guidance, not mastery claims.",
    "    curriculum = [('big-o', 2), ('amortized-analysis', 2), ('recursion', 2), ('problem-solving', 2), ('arrays', 2), ('dynamic-arrays', 2), ('strings', 2), ('linked-lists', 2), ('stacks', 2), ('queues', 2), ('circular-queue', 2), ('deque', 2), ('hash-tables', 2), ('maps', 2), ('sets', 2), ('linear-search', 2), ('binary-search', 2), ('binary-search-answer', 2), ('bubble-sort', 2), ('selection-sort', 2), ('insertion-sort', 2), ('merge-sort', 2), ('quick-sort', 2), ('heap-sort', 2), ('counting-sort', 2), ('radix-sort', 2), ('bucket-sort', 2), ('quickselect', 2), ('binary-trees', 2), ('bst', 2), ('avl', 2), ('red-black', 3), ('b-trees', 3), ('heaps', 2), ('tries', 2), ('segment-tree', 2), ('fenwick-tree', 2), ('graph-representations', 2), ('bfs', 2), ('dfs', 2), ('cycle-detection', 2), ('topological-sort', 2), ('bipartite', 2), ('dijkstra', 2), ('bellman-ford', 3), ('floyd-warshall', 3), ('zero-one-bfs', 2), ('a-star', 2), ('union-find', 2), ('kruskal', 2), ('prim', 2), ('scc', 3), ('bridges', 3), ('divide-conquer', 2), ('backtracking', 2), ('greedy', 2), ('dp-1d', 3), ('dp-grid', 3), ('dp-knapsack', 3), ('dp-lcs', 3), ('dp-edit-distance', 3), ('dp-lis', 3), ('dp-interval', 3), ('dp-tree', 3), ('dp-bitmask', 3), ('dp-digit', 3), ('bit-manipulation', 2), ('math-gcd', 2), ('math-sieve', 2), ('math-modular', 2), ('math-fast-power', 2), ('math-combinatorics', 2), ('kmp', 2), ('rabin-karp', 2), ('z-algorithm', 2), ('manacher', 3), ('two-pointers', 2), ('sliding-window', 2), ('fast-slow', 2), ('prefix-sum', 2), ('merge-intervals', 2), ('cyclic-sort', 2), ('list-reversal', 2), ('monotonic-stack', 2), ('monotonic-queue', 2), ('top-k', 2), ('two-heaps', 2), ('k-way-merge', 2), ('line-sweep', 2), ('lru', 2), ('lfu', 3), ('skip-list', 3), ('bloom-filter', 2), ('sparse-table', 2), ('mock-interviews', 2), ('thinking-aloud', 2), ('cheat-sheet', 2), ('study-plan-8', 2), ('study-plan-12', 2)]",
    "    weeks = 12",
    "    cursor, partial, plan = completed, 0, []",
    "    for week in range(1, weeks + 1):",
    "        sessions = [[\"Recall earlier material\", 30]]",
    "        if week > weeks - 2:",
    "            sessions.append([\"Timed mock and review\", 30])",
    "        free = 2 * hours - len(sessions)",
    "        while free > 0 and cursor < len(curriculum):",
    "            topic, units = curriculum[cursor]",
    "            sessions.append([topic, 30])",
    "            partial += 1",
    "            free -= 1",
    "            if partial == units:",
    "                cursor += 1",
    "                partial = 0",
    "        plan.append({\"week\": week, \"sessions\": sessions, \"minutes\": sum(x[1] for x in sessions),",
    "                     \"budget\": 60 * hours, \"spare\": 30 * free})",
    "    return {\"weeks\": plan, \"completed_prefix\": cursor, \"partial_units\": partial,",
    "            \"remaining\": [topic for topic, _ in curriculum[cursor:]]}"
  ]
};
  function validate(h,c){P.whole(h,1,20);P.whole(c,0,99);}

function record(mode,hours,completed){validate(hours,completed);const curriculum=[["big-o", 2], ["amortized-analysis", 2], ["recursion", 2], ["problem-solving", 2], ["arrays", 2], ["dynamic-arrays", 2], ["strings", 2], ["linked-lists", 2], ["stacks", 2], ["queues", 2], ["circular-queue", 2], ["deque", 2], ["hash-tables", 2], ["maps", 2], ["sets", 2], ["linear-search", 2], ["binary-search", 2], ["binary-search-answer", 2], ["bubble-sort", 2], ["selection-sort", 2], ["insertion-sort", 2], ["merge-sort", 2], ["quick-sort", 2], ["heap-sort", 2], ["counting-sort", 2], ["radix-sort", 2], ["bucket-sort", 2], ["quickselect", 2], ["binary-trees", 2], ["bst", 2], ["avl", 2], ["red-black", 3], ["b-trees", 3], ["heaps", 2], ["tries", 2], ["segment-tree", 2], ["fenwick-tree", 2], ["graph-representations", 2], ["bfs", 2], ["dfs", 2], ["cycle-detection", 2], ["topological-sort", 2], ["bipartite", 2], ["dijkstra", 2], ["bellman-ford", 3], ["floyd-warshall", 3], ["zero-one-bfs", 2], ["a-star", 2], ["union-find", 2], ["kruskal", 2], ["prim", 2], ["scc", 3], ["bridges", 3], ["divide-conquer", 2], ["backtracking", 2], ["greedy", 2], ["dp-1d", 3], ["dp-grid", 3], ["dp-knapsack", 3], ["dp-lcs", 3], ["dp-edit-distance", 3], ["dp-lis", 3], ["dp-interval", 3], ["dp-tree", 3], ["dp-bitmask", 3], ["dp-digit", 3], ["bit-manipulation", 2], ["math-gcd", 2], ["math-sieve", 2], ["math-modular", 2], ["math-fast-power", 2], ["math-combinatorics", 2], ["kmp", 2], ["rabin-karp", 2], ["z-algorithm", 2], ["manacher", 3], ["two-pointers", 2], ["sliding-window", 2], ["fast-slow", 2], ["prefix-sum", 2], ["merge-intervals", 2], ["cyclic-sort", 2], ["list-reversal", 2], ["monotonic-stack", 2], ["monotonic-queue", 2], ["top-k", 2], ["two-heaps", 2], ["k-way-merge", 2], ["line-sweep", 2], ["lru", 2], ["lfu", 3], ["skip-list", 3], ["bloom-filter", 2], ["sparse-table", 2], ["mock-interviews", 2], ["thinking-aloud", 2], ["cheat-sheet", 2], ["study-plan-8", 2], ["study-plan-12", 2]],weeks=12,r=P.recorder(codes,mode),plan=[];let cursor=completed,partial=0;
 const state=(week,sessions=[])=>({proseLanes:[0],lanes:[P.lane('Current week sessions · 30 minutes each',sessions),P.lane('Used / budget minutes by week',plan.map(w=>w.minutes+'/'+w.budget),[],[],[],plan.map(w=>'Week '+w.week)),P.lane('Planned finished prefix / current partial blocks',[cursor,partial])],variables:`week=${week}/${weeks}; weekly budget=${hours} hours; estimates do not certify mastery`});r.emit('cursor, partial, plan = completed, 0, []','Start after the explicitly learned syllabus prefix.',state(0));for(let week=1;week<=weeks;week++){const sessions=[['Recall earlier material',30]];if(week>weeks-2)sessions.push(['Timed mock and review',30]);let free=2*hours-sessions.length;r.emit('free = 2 * hours - len(sessions)','Reserve weekly retrieval practice and final mock sessions first.',state(week,sessions));while(free>0&&cursor<curriculum.length){const[topic,units]=curriculum[cursor];sessions.push([topic,30]);partial++;free--;if(partial===units){cursor++;partial=0;}r.emit('sessions.append([topic, 30])','Spend one available block; topics may span weeks without exceeding capacity.',state(week,sessions));}plan.push({week,sessions,minutes:sessions.reduce((s,x)=>s+x[1],0),budget:60*hours,spare:30*free});r.emit('plan.append({"week": week, "sessions": sessions, "minutes": sum(x[1] for x in sessions),','Save the week with its budget, used time and remaining capacity.',state(week,sessions));}const result={weeks:plan,completed_prefix:cursor,partial_units:partial,remaining:curriculum.slice(cursor).map(x=>x[0])};r.emit('return {"weeks": plan, "completed_prefix": cursor, "partial_units": partial,','Unscheduled topics stay visible; add time or weeks if the estimate does not fit.',{...state(weeks),proseLanes:[1],lanes:[P.lane('Used / budget minutes by week',plan.map(w=>w.minutes+'/'+w.budget),[],[],[],plan.map(w=>'Week '+w.week)),P.lane('Unfinished topic IDs · includes a partially studied topic',result.remaining),P.lane('Forecast completed prefix / partial blocks',[cursor,partial])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "fn": "binary_find",
    "title": "Binary Search",
    "difficulty": "Easy",
    "slug": "binary-search",
    "problem": "In a sorted nondecreasing integer list, return any index holding target or -1. Duplicates are allowed by this extension; input remains unchanged.",
    "brute": "Scan until the first equal value is found.",
    "bruteCode": "def binary_find(nums, target):\n    # Scan until the first equal value is found.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) worst-case time, O(1) auxiliary space, scalar output.",
    "optimal": "Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.",
    "optimalCode": "def binary_find(nums, target):\n    # Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary state, integer output; sorted random-access input is a precondition, not an uncounted sorting step.",
    "hints": [
      "What can be excluded after comparing the midpoint?",
      "An inclusive interval becomes empty when lo > hi."
    ],
    "trace": [
      [
        "[1,3,5,7,9], target 7",
        "mid 2 gives 5; keep indices 3..4",
        "lo=3"
      ],
      [
        "Next mid 3",
        "Value 7 matches",
        "Return 3"
      ]
    ],
    "edges": "Empty, one value, absent target, endpoints, duplicates; any matching index is valid.",
    "follow": "For first/last occurrence, continue toward a boundary instead of returning immediately."
  },
  {
    "title": "Valid Parentheses",
    "difficulty": "Easy",
    "slug": "valid-parentheses",
    "problem": "Decide whether a string of (), [], and {} brackets closes each opening with the right type and nesting order. \"([])\" is valid, while \"([)]\" is not. A string is a sequence of characters.",
    "hints": [
      "The most recently opened bracket must close first.",
      "Put opening brackets on a stack. Each closing bracket must match the top."
    ],
    "brute": "Repeatedly remove adjacent matching pairs until the string stops changing. A valid nested string eventually disappears, but each pass may copy almost the whole remaining string.",
    "bruteCode": "def valid_brackets_brute(s):\n    while True:\n        shortened = s.replace(\"()\", \"\").replace(\"[]\", \"\").replace(\"{}\", \"\")\n        if shortened == s:\n            return s == \"\"\n        s = shortened",
    "bruteCost": "O(n²) worst-case time for n characters: deeply nested brackets can need many linear scans. O(n) peak auxiliary space for temporary strings.",
    "optimal": "Use a stack for unmatched openings. A closing bracket removes exactly one opening if it matches; otherwise return False. No character is pushed or popped more than once.",
    "optimalCode": "def valid_brackets(s):\n    stack = []\n    opening = {\"(\", \"[\", \"{\"}      # A set of allowed openings.\n    matching = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}  # Closing → opening.\n    for char in s:\n        if char in opening:\n            stack.append(char)\n        elif char in matching:\n            if not stack or stack.pop() != matching[char]:\n                return False\n        else:\n            return False         # This problem accepts brackets only.\n    return not stack",
    "optimalCost": "O(n) total time and O(n) auxiliary space for unmatched openings. The set and map have fixed size. End-of-list stack operations have O(1) amortized cost.",
    "trace": [
      [
        "Read (",
        "push (",
        "stack = [(]"
      ],
      [
        "Read [",
        "push [",
        "stack = [(, []"
      ],
      [
        "Read ]",
        "top [ matches; pop it",
        "stack = [(]"
      ],
      [
        "Read )",
        "top ( matches; pop it",
        "empty stack: return True"
      ]
    ],
    "proof": "Charge each character for its own push or match check. Every opening can be removed once, so all stack removals together are at most n.",
    "usage": "print(valid_brackets(\"([])\"))  # True",
    "edges": "A closing bracket with no opening fails immediately. Leftover openings fail at the end. Our extension treats the empty string as valid.",
    "follow": "Why is a counter insufficient for multiple bracket types? It can count openings without remembering their types or nesting order.",
    "fn": "valid_brackets",
    "bruteFn": "valid_brackets_brute"
  },
  {
    "slug": "house-robber",
    "title": "House Robber",
    "difficulty": "Medium",
    "fn": "rob",
    "problem": "Select nonadjacent house values for maximum profit, allowing no houses.",
    "brute": "Choose take or skip recursively.",
    "bruteCode": "def rob(nums):\n    def visit(i):\n        if i >= len(nums):\n            return 0\n        return max(visit(i+1), nums[i]+visit(i+2))\n    return visit(0)",
    "bruteCost": "O(2^N) upper-bound time, O(N) live recursion, scalar output.",
    "optimal": "Keep best values for the previous one-house and two-house prefixes.",
    "optimalCode": "def rob(nums):\n    two_back, one_back = 0, 0\n    for value in nums:\n        two_back, one_back = one_back, max(one_back,two_back+value)\n    return one_back",
    "optimalCost": "O(N) time, O(1) auxiliary, scalar output.",
    "hints": [
      "Taking one house excludes exactly its neighbor.",
      "Skip-all has value0."
    ],
    "trace": [
      [
        "[2,7,9,3,1]",
        "Take indices0,2,4",
        "2+9+1=12"
      ],
      [
        "Compare skip/take at every prefix",
        "Earlier states are reused",
        "12"
      ]
    ],
    "edges": "Empty input, one house and ties.",
    "follow": "How does a circular street change the cases?"
  },
  {
    "fn": "islands",
    "title": "Number of Islands",
    "difficulty": "Medium",
    "slug": "number-of-islands",
    "problem": "Count four-neighbor components of string \"1\" land in a rectangular grid; preserve input. Empty grid returns0.",
    "brute": "Treat each land cell as a label and repeatedly merge labels across adjacent land until components agree.",
    "bruteCode": "def islands(grid):\n    if not grid or not grid[0]:\n        return 0\n    rows,cols = len(grid),len(grid[0])\n    labels = {(r,c):(r,c) for r in range(rows) for c in range(cols) if grid[r][c] == \"1\"}\n    for r,c in list(labels):\n        for p in [(r+1,c),(r,c+1)]:\n            if p in labels and labels[r,c] != labels[p]:\n                old,new = labels[p],labels[r,c]\n                labels = {cell:new if label == old else label for cell,label in labels.items()}\n    return len(set(labels.values()))",
    "bruteCost": "O((RC)²) expected upper-bound time and O(RC) labels/temporary storage.",
    "optimal": "Each unseen land cell starts one DFS component. Mark land when pushing so each cell enters the stack once.",
    "optimalCode": "def islands(grid):\n    if not grid or not grid[0]:\n        return 0\n    rows,cols,seen,answer = len(grid),len(grid[0]),set(),0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] != \"1\" or (r,c) in seen:\n                continue\n            answer += 1\n            seen.add((r,c))\n            stack = [(r,c)]\n            while stack:\n                x,y = stack.pop()\n                for a,b in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:\n                    if 0 <= a < rows and 0 <= b < cols and grid[a][b] == \"1\" and (a,b) not in seen:\n                        seen.add((a,b))\n                        stack.append((a,b))\n    return answer",
    "optimalCost": "O(RC) expected time, O(RC) seen/stack worst case. In-place marking is another contract, not used here.",
    "hints": [
      "Treat each land cell as a label and repeatedly merge labels across adjacent land until components agree.",
      "Each unseen land cell starts one DFS component. Mark land when pushing so each cell enters the stack once."
    ],
    "trace": [
      [
        "[[1,1,0],[0,1,0],[1,0,1]]",
        "First component visits three cells",
        "Count1"
      ],
      [
        "Two remaining isolated land cells",
        "Each starts another traversal",
        "Count3"
      ]
    ],
    "edges": "All water, all land, diagonal-only adjacency, empty rows; diagonals do not connect islands.",
    "follow": "For eight-neighbor islands, change the adjacency definition before reasoning about the answer."
  },
  {
    "fn": "ladder_length",
    "title": "Word Ladder",
    "difficulty": "Hard",
    "slug": "word-ladder",
    "problem": "Find the shortest sequence length from begin to end changing one lowercase letter at a time. Every intermediate/end word must be in the equal-length dictionary; return0 if impossible.",
    "brute": "Build an explicit graph by comparing every pair of dictionary words and then BFS it.",
    "bruteCode": "from collections import deque\n\ndef ladder_length(begin, end, words):\n    if begin == end:\n        return 1\n    words = set(words)\n    if end not in words:\n        return 0\n    vertices = list(words | {begin})\n    adj = {word:[] for word in vertices}\n    for i,a in enumerate(vertices):\n        for b in vertices[i+1:]:\n            if sum(x != y for x,y in zip(a,b)) == 1:\n                adj[a].append(b)\n                adj[b].append(a)\n    queue, seen = deque([(begin,1)]), {begin}\n    while queue:\n        word,depth = queue.popleft()\n        if word == end:\n            return depth\n        for other in adj[word]:\n            if other not in seen:\n                seen.add(other)\n                queue.append((other,depth+1))\n    return 0",
    "bruteCost": "O(W²L) time and O(W²+WL) graph/text storage for W words of length L.",
    "optimal": "Generate only one-letter substitutions of each dequeued word. Remove a word from the available set when it is enqueued.",
    "optimalCode": "from collections import deque\nfrom string import ascii_lowercase\n\ndef ladder_length(begin, end, words):\n    if begin == end:\n        return 1\n    available = set(words)\n    if end not in available:\n        return 0\n    available.discard(begin)\n    queue = deque([(begin,1)])\n    while queue:\n        word,depth = queue.popleft()\n        for i in range(len(word)):\n            for char in ascii_lowercase:\n                other = word[:i] + char + word[i+1:]\n                if other in available:\n                    if other == end:\n                        return depth+1\n                    available.remove(other)\n                    queue.append((other,depth+1))\n    return 0",
    "optimalCost": "Expected O(W·26·L²) time accounting for length-L string construction/hashing, O(WL) dictionary/frontier text and O(L) temporary text. Alphabet size26 is fixed.",
    "hints": [
      "Build an explicit graph by comparing every pair of dictionary words and then BFS it.",
      "Generate only one-letter substitutions of each dequeued word. Remove a word from the available set when it is enqueued."
    ],
    "trace": [
      [
        "hit→hot→dot→dog→cog",
        "Every hop changes one letter",
        "length5"
      ],
      [
        "cog absent from dictionary",
        "End is not permitted",
        "return0"
      ]
    ],
    "edges": "Duplicate dictionary words, begin in dictionary, absent end, disconnected words. All words must have the same length; begin=end returns1 as an explicit extension.",
    "follow": "Bidirectional BFS can reduce explored states; Word Ladder II additionally returns all shortest paths and needs a predecessor DAG."
  }
];
  const practice=[
  [
    "Binary Search",
    "Easy",
    "binary-search",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Parentheses",
    "Easy",
    "valid-parentheses",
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
    "House Robber",
    "Medium",
    "house-robber",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of Islands",
    "Medium",
    "number-of-islands",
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
    "Word Ladder",
    "Hard",
    "word-ladder",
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
    "question": "Does a scheduled topic become completed in the notebook?",
    "options": [
      "No",
      "Automatically",
      "Only in week one"
    ],
    "correct": 0,
    "why": "The planner never changes browser completion state."
  },
  {
    "question": "What happens if time is insufficient?",
    "options": [
      "The tool silently overbooks",
      "Unfinished topics stay visible",
      "All topics count as learned"
    ],
    "correct": 1,
    "why": "Capacity is enforced and the backlog is explicit."
  },
  {
    "question": "Why reserve retrieval?",
    "options": [
      "It guarantees mastery",
      "It replaces all implementation",
      "Recall exposes gaps and guides review"
    ],
    "correct": 2,
    "why": "Practice without notes supplies evidence beyond rereading."
  },
  {
    "question": "Can a topic span two weeks?",
    "options": [
      "Yes",
      "No",
      "Only the final topic"
    ],
    "correct": 0,
    "why": "Partial half-hour blocks carry forward without exceeding a week budget."
  },
  {
    "question": "What does learned prefix75 mean?",
    "options": [
      "Any75 random topics",
      "The first75 syllabus topics are already learned",
      "75 percent quiz score"
    ],
    "correct": 1,
    "why": "The input is a specific contiguous syllabus prefix, not browser progress."
  }
];
  const modes={
  "trace": {
    "label": "Capacity-aware syllabus sessions and retrieval",
    "fields": [
      "hours",
      "completed"
    ]
  }
};
  const samples=[
  {
    "label": "Full curriculum estimate",
    "mode": "trace",
    "values": {
      "hours": "11",
      "completed": "0"
    }
  },
  {
    "label": "Low capacity reveals backlog",
    "mode": "trace",
    "values": {
      "hours": "1",
      "completed": "0"
    }
  },
  {
    "label": "Resume after lesson 75",
    "mode": "trace",
    "values": {
      "hours": "11",
      "completed": "75"
    }
  },
  {
    "label": "All topics learned",
    "mode": "trace",
    "values": {
      "hours": "11",
      "completed": "99"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('hours',t=>K.integer(t,1,20)),read('completed',t=>K.integer(t,0,99))];}
  window.StudyPlan12Lesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"build_study_plan"};
  function boot(){K.mount({id:"study-plan-12",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('hours',t=>K.integer(t,1,20)),read('completed',t=>K.integer(t,0,99)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
