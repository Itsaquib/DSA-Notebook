/* K-way merge: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "from heapq import heappush, heappop",
    "",
    "def merge_runs(runs):",
    "    # Each source sorted ascending, including empty sources; source ID breaks ties.",
    "    heap, values, sources = [], [], []",
    "    for source, run in enumerate(runs):",
    "        if run:",
    "            heappush(heap, (run[0], source, 0))",
    "    while heap:",
    "        value, source, index = heappop(heap)",
    "        values.append(value)",
    "        sources.append(source)",
    "        if index + 1 < len(runs[source]):",
    "            heappush(heap, (runs[source][index + 1], source, index + 1))",
    "    return {\"values\": values, \"sources\": sources}"
  ]
};
  function validate(a){if(!Array.isArray(a)||a.length>6)throw new Error("Use up to 6 sorted arrays.");for(const row of a)F.sorted(row);if(a.reduce((s,row)=>s+row.length,0)>24)throw new Error("Use up to 24 total source values.");}

function record(mode,runs){validate(runs);const heap=new F.Heap(),values=[],sources=[],r=P.recorder(codes,mode);const state=()=>({lanes:[P.lane('Heap frontier · value,source,index',heap.data),P.lane('Merged values',values),P.lane('Source IDs',sources)]});r.emit('heap, values, sources = [], [], []','Each nonempty source contributes one live head.',state());runs.forEach((run,source)=>{if(run.length){heap.push([run[0],source,0]);r.emit('heappush(heap, (run[0], source, 0))','Seed the head of a sorted source.',state());}});while(heap.size){const[value,source,index]=heap.pop();values.push(value);sources.push(source);r.emit('values.append(value)','The least frontier value is globally next.',state());if(index+1<runs[source].length){heap.push([runs[source][index+1],source,index+1]);r.emit('heappush(heap, (runs[source][index + 1], source, index + 1))','Advance only the source just consumed.',state());}}r.emit('return {"values": values, "sources": sources}','All source elements appear in sorted deterministic order.',{...state(),finished:true,result:{values,sources}});return r.steps;
}
  const solutions=[
  {
    "fn": "merge_lists",
    "title": "Merge Two Sorted Lists",
    "difficulty": "Easy",
    "slug": "merge-two-sorted-lists",
    "problem": "Merge two sorted, finite, disjoint, acyclic singly linked lists. Return the merged head. Baseline copies values/nodes; improved code relinks existing nodes and takes left input first on equal keys.",
    "brute": "Collect both value sequences, sort them, and allocate a new linked list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Correct baseline discards the already-sorted structural advantage.\n    values = []\n    for head in (left, right):\n        while head:\n            values.append(head.val)\n            head = head.next\n    dummy = tail = ListNode()\n    for value in sorted(values):\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(N log N) time for N=m+n, O(N) auxiliary values/sorting plus O(N) returned nodes.",
    "optimal": "Append the smaller current head, then advance just that input. Once one input ends, attach the other remainder without copying.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Dummy avoids a special case for the first selected node.\n    dummy = tail = ListNode()\n    while left and right:\n        if left.val <= right.val:\n            tail.next, left = left, left.next\n        else:\n            tail.next, right = right, right.next\n        tail = tail.next\n    tail.next = left if left else right\n    return dummy.next",
    "optimalCost": "O(m+n) worst-case time, O(1) auxiliary pointer/node state, output reuses the m+n original nodes.",
    "hints": [
      "Each head is the smallest value remaining in its own run.",
      "After one run ends, its rival is already sorted."
    ],
    "trace": [
      [
        "1→2→4 and 1→3→4",
        "Take left 1 before right 1",
        "1→1"
      ],
      [
        "Compare the two current heads repeatedly",
        "Attach the final remainder",
        "1→1→2→3→4→4"
      ]
    ],
    "edges": "Either/both empty, duplicates, unequal lengths; shared tails would violate the disjoint-input precondition.",
    "follow": "Stability across two lists needs a defined original order, here all left-run items precede right-run items on ties."
  },
  {
    "fn": "relative_sort",
    "title": "Relative Sort Array",
    "difficulty": "Easy",
    "slug": "relative-sort-array",
    "problem": "arr2 contains distinct values that occur in arr1. Return arr1 values ordered by arr2 priority, with remaining values in ascending order. Values are in 0..1000; preserve inputs.",
    "brute": "Repeatedly scan arr1 to emit each arr2 key, then sort values not listed in arr2.",
    "bruteCode": "def relative_sort(arr1, arr2):\n    # Repeated membership/priority scans are a simple baseline.\n    answer = []\n    for key in arr2:\n        answer.extend(value for value in arr1 if value == key)\n    answer.extend(sorted(value for value in arr1 if value not in arr2))\n    return answer",
    "bruteCost": "O(nm + n log n) worst-case time for lengths n,m; O(n) auxiliary sorting workspace and O(n) output.",
    "optimal": "Count the bounded key domain, consume counts in arr2 priority order, then emit leftover counts in numeric order. Priority order is an output contract, separate from key magnitude.",
    "optimalCode": "def relative_sort(arr1, arr2):\n    # Range slots trade memory for avoiding repeated scans and comparison sorting.\n    counts = [0] * 1001\n    for value in arr1:\n        counts[value] += 1\n    answer = []\n    for value in arr2:\n        answer.extend([value] * counts[value])\n        counts[value] = 0\n    for value, count in enumerate(counts):\n        answer.extend([value] * count)\n    return answer",
    "optimalCost": "O(n+m+R) time and O(R) auxiliary counts plus O(n) output for R=1001; temporary repeated-value lists have at most O(n) peak output-sized storage.",
    "hints": [
      "Count once, then decide which key order to emit.",
      "Consume a priority key so it is not emitted again as a leftover."
    ],
    "trace": [
      [
        "arr1=[2,3,1,3,2,4,6,7,9,2,19], arr2=[2,1,4,3,9,6]",
        "Emit priority groups",
        "[2,2,2,1,4,3,3,9,6]"
      ],
      [
        "Remaining frequencies",
        "Emit unused keys ascending",
        "Append [7,19]"
      ]
    ],
    "edges": "Empty helper inputs, repeated arr1 keys, no priority keys, all keys prioritized; arr2 is distinct and the numeric domain is a precondition.",
    "follow": "For arbitrary large keys use a frequency dictionary, but sorting leftover keys still costs comparison work."
  },
  {
    "fn": "matrix_kth",
    "title": "Kth Smallest Element in a Sorted Matrix",
    "difficulty": "Medium",
    "slug": "kth-smallest-element-in-a-sorted-matrix",
    "problem": "Rows and columns of a nonempty rectangular matrix are nondecreasing. Return the kth smallest occurrence, counting duplicates; require 1<=k<=number of cells. Preserve input.",
    "brute": "Flatten every cell, sort all values, and return rank k-1.",
    "bruteCode": "def matrix_kth(matrix, k):\n    # A rectangular input with valid rank is the problem precondition.\n    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):\n        raise ValueError(\"nonempty rectangular matrix required\")\n    values = [value for row in matrix for value in row]\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    return sorted(values)[k - 1]",
    "bruteCost": "O(N log N) time for N cells, O(N) auxiliary flattening/sorting; scalar output.",
    "optimal": "Treat each row as a sorted stream. Heapify the first cell of every row, remove the smallest frontier, and replace it with the next cell from that row.",
    "optimalCode": "import heapq\n\ndef matrix_kth(matrix, k):\n    # This row-frontier algorithm needs sorted rows; sorted columns are extra information.\n    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):\n        raise ValueError(\"nonempty rectangular matrix required\")\n    if not 1 <= k <= len(matrix) * len(matrix[0]):\n        raise ValueError(\"k out of range\")\n    heap = [(row[0], r, 0) for r, row in enumerate(matrix)]\n    heapq.heapify(heap)\n    for rank in range(k):\n        value, r, c = heapq.heappop(heap)\n        if c + 1 < len(matrix[r]):\n            heapq.heappush(heap, (matrix[r][c + 1], r, c + 1))\n    return value",
    "optimalCost": "O(r + k log(r+1)) time for r rows, O(r) auxiliary frontier heap, scalar output.",
    "hints": [
      "Each row head is its smallest unseen value.",
      "Count occurrences, not distinct values."
    ],
    "trace": [
      [
        "[[1,5,9],[10,11,13],[12,13,15]], k=8",
        "Extract sorted occurrences",
        "1,5,9,10,11,12,13,13"
      ],
      [
        "Read the eighth extraction",
        "Duplicate 13 occupies two ranks",
        "13"
      ]
    ],
    "edges": "One row/column, repeated values, k=1/N, invalid k or ragged/empty matrix.",
    "follow": "Binary search on the answer can use sorted columns to count <=mid in O(r+c) per predicate."
  },
  {
    "fn": "smallest_pairs",
    "title": "Find K Pairs with Smallest Sums",
    "difficulty": "Medium",
    "slug": "find-k-pairs-with-smallest-sums",
    "problem": "Given two nondecreasing arrays, return up to k value pairs with smallest sums. This helper orders ties by original row index then column index; preserve inputs and require k>=0.",
    "brute": "Enumerate every index pair, sort by (sum,row,column), then return the first k.",
    "bruteCode": "def smallest_pairs(first, second, k):\n    # Full Cartesian-product ordering is a correct but potentially huge baseline.\n    order = sorted((a + b, i, j) for i, a in enumerate(first)\n                   for j, b in enumerate(second))\n    return [[first[i], second[j]] for total, i, j in order[:k]]",
    "bruteCost": "O(mn log(mn+1)) time and O(mn) auxiliary pair tuples plus O(min(k,mn)) output.",
    "optimal": "Each fixed first-array index defines a sorted row of pair sums. Heapify the first candidate from at most k rows, extract one smallest frontier, and advance only its column.",
    "optimalCode": "import heapq\n\ndef smallest_pairs(first, second, k):\n    # Later rows cannot enter the first k pairs before k earlier row-front candidates.\n    if not first or not second or k == 0:\n        return []\n    heap = [(first[i] + second[0], i, 0) for i in range(min(k, len(first)))]\n    heapq.heapify(heap)\n    answer = []\n    while heap and len(answer) < k:\n        total, i, j = heapq.heappop(heap)\n        answer.append([first[i], second[j]])\n        if j + 1 < len(second):\n            heapq.heappush(heap, (first[i] + second[j + 1], i, j + 1))\n    return answer",
    "optimalCost": "O(r + q log(r+1)) time for r=min(k,m) and q=min(k,mn), O(r) auxiliary heap plus O(q) output.",
    "hints": [
      "One row is already sorted by the second array’s index.",
      "Only the extracted row needs a replacement frontier."
    ],
    "trace": [
      [
        "[1,7,11], [2,4,6], k=3",
        "Initial sums 3,9,13; advance first row after sum 3",
        "Next sums 5 then 7"
      ],
      [
        "Return the three extracted pairs",
        "Original arrays remain sorted and untouched",
        "[[1,2],[1,4],[1,6]]"
      ]
    ],
    "edges": "Empty arrays, k=0, k larger than product size, repeated values and equal sums, negative keys.",
    "follow": "Heap entries carry indices both to advance a stream and to specify deterministic tie behavior."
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
    "Merge Two Sorted Lists",
    "Easy",
    "merge-two-sorted-lists",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Relative Sort Array",
    "Easy",
    "relative-sort-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Kth Largest Element in a Stream",
    "Easy",
    "kth-largest-element-in-a-stream",
    "Compare a bounded threshold heap with a source frontier"
  ],
  [
    "Kth Smallest Element in a Sorted Matrix",
    "Medium",
    "kth-smallest-element-in-a-sorted-matrix",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find K Pairs with Smallest Sums",
    "Medium",
    "find-k-pairs-with-smallest-sums",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Selection does not require complete merged output"
  ],
  [
    "Find K Closest Elements",
    "Medium",
    "find-k-closest-elements",
    "Sorted order can permit a binary-search window"
  ],
  [
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Smallest Range Covering Elements from K Lists",
    "Hard",
    "smallest-range-covering-elements-from-k-lists",
    "Track the current maximum while advancing the minimum source"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Two halves maintain a different stream invariant"
  ]
];
  const quiz=[
  {
    "question": "Why is the least head globally next?",
    "options": [
      "Hidden values cannot beat their own heads",
      "All sources have equal length",
      "Every input is unique"
    ],
    "correct": 0,
    "why": "Each source is already sorted."
  },
  {
    "question": "Which source advances after a pop?",
    "options": [
      "All sources",
      "Only the popped source",
      "The longest source"
    ],
    "correct": 1,
    "why": "Only that source consumed an element."
  },
  {
    "question": "How handle an empty source?",
    "options": [
      "Push None",
      "Reject the input",
      "Do not seed a head"
    ],
    "correct": 2,
    "why": "An empty source has no candidate."
  },
  {
    "question": "What breaks equal-priority object comparisons?",
    "options": [
      "Use source IDs in heap tuples",
      "Remove all duplicates",
      "Sort node addresses"
    ],
    "correct": 0,
    "why": "A deterministic primitive tie key avoids comparing nodes."
  },
  {
    "question": "What is frontier memory?",
    "options": [
      "O(M²)",
      "O(K)",
      "Always O(1)"
    ],
    "correct": 1,
    "why": "There is at most one live head per unfinished source."
  }
];
  const modes={
  "trace": {
    "label": "Merge sorted array sources",
    "fields": [
      "runs"
    ]
  }
};
  const samples=[
  {
    "label": "Empty source among live heads",
    "mode": "trace",
    "values": {
      "runs": "[[1, 4, 7], [], [1, 3, 8], [2, 6]]"
    }
  },
  {
    "label": "Repeated equal heads",
    "mode": "trace",
    "values": {
      "runs": "[[1, 1], [1, 1], []]"
    }
  },
  {
    "label": "No sources",
    "mode": "trace",
    "values": {
      "runs": "[]"
    }
  },
  {
    "label": "All sources empty",
    "mode": "trace",
    "values": {
      "runs": "[[], []]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('runs',P.json)];}
  window.KWayMergeLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"merge_runs"};
  function boot(){K.mount({id:"k-way-merge",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('runs',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
