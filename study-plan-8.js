/* 8-week study plan: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def build_study_plan(hours, completed):",
    "    # completed is a learned syllabus prefix, not browser completion state.",
    "    # Each unit is 30 minutes; estimates are adjustable guidance, not mastery claims.",
    "    curriculum = [('big-o', 2), ('amortized-analysis', 2), ('recursion', 2), ('problem-solving', 2), ('arrays', 2), ('dynamic-arrays', 2), ('strings', 2), ('linked-lists', 2), ('stacks', 2), ('queues', 2), ('circular-queue', 2), ('deque', 2), ('hash-tables', 2), ('maps', 2), ('sets', 2), ('linear-search', 2), ('binary-search', 2), ('binary-search-answer', 2), ('bubble-sort', 2), ('selection-sort', 2), ('insertion-sort', 2), ('merge-sort', 2), ('quick-sort', 2), ('heap-sort', 2), ('counting-sort', 2), ('radix-sort', 2), ('bucket-sort', 2), ('quickselect', 2), ('binary-trees', 2), ('bst', 2), ('avl', 2), ('red-black', 3), ('b-trees', 3), ('heaps', 2), ('tries', 2), ('segment-tree', 2), ('fenwick-tree', 2), ('graph-representations', 2), ('bfs', 2), ('dfs', 2), ('cycle-detection', 2), ('topological-sort', 2), ('bipartite', 2), ('dijkstra', 2), ('bellman-ford', 3), ('floyd-warshall', 3), ('zero-one-bfs', 2), ('a-star', 2), ('union-find', 2), ('kruskal', 2), ('prim', 2), ('scc', 3), ('bridges', 3), ('divide-conquer', 2), ('backtracking', 2), ('greedy', 2), ('dp-1d', 3), ('dp-grid', 3), ('dp-knapsack', 3), ('dp-lcs', 3), ('dp-edit-distance', 3), ('dp-lis', 3), ('dp-interval', 3), ('dp-tree', 3), ('dp-bitmask', 3), ('dp-digit', 3), ('bit-manipulation', 2), ('math-gcd', 2), ('math-sieve', 2), ('math-modular', 2), ('math-fast-power', 2), ('math-combinatorics', 2), ('kmp', 2), ('rabin-karp', 2), ('z-algorithm', 2), ('manacher', 3), ('two-pointers', 2), ('sliding-window', 2), ('fast-slow', 2), ('prefix-sum', 2), ('merge-intervals', 2), ('cyclic-sort', 2), ('list-reversal', 2), ('monotonic-stack', 2), ('monotonic-queue', 2), ('top-k', 2), ('two-heaps', 2), ('k-way-merge', 2), ('line-sweep', 2), ('lru', 2), ('lfu', 3), ('skip-list', 3), ('bloom-filter', 2), ('sparse-table', 2), ('mock-interviews', 2), ('thinking-aloud', 2), ('cheat-sheet', 2), ('study-plan-8', 2), ('study-plan-12', 2)]",
    "    weeks = 8",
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

function record(mode,hours,completed){validate(hours,completed);const curriculum=[["big-o", 2], ["amortized-analysis", 2], ["recursion", 2], ["problem-solving", 2], ["arrays", 2], ["dynamic-arrays", 2], ["strings", 2], ["linked-lists", 2], ["stacks", 2], ["queues", 2], ["circular-queue", 2], ["deque", 2], ["hash-tables", 2], ["maps", 2], ["sets", 2], ["linear-search", 2], ["binary-search", 2], ["binary-search-answer", 2], ["bubble-sort", 2], ["selection-sort", 2], ["insertion-sort", 2], ["merge-sort", 2], ["quick-sort", 2], ["heap-sort", 2], ["counting-sort", 2], ["radix-sort", 2], ["bucket-sort", 2], ["quickselect", 2], ["binary-trees", 2], ["bst", 2], ["avl", 2], ["red-black", 3], ["b-trees", 3], ["heaps", 2], ["tries", 2], ["segment-tree", 2], ["fenwick-tree", 2], ["graph-representations", 2], ["bfs", 2], ["dfs", 2], ["cycle-detection", 2], ["topological-sort", 2], ["bipartite", 2], ["dijkstra", 2], ["bellman-ford", 3], ["floyd-warshall", 3], ["zero-one-bfs", 2], ["a-star", 2], ["union-find", 2], ["kruskal", 2], ["prim", 2], ["scc", 3], ["bridges", 3], ["divide-conquer", 2], ["backtracking", 2], ["greedy", 2], ["dp-1d", 3], ["dp-grid", 3], ["dp-knapsack", 3], ["dp-lcs", 3], ["dp-edit-distance", 3], ["dp-lis", 3], ["dp-interval", 3], ["dp-tree", 3], ["dp-bitmask", 3], ["dp-digit", 3], ["bit-manipulation", 2], ["math-gcd", 2], ["math-sieve", 2], ["math-modular", 2], ["math-fast-power", 2], ["math-combinatorics", 2], ["kmp", 2], ["rabin-karp", 2], ["z-algorithm", 2], ["manacher", 3], ["two-pointers", 2], ["sliding-window", 2], ["fast-slow", 2], ["prefix-sum", 2], ["merge-intervals", 2], ["cyclic-sort", 2], ["list-reversal", 2], ["monotonic-stack", 2], ["monotonic-queue", 2], ["top-k", 2], ["two-heaps", 2], ["k-way-merge", 2], ["line-sweep", 2], ["lru", 2], ["lfu", 3], ["skip-list", 3], ["bloom-filter", 2], ["sparse-table", 2], ["mock-interviews", 2], ["thinking-aloud", 2], ["cheat-sheet", 2], ["study-plan-8", 2], ["study-plan-12", 2]],weeks=8,r=P.recorder(codes,mode),plan=[];let cursor=completed,partial=0;
 const state=(week,sessions=[])=>({proseLanes:[0],lanes:[P.lane('Current week sessions · 30 minutes each',sessions),P.lane('Used / budget minutes by week',plan.map(w=>w.minutes+'/'+w.budget),[],[],[],plan.map(w=>'Week '+w.week)),P.lane('Planned finished prefix / current partial blocks',[cursor,partial])],variables:`week=${week}/${weeks}; weekly budget=${hours} hours; estimates do not certify mastery`});r.emit('cursor, partial, plan = completed, 0, []','Start after the explicitly learned syllabus prefix.',state(0));for(let week=1;week<=weeks;week++){const sessions=[['Recall earlier material',30]];if(week>weeks-2)sessions.push(['Timed mock and review',30]);let free=2*hours-sessions.length;r.emit('free = 2 * hours - len(sessions)','Reserve weekly retrieval practice and final mock sessions first.',state(week,sessions));while(free>0&&cursor<curriculum.length){const[topic,units]=curriculum[cursor];sessions.push([topic,30]);partial++;free--;if(partial===units){cursor++;partial=0;}r.emit('sessions.append([topic, 30])','Spend one available block; topics may span weeks without exceeding capacity.',state(week,sessions));}plan.push({week,sessions,minutes:sessions.reduce((s,x)=>s+x[1],0),budget:60*hours,spare:30*free});r.emit('plan.append({"week": week, "sessions": sessions, "minutes": sum(x[1] for x in sessions),','Save the week with its budget, used time and remaining capacity.',state(week,sessions));}const result={weeks:plan,completed_prefix:cursor,partial_units:partial,remaining:curriculum.slice(cursor).map(x=>x[0])};r.emit('return {"weeks": plan, "completed_prefix": cursor, "partial_units": partial,','Unscheduled topics stay visible; add time or weeks if the estimate does not fit.',{...state(weeks),proseLanes:[1],lanes:[P.lane('Used / budget minutes by week',plan.map(w=>w.minutes+'/'+w.budget),[],[],[],plan.map(w=>'Week '+w.week)),P.lane('Unfinished topic IDs · includes a partially studied topic',result.remaining),P.lane('Forecast completed prefix / partial blocks',[cursor,partial])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Two Sum",
    "difficulty": "Easy",
    "slug": "two-sum",
    "problem": "Given integer nums and target, return any two distinct original indexes whose values sum to target. Our standalone version returns None if no pair exists, extending the official one-solution guarantee.",
    "hints": [
      "Write the second index strictly after the first.",
      "For current value x, the only needed partner is target - x."
    ],
    "brute": "Check each unordered pair of positions once. This is a useful correctness baseline and a small-input test oracle.",
    "bruteCode": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return None",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary space. It checks at most n(n - 1)/2 pairs; output has at most two indexes.",
    "optimal": "Remember earlier values in a dictionary, which maps keys to values. Check before storing the current value so one position cannot serve as both indexes.",
    "optimalCode": "def two_sum(nums, target):\n    seen = {}\n    for j, value in enumerate(nums):\n        needed = target - value\n        if needed in seen:\n            return [seen[needed], j]\n        seen[value] = j  # Check first: do not reuse this index.\n    return None",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions, O(n) auxiliary space, and O(1) output. Hash collisions can degrade the worst case to O(n²); this is not a deterministic constant-time lookup guarantee.",
    "trace": [
      [
        "[3,3], target 6",
        "j=0 needs 3; nothing seen",
        "store 3 → 0"
      ],
      [
        "j=1",
        "needs 3; found at index 0",
        "return [0,1]"
      ]
    ],
    "edges": "Empty or singleton inputs return None. Equal values at different positions may form a pair; negative values are valid.",
    "follow": "If input is sorted, can two moving endpoints save memory? If you sort unsorted input, preserve original indexes and count sorting costs.",
    "fn": "two_sum"
  },
  {
    "title": "Reverse Linked List",
    "difficulty": "Easy",
    "slug": "reverse-linked-list",
    "problem": "Given the head of a finite, acyclic singly linked list, return a head whose values are reversed. The baseline allocates new nodes; the improved version may mutate and reuse the input nodes.",
    "hints": [
      "A value buffer gives an easy starting answer.",
      "Before rewriting next, save the old successor."
    ],
    "brute": "Collect values, then prepend a fresh node for each value in the original order. This reverses the output but allocates another chain.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_list(head):\n    values = []\n    current = head\n    while current is not None:\n        values.append(current.val)\n        current = current.next\n    result = None\n    for value in values:\n        result = ListNode(value, result)\n    return result",
    "bruteCost": "O(n) time, O(n) auxiliary value storage, and O(n) newly allocated output nodes. The input chain remains unchanged.",
    "optimal": "Keep a reversed prefix and an untouched suffix. Save the next node, redirect one link, and advance through the saved reference; no data values need to move.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_list(head):\n    previous = None\n    current = head\n    while current is not None:\n        following = current.next  # Keep access to the suffix.\n        current.next = previous\n        previous, current = current, following\n    return previous",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary references. Output reuses n input nodes; no new result nodes are allocated.",
    "trace": [
      [
        "1 → 2 → 3 → None",
        "save 2; redirect 1.next to None",
        "reversed prefix 1"
      ],
      [
        "current 2",
        "save 3; redirect 2.next to 1",
        "2 → 1"
      ],
      [
        "current 3",
        "save None; redirect 3.next to 2",
        "return 3 → 2 → 1"
      ]
    ],
    "edges": "Empty returns None; one node stays one node. A cyclic input violates this function’s acyclic-list precondition.",
    "follow": "A recursive reversal uses O(n) call frames in Python. Can you explain why iterative reversal keeps constant auxiliary state?",
    "fn": "reverse_list"
  },
  {
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "slug": "longest-substring-without-repeating-characters",
    "problem": "Return the length of the longest contiguous substring with no repeated character. A substring cannot skip positions.",
    "hints": [
      "Start with every left endpoint and extend until a repeat.",
      "Keep a left boundary that never moves backward."
    ],
    "brute": "Start a fresh set at each position, extending right until a character repeats. A set stores unique values.",
    "bruteCode": "def longest_unique(s):\n    best = 0\n    for left in range(len(s)):\n        seen = set()\n        for right in range(left, len(s)):\n            if s[right] in seen:\n                break\n            seen.add(s[right])\n            best = max(best, right - left + 1)\n    return best",
    "bruteCost": "O(n²) expected time and O(min(n, A)) auxiliary space for A distinct possible characters, with expected O(1) set actions. The returned length is scalar.",
    "optimal": "Use a sliding window: a contiguous interval whose boundaries move forward. Track each character’s latest index; move left beyond its old occurrence, but never backward.",
    "optimalCode": "def longest_unique(s):\n    last = {}\n    left = best = 0\n    for right, char in enumerate(s):\n        if char in last:\n            left = max(left, last[char] + 1)  # Never move left backward.\n        last[char] = right\n        best = max(best, right - left + 1)\n    return best",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions; O(min(n, A)) auxiliary space and scalar output. Without hashing assumptions, worst-case time can degrade.",
    "trace": [
      [
        "abba: a then b",
        "window ab",
        "best 2"
      ],
      [
        "second b at index 2",
        "left jumps to 2",
        "window b"
      ],
      [
        "a at index 3",
        "old a was before left; do not move left backward",
        "window ba, answer 2"
      ]
    ],
    "edges": "Empty returns 0; repeated identical characters return 1. Python iterates Unicode code points, which need not be complete visible grapheme clusters.",
    "follow": "Return the actual substring while tracking its best boundaries, and count the O(k) returned-string copy for length k.",
    "fn": "longest_unique"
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
    "fn": "merge_k_lists",
    "title": "Merge k Sorted Lists",
    "difficulty": "Hard",
    "slug": "merge-k-sorted-lists",
    "problem": "Merge k sorted, finite, pairwise disjoint, acyclic linked lists. Return a sorted head; the baseline allocates new nodes while the improved version reuses input nodes.",
    "brute": "Collect every value, sort them all, then allocate a new linked list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_k_lists(lists):\n    # Full sorting ignores the sorted-stream structure of each list.\n    values = []\n    for head in lists:\n        while head:\n            values.append(head.val)\n            head = head.next\n    dummy = tail = ListNode()\n    for value in sorted(values):\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(k + N log(N+1)) time for k input lists and N nodes, including inspection of empty heads. O(N) auxiliary values/sorting plus O(N) new output nodes.",
    "optimal": "Keep one frontier node per nonempty list in a min heap. A serial tie-breaker avoids comparing node objects; after extracting a node, offer its successor and append the extracted node to the output.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\nimport heapq\nfrom itertools import count\n\ndef merge_k_lists(lists):\n    # Heap entries remain comparable even when many node values are equal.\n    serial = count()\n    heap = [(head.val, next(serial), head) for head in lists if head]\n    heapq.heapify(heap)\n    dummy = tail = ListNode()\n    while heap:\n        value, tie, node = heapq.heappop(heap)\n        following = node.next\n        tail.next = node\n        tail = node\n        if following:\n            heapq.heappush(heap, (following.val, next(serial), following))\n    tail.next = None\n    return dummy.next",
    "optimalCost": "O(k + N log(k+1)) time including inspecting k input heads; O(k) auxiliary heap, output reuses N original nodes. No global stability promise across lists is needed.",
    "hints": [
      "Each current head is the smallest unseen node from its own list.",
      "Equal values must not force Python to compare ListNode objects."
    ],
    "trace": [
      [
        "1→4→5, 1→3→4, 2→6",
        "Heap frontier starts with 1,1,2",
        "Always extract the smallest head"
      ],
      [
        "Push only its successor",
        "At most k frontier nodes stay live",
        "1→1→2→3→4→4→5→6"
      ]
    ],
    "edges": "k=0, empty member lists, all equal, unequal lengths; reject conceptual shared-node inputs rather than creating cycles.",
    "follow": "Divide-and-conquer pairwise merging offers the same O(N log(k+1)) leading time without a heap."
  }
];
  const practice=[
  [
    "Two Sum",
    "Easy",
    "two-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Reverse Linked List",
    "Easy",
    "reverse-linked-list",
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
    "Longest Substring Without Repeating Characters",
    "Medium",
    "longest-substring-without-repeating-characters",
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
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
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
      "hours": "16",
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
      "hours": "16",
      "completed": "75"
    }
  },
  {
    "label": "All topics learned",
    "mode": "trace",
    "values": {
      "hours": "16",
      "completed": "99"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('hours',t=>K.integer(t,1,20)),read('completed',t=>K.integer(t,0,99))];}
  window.StudyPlan8Lesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"build_study_plan"};
  function boot(){K.mount({id:"study-plan-8",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('hours',t=>K.integer(t,1,20)),read('completed',t=>K.integer(t,0,99)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
