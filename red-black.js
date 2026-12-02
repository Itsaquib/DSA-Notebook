(() => {
  'use strict';const K=window.DSALesson,O=window.OrderedKit;
  const codes={
  "ops": [
    "class Node:",
    "    def __init__(self, key):",
    "        self.key, self.left, self.right = key, None, None",
    "        self.red = True",
    "",
    "class Tree:",
    "    def __init__(self):",
    "        self.root = None",
    "        self.probes = self.rotations = self.flips = 0",
    "",
    "    def contains(self, key):",
    "        node = self.root",
    "        while node is not None:",
    "            self.probes += 1",
    "            if key == node.key:",
    "                return True",
    "            node = node.left if key < node.key else node.right",
    "        return False",
    "",
    "    def values(self):",
    "        answer = []",
    "        def visit(node):",
    "            if node is not None:",
    "                visit(node.left)",
    "                answer.append(node.key)",
    "                visit(node.right)",
    "        visit(self.root)",
    "        return answer",
    "",
    "    def range(self, low, high):",
    "        answer = []",
    "        def visit(node):",
    "            if node is None:",
    "                return",
    "            if low < node.key:",
    "                visit(node.left)",
    "            if low <= node.key <= high:",
    "                answer.append(node.key)",
    "            if node.key < high:",
    "                visit(node.right)",
    "        visit(self.root)",
    "        return answer",
    "",
    "    def add(self, key):",
    "        if self.contains(key):",
    "            return False",
    "        self.root = self._insert(self.root, key)",
    "        self._black_root()",
    "        return True",
    "",
    "    def remove(self, key):",
    "        if not self.contains(key):",
    "            return False",
    "        self._prepare_delete()",
    "        self.root = self._erase(self.root, key)",
    "        self._black_root()",
    "        return True",
    "",
    "    def red(self, node):",
    "        return node is not None and node.red",
    "",
    "    def _black_root(self):",
    "        if self.root is not None:",
    "            self.root.red = False  # Stable roots are black.",
    "",
    "    def _prepare_delete(self):",
    "        if not self.red(self.root.left) and not self.red(self.root.right):",
    "            self.root.red = True  # Temporarily lend a red link before descent.",
    "",
    "    def rotate_left(self, node):",
    "        top = node.right",
    "        node.right, top.left = top.left, node",
    "        top.red, node.red = node.red, True",
    "        self.rotations += 1",
    "        return top  # Completed left rotation.",
    "",
    "    def rotate_right(self, node):",
    "        top = node.left",
    "        node.left, top.right = top.right, node",
    "        top.red, node.red = node.red, True",
    "        self.rotations += 1",
    "        return top  # Completed right rotation.",
    "",
    "    def flip(self, node):",
    "        node.red = not node.red",
    "        node.left.red = not node.left.red",
    "        node.right.red = not node.right.red",
    "        self.flips += 1  # Toggle a parent and both real children.",
    "",
    "    def fix(self, node):",
    "        if self.red(node.right):",
    "            node = self.rotate_left(node)",
    "        if self.red(node.left) and self.red(node.left.left):",
    "            node = self.rotate_right(node)",
    "        if self.red(node.left) and self.red(node.right):",
    "            self.flip(node)",
    "        return node  # Restore left-leaning red-black shape.",
    "",
    "    def _insert(self, node, key):",
    "        if node is None:",
    "            return Node(key)  # New incoming links are red.",
    "        if key < node.key:",
    "            node.left = self._insert(node.left, key)",
    "        else:",
    "            node.right = self._insert(node.right, key)",
    "        return self.fix(node)",
    "",
    "    def move_left(self, node):",
    "        self.flip(node)",
    "        if self.red(node.right.left):",
    "            node.right = self.rotate_right(node.right)",
    "            node = self.rotate_left(node)",
    "            self.flip(node)",
    "        return node  # Left descent now has a red resource.",
    "",
    "    def move_right(self, node):",
    "        self.flip(node)",
    "        if self.red(node.left.left):",
    "            node = self.rotate_right(node)",
    "            self.flip(node)",
    "        return node  # Right descent now has a red resource.",
    "",
    "    def erase_min(self, node):",
    "        if node.left is None:",
    "            return None  # Remove the successor leaf.",
    "        if not self.red(node.left) and not self.red(node.left.left):",
    "            node = self.move_left(node)",
    "        node.left = self.erase_min(node.left)",
    "        return self.fix(node)",
    "",
    "    def _erase(self, node, key):",
    "        if key < node.key:",
    "            if not self.red(node.left) and not self.red(node.left.left):",
    "                node = self.move_left(node)",
    "            node.left = self._erase(node.left, key)",
    "        else:",
    "            if self.red(node.left):",
    "                node = self.rotate_right(node)",
    "            if key == node.key and node.right is None:",
    "                return None  # Delete the terminal matching key.",
    "            if not self.red(node.right) and not self.red(node.right.left):",
    "                node = self.move_right(node)",
    "            if key == node.key:",
    "                successor = node.right",
    "                while successor.left is not None:",
    "                    successor = successor.left",
    "                node.key = successor.key  # Copy the successor key, not its node identity.",
    "                node.right = self.erase_min(node.right)",
    "            else:",
    "                node.right = self._erase(node.right, key)",
    "        return self.fix(node)  # Repair after red-black deletion.",
    "",
    "",
    "def run_tree(initial, commands):",
    "    # Set semantics: duplicate insert/missing delete return False, never a key sentinel.",
    "    tree, results = Tree(), []",
    "    for key in initial:",
    "        tree.add(key)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"insert\":",
    "            result = tree.add(args[0])",
    "        elif op == \"delete\":",
    "            result = tree.remove(args[0])",
    "        elif op == \"contains\":",
    "            result = tree.contains(args[0])",
    "        elif op == \"range\":",
    "            result = tree.range(*args)",
    "        elif op == \"inorder\":",
    "            result = tree.values()",
    "        elif op == \"size\":",
    "            result = len(tree.values())",
    "        elif op == \"clear\":",
    "            tree.root, result = None, None",
    "        else:",
    "            raise ValueError(\"unknown command\")",
    "        results.append(result)",
    "    return tree, results  # Inspect the actual tree plus independent query results."
  ]
};
  function record(mode,values,commands,degree=2){if(!Object.hasOwn(codes,mode))throw new Error("Choose a valid mode.");return O.record(mode==="ops"?"red-black":mode,codes[mode],values,commands,degree);}
  // LESSON_DATA
  const solutions=[
  {
    "fn": "contains_duplicate",
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return whether an integer array contains any repeated value. Preserve input.",
    "brute": "Compare each value with every later value, stopping on the first equal pair.",
    "bruteCode": "def contains_duplicate(values):\n    # Direct equality pairs require no auxiliary collection.\n    return any(values[i] == values[j]\n               for i in range(len(values)) for j in range(i + 1, len(values)))",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary generator state and Boolean output.",
    "optimal": "Track seen values in a hash set; a repeated membership hit proves a duplicate. Hash buckets organize lookup and are different from this lesson’s ordered range buckets.",
    "optimalCode": "def contains_duplicate(values):\n    # A hash membership structure solves existence without numeric sorting.\n    seen = set()\n    for value in values:\n        if value in seen:\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(u) auxiliary set for u distinct keys under suitable hashing; O(n²) worst-case total lookup work is possible.",
    "hints": [
      "Does the output require sorted order, or only an existence answer?",
      "Do not confuse hash collision buckets with ordered numeric range buckets."
    ],
    "trace": [
      [
        "[1,2,3,1]",
        "Insert 1,2,3 into seen",
        "Next 1 already exists"
      ],
      [
        "Return immediately",
        "An equal pair is established",
        "True"
      ]
    ],
    "edges": "Empty, singleton, negatives, all distinct, first/last duplicates.",
    "follow": "Sorting a copy then scanning neighbors trades expected hashing bounds for O(n log n) worst-case comparisons."
  },
  {
    "fn": "nearby_duplicate",
    "title": "Contains Duplicate II",
    "difficulty": "Easy",
    "slug": "contains-duplicate-ii",
    "problem": "Return whether equal values occur at distinct indices within distance k. Preserve input; k<=0 gives False.",
    "brute": "Compare each value with the preceding k positions.",
    "bruteCode": "def nearby_duplicate(values, k):\n    # Equality plus an index window needs no full numerical sorting.\n    return any(values[i] == values[j]\n               for i in range(len(values)) for j in range(max(0, i - k), i))",
    "bruteCost": "O(n min(n,k)) time for k>=0, O(1) auxiliary generator state and Boolean output.",
    "optimal": "Remember the most recent index of each value. The most recent occurrence is the closest earlier candidate, so a single distance test per arrival suffices.",
    "optimalCode": "def nearby_duplicate(values, k):\n    # A dictionary gives expected lookup time; an ordered map is a deterministic-height alternative.\n    latest = {}\n    for index, value in enumerate(values):\n        if value in latest and index - latest[value] <= k:\n            return True\n        latest[value] = index\n    return False",
    "optimalCost": "Expected O(n) time, O(u) auxiliary dictionary for u distinct keys. Adversarial hash work can be quadratic; a balanced ordered map supplies O(n log(u+1)) worst-case tree work.",
    "hints": [
      "Which previous equal occurrence minimizes the index distance?",
      "A hash-map bound differs from a Red-Black height guarantee."
    ],
    "trace": [
      [
        "[1,2,3,1], k=3",
        "Latest 1 was at index 0 when index 3 arrives",
        "Distance 3 qualifies"
      ],
      [
        "If k=2 instead",
        "The same equal pair is outside the window",
        "False"
      ]
    ],
    "edges": "Empty, k=0, negative k, repeated adjacent values, a pair exactly at the boundary.",
    "follow": "A size-k recent-value set can bound memory by the window size; remove only values whose occurrences actually expire."
  },
  {
    "fn": "pattern_132",
    "title": "132 Pattern",
    "difficulty": "Medium",
    "slug": "132-pattern",
    "problem": "Return whether there exist i<j<k with values[i]<values[k]<values[j]. Preserve input; all inequalities are strict.",
    "brute": "Enumerate every ordered index triple and test the three inequalities.",
    "bruteCode": "def pattern_132(values):\n    # The pattern name describes relative magnitudes, not the literal numbers 1,3,2.\n    return any(values[i] < values[k] < values[j]\n               for i in range(len(values)) for j in range(i + 1, len(values))\n               for k in range(j + 1, len(values)))",
    "bruteCost": "O(n³) time, O(1) auxiliary generator state and Boolean output.",
    "optimal": "Scan right to left with a decreasing candidate stack. Popping a smaller stack value when a larger value arrives establishes a valid 3-before-2 pair; retain the strongest such middle value and look for a still earlier smaller 1.",
    "optimalCode": "def pattern_132(values):\n    # Each item is pushed/popped once; the saved middle already has a later-index witness.\n    stack, middle = [], float('-inf')\n    for value in reversed(values):\n        if value < middle:\n            return True\n        while stack and stack[-1] < value:\n            middle = stack.pop()\n        stack.append(value)\n    return False",
    "optimalCost": "O(n) time, O(n) auxiliary stack, Boolean output. An ordered-multiset range-query solution is another option but requires more machinery.",
    "hints": [
      "The candidate 2 must already have a later index than its candidate 3.",
      "An ordered-set question can sometimes collapse into a monotone-stack invariant."
    ],
    "trace": [
      [
        "[3,1,4,2]",
        "From right, 4 pops 2 and establishes middle=2",
        "Pair 4 then 2 is valid"
      ],
      [
        "Earlier 1 < saved middle 2",
        "Indices remain 1<2<3",
        "True"
      ]
    ],
    "edges": "Fewer than three, all equal, duplicates that fail strictness, negatives, monotone arrays.",
    "follow": "Explain why merely finding three values with the right magnitudes is insufficient without their index ordering."
  },
  {
    "fn": "calendar_bookings",
    "title": "My Calendar I",
    "difficulty": "Medium",
    "slug": "my-calendar-i",
    "problem": "Process half-open bookings [start,end) with start<end. Accept only if no accepted interval overlaps; return one Boolean per request. Touching endpoints are allowed; preserve requests.",
    "brute": "Scan every accepted interval to check overlap for each new request.",
    "bruteCode": "def calendar_bookings(requests):\n    # Half-open intervals overlap exactly when both strict inequalities hold.\n    booked, answer = [], []\n    for start, end in requests:\n        okay = all(end <= left or right <= start for left, right in booked)\n        answer.append(okay)\n        if okay:\n            booked.append((start, end))\n    return answer",
    "bruteCost": "O(q²) worst-case time for q requests, O(q) accepted intervals plus O(q) output.",
    "optimal": "Keep accepted starts in sorted order. Only the immediate predecessor and successor can overlap a proposed interval; bisect reduces decision comparisons, while Python list insertion still shifts references.",
    "optimalCode": "from bisect import bisect_left\n\ndef calendar_bookings(requests):\n    # This standard-library list is not a Red-Black tree: movement remains linear per insertion.\n    booked, starts, answer = [], [], []\n    for start, end in requests:\n        index = bisect_left(starts, start)\n        okay = ((index == 0 or booked[index - 1][1] <= start)\n                and (index == len(booked) or end <= booked[index][0]))\n        answer.append(okay)\n        if okay:\n            starts.insert(index, start)\n            booked.insert(index, (start, end))\n    return answer",
    "optimalCost": "O(q log(q+1)) overlap-decision comparisons but O(q²) worst-case total movement, O(q) auxiliary accepted intervals plus O(q) output. A balanced ordered-map implementation can make each predecessor/successor update O(log q).",
    "hints": [
      "Sorted, nonoverlapping intervals leave only two possible conflicts.",
      "Binary search does not turn a Python list into a logarithmic-update tree."
    ],
    "trace": [
      [
        "[10,20), [15,25), [20,30)",
        "First accepted; second conflicts with predecessor",
        "[True,False]"
      ],
      [
        "Third starts at the previous end",
        "Half-open touching is allowed",
        "[True,False,True]"
      ]
    ],
    "edges": "Empty requests, same start, containment, disjoint inserts at either end, touching endpoints. Every request must have start<end.",
    "follow": "To implement the stronger tree bound, store intervals by start and query actual predecessor/successor nodes."
  },
  {
    "fn": "range_sum_count",
    "title": "Count of Range Sum",
    "difficulty": "Hard",
    "slug": "count-of-range-sum",
    "problem": "Count contiguous nonempty subarrays whose sum lies in inclusive [lower,upper], with lower<=upper. Preserve input; negatives are allowed.",
    "brute": "Start at every index and extend a running sum to every possible end.",
    "bruteCode": "def range_sum_count(values, lower, upper):\n    # Enumerate every nonempty interval with an incremental sum.\n    count = 0\n    for start in range(len(values)):\n        total = 0\n        for end in range(start, len(values)):\n            total += values[end]\n            count += lower <= total <= upper\n    return count",
    "bruteCost": "O(n²) time, O(1) auxiliary state and scalar output.",
    "optimal": "A subarray sum is prefix[j]-prefix[i] for i<j. Divide prefix indices, recursively sort each half, then use two monotone right pointers to count each left prefix whose cross-half difference is in range before merging.",
    "optimalCode": "def range_sum_count(values, lower, upper):\n    # Original prefix-index halves preserve i<j for every counted cross pair.\n    prefix = [0]\n    for value in values:\n        prefix.append(prefix[-1] + value)\n    def count_sort(lo, hi):\n        if hi - lo <= 1:\n            return 0\n        mid = (lo + hi) // 2\n        count = count_sort(lo, mid) + count_sort(mid, hi)\n        first = past = mid\n        for i in range(lo, mid):\n            while first < hi and prefix[first] - prefix[i] < lower:\n                first += 1\n            while past < hi and prefix[past] - prefix[i] <= upper:\n                past += 1\n            count += past - first\n        merged, i, j = [], lo, mid\n        while i < mid and j < hi:\n            if prefix[i] <= prefix[j]:\n                merged.append(prefix[i])\n                i += 1\n            else:\n                merged.append(prefix[j])\n                j += 1\n        merged.extend(prefix[i:mid])\n        merged.extend(prefix[j:hi])\n        prefix[lo:hi] = merged\n        return count\n    return count_sort(0, len(prefix))",
    "optimalCost": "O(n log n) time, O(n) peak prefix/merge storage plus O(log n) recursion. Integer arithmetic is treated as fixed-size; Python integers avoid overflow.",
    "hints": [
      "Subtract two prefixes, but retain the original earlier/later index relationship.",
      "Two bounds need < lower and <= upper, respectively."
    ],
    "trace": [
      [
        "[-2,5,-1], bounds [-2,2]",
        "Prefixes [0,-2,3,2]",
        "Count valid prefix differences"
      ],
      [
        "Valid subarrays",
        "[-2], [-1], and [-2,5,-1]",
        "3"
      ]
    ],
    "edges": "Empty gives zero; all zeros can produce n(n+1)/2 answers. Equal bounds, negatives, repeated prefixes, large sums.",
    "follow": "A Red-Black tree needs maintained subtree population counts to support prefix-rank range counting; color/height balance alone does not provide those summaries."
  }
];
  const practice=[
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Expected hashing versus ordered-tree guarantees"
  ],
  [
    "Contains Duplicate II",
    "Easy",
    "contains-duplicate-ii",
    "Latest occurrence minimizes index distance"
  ],
  [
    "Search in a Binary Search Tree",
    "Easy",
    "search-in-a-binary-search-tree",
    "Height bounds the lookup route"
  ],
  [
    "132 Pattern",
    "Medium",
    "132-pattern",
    "An ordered range relation can collapse to a stack"
  ],
  [
    "My Calendar I",
    "Medium",
    "my-calendar-i",
    "Only predecessor and successor can conflict"
  ],
  [
    "Validate Binary Search Tree",
    "Medium",
    "validate-binary-search-tree",
    "Color balance is separate from ancestor ordering"
  ],
  [
    "Kth Smallest Element in a BST",
    "Medium",
    "kth-smallest-element-in-a-bst",
    "Rank needs subtree counts"
  ],
  [
    "Delete Node in a BST",
    "Medium",
    "delete-node-in-a-bst",
    "Return updated roots before balance repairs"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Prefix-rank intervals across earlier keys"
  ],
  [
    "Contains Duplicate III",
    "Hard",
    "contains-duplicate-iii",
    "Ordered value window versus integer buckets"
  ]
];
  const quiz=[
  {
    "question": "Which invariant bounds paths beyond ordinary BST ordering?",
    "options": [
      "Allocation order",
      "Equal black height and no consecutive reds",
      "Always two children per node"
    ],
    "correct": 1,
    "why": "Black-height equality plus restricted red links bounds total height."
  },
  {
    "question": "What color is a missing child conceptually?",
    "options": [
      "BLACK",
      "RED",
      "Undefined and ignored by the proof"
    ],
    "correct": 0,
    "why": "Null leaves count consistently even though no NIL object is allocated here."
  },
  {
    "question": "What additional property does this LLRB variant enforce?",
    "options": [
      "All nodes black",
      "All red links lean right",
      "Red incoming links lean left"
    ],
    "correct": 2,
    "why": "That stronger representation restriction chooses a particular repair algorithm."
  },
  {
    "question": "Why can deletion prepare a descent with color moves?",
    "options": [
      "To replace all comparisons",
      "To avoid losing a black level without repair",
      "To make allocation IDs sorted"
    ],
    "correct": 1,
    "why": "A key removal must preserve black-height accounting after the operation finishes."
  },
  {
    "question": "Do RED badges have the same meaning as changing highlights?",
    "options": [
      "Yes",
      "Only on a root",
      "No"
    ],
    "correct": 2,
    "why": "Badges are persistent color metadata; highlights describe the current animation action."
  }
];
  const modes={
  "ops": {
    "label": "Left-leaning Red-Black ordered-set operations",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Ascending insertions",
    "mode": "ops",
    "values": {
      "nums": "1,2,3,4,5,6,7,8,9",
      "commands": "inorder; contains 6"
    }
  },
  {
    "label": "Deletion repairs",
    "mode": "ops",
    "values": {
      "nums": "5,3,7,1,4,6,9",
      "commands": "delete 1; delete 3; insert 8; inorder"
    }
  },
  {
    "label": "Empty and duplicates",
    "mode": "ops",
    "values": {
      "nums": "2,1,3",
      "commands": "insert 2; delete 2; delete 1; delete 3; delete 3"
    }
  }
];
  const parseCommands=text=>O.parseCommands(text,false),parseNumbers=text=>K.numbers(text,{limit:12});
  window.RedBlackLesson={codes,record,parseCommands,parseNumbers,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"red-black",codes,modes,samples,solutions,practice,quiz,onRender:O.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
