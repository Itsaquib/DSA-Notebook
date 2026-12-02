(() => {
  'use strict';const K=window.DSALesson,O=window.OrderedKit;
  const codes={
  "min": [
    "class PriorityHeap:",
    "    def __init__(self, values=(), minimum=True):",
    "        self.data, self.minimum = list(values), minimum",
    "        self.comparisons = self.swaps = 0",
    "        for index in range(len(self.data) // 2 - 1, -1, -1):",
    "            self.down(index)",
    "",
    "    def better(self, left, right):",
    "        self.comparisons += 1",
    "        return left < right if self.minimum else left > right",
    "",
    "    def exchange(self, left, right):",
    "        self.data[left], self.data[right] = self.data[right], self.data[left]",
    "        self.swaps += 1",
    "",
    "    def down(self, index):",
    "        while 2 * index + 1 < len(self.data):",
    "            child = 2 * index + 1",
    "            if child + 1 < len(self.data) and self.better(self.data[child + 1], self.data[child]):",
    "                child += 1",
    "            if not self.better(self.data[child], self.data[index]):",
    "                break",
    "            self.exchange(index, child)",
    "            index = child",
    "",
    "    def push(self, value):",
    "        self.data.append(value)",
    "        index = len(self.data) - 1",
    "        while index > 0:",
    "            parent = (index - 1) // 2",
    "            if not self.better(self.data[index], self.data[parent]):",
    "                break",
    "            self.exchange(index, parent)",
    "            index = parent",
    "",
    "    def peek(self):",
    "        if not self.data:",
    "            raise IndexError(\"empty heap\")",
    "        return self.data[0]",
    "",
    "    def pop(self):",
    "        result = self.peek()",
    "        last = self.data.pop()",
    "        if self.data:",
    "            self.data[0] = last",
    "            self.down(0)",
    "        return result",
    "",
    "    def replace(self, value):",
    "        result = self.peek()",
    "        self.data[0] = value",
    "        self.down(0)",
    "        return result",
    "",
    "    def pushpop(self, value):",
    "        if self.data and self.better(self.data[0], value):",
    "            return self.replace(value)",
    "        return value  # Incoming item itself wins priority; existing heap is unchanged.",
    "",
    "def run_heap(initial, commands, minimum=True):",
    "    heap, results = PriorityHeap(initial, minimum), []",
    "    for op, *args in commands:",
    "        try:",
    "            if op == \"push\": result = heap.push(args[0])",
    "            elif op == \"pop\": result = heap.pop()",
    "            elif op == \"peek\": result = heap.peek()",
    "            elif op == \"replace\": result = heap.replace(args[0])",
    "            elif op == \"pushpop\": result = heap.pushpop(args[0])",
    "            elif op == \"size\": result = len(heap.data)",
    "            elif op == \"clear\": heap.data.clear(); result = None",
    "            else: raise ValueError(\"unknown command\")",
    "            results.append(result)",
    "        except IndexError as error:",
    "            results.append({\"error\": str(error)})",
    "    return heap, results  # The backing array is heap-ordered, not fully sorted."
  ],
  "max": [
    "class PriorityHeap:",
    "    def __init__(self, values=(), minimum=True):",
    "        self.data, self.minimum = list(values), minimum",
    "        self.comparisons = self.swaps = 0",
    "        for index in range(len(self.data) // 2 - 1, -1, -1):",
    "            self.down(index)",
    "",
    "    def better(self, left, right):",
    "        self.comparisons += 1",
    "        return left < right if self.minimum else left > right",
    "",
    "    def exchange(self, left, right):",
    "        self.data[left], self.data[right] = self.data[right], self.data[left]",
    "        self.swaps += 1",
    "",
    "    def down(self, index):",
    "        while 2 * index + 1 < len(self.data):",
    "            child = 2 * index + 1",
    "            if child + 1 < len(self.data) and self.better(self.data[child + 1], self.data[child]):",
    "                child += 1",
    "            if not self.better(self.data[child], self.data[index]):",
    "                break",
    "            self.exchange(index, child)",
    "            index = child",
    "",
    "    def push(self, value):",
    "        self.data.append(value)",
    "        index = len(self.data) - 1",
    "        while index > 0:",
    "            parent = (index - 1) // 2",
    "            if not self.better(self.data[index], self.data[parent]):",
    "                break",
    "            self.exchange(index, parent)",
    "            index = parent",
    "",
    "    def peek(self):",
    "        if not self.data:",
    "            raise IndexError(\"empty heap\")",
    "        return self.data[0]",
    "",
    "    def pop(self):",
    "        result = self.peek()",
    "        last = self.data.pop()",
    "        if self.data:",
    "            self.data[0] = last",
    "            self.down(0)",
    "        return result",
    "",
    "    def replace(self, value):",
    "        result = self.peek()",
    "        self.data[0] = value",
    "        self.down(0)",
    "        return result",
    "",
    "    def pushpop(self, value):",
    "        if self.data and self.better(self.data[0], value):",
    "            return self.replace(value)",
    "        return value  # Incoming item itself wins priority; existing heap is unchanged.",
    "",
    "def run_heap(initial, commands, minimum=False):",
    "    heap, results = PriorityHeap(initial, minimum), []",
    "    for op, *args in commands:",
    "        try:",
    "            if op == \"push\": result = heap.push(args[0])",
    "            elif op == \"pop\": result = heap.pop()",
    "            elif op == \"peek\": result = heap.peek()",
    "            elif op == \"replace\": result = heap.replace(args[0])",
    "            elif op == \"pushpop\": result = heap.pushpop(args[0])",
    "            elif op == \"size\": result = len(heap.data)",
    "            elif op == \"clear\": heap.data.clear(); result = None",
    "            else: raise ValueError(\"unknown command\")",
    "            results.append(result)",
    "        except IndexError as error:",
    "            results.append({\"error\": str(error)})",
    "    return heap, results  # The backing array is heap-ordered, not fully sorted."
  ]
};
  function record(mode,values,commands,degree=2){if(!Object.hasOwn(codes,mode))throw new Error("Choose a valid mode.");return O.record(mode==="ops"?"heaps":mode,codes[mode],values,commands,degree);}
  // LESSON_DATA
  const solutions=[
  {
    "fn": "kth_stream",
    "title": "Kth Largest Element in a Stream",
    "difficulty": "Easy",
    "slug": "kth-largest-element-in-a-stream",
    "problem": "For k>=1, initial values and subsequent arrivals, return the kth largest occurrence after each arrival. This helper returns None until k values exist and preserves both input lists.",
    "brute": "Append each arrival to a saved history, sort the entire history, then read its kth largest value.",
    "bruteCode": "def kth_stream(k, initial, arrivals):\n    # Keeping full history repeats complete ordering on every arrival.\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    history, answer = list(initial), []\n    for value in arrivals:\n        history.append(value)\n        answer.append(sorted(history)[-k] if len(history) >= k else None)\n    return answer",
    "bruteCost": "O(q N log(N+1)) upper-bound time for q arrivals and final history size N, O(N) auxiliary history/sorting plus O(q) output.",
    "optimal": "Maintain a min heap of at most k largest occurrences. Its root is the kth largest once the heap has k members; smaller arrivals do not change the retained top k.",
    "optimalCode": "import heapq\n\ndef kth_stream(k, initial, arrivals):\n    # Dynamic ranking needs a maintained structure, unlike one-shot Quickselect.\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    heap, answer = [], []\n    for value in initial:\n        if len(heap) < k:\n            heapq.heappush(heap, value)\n        elif value > heap[0]:\n            heapq.heapreplace(heap, value)\n    for value in arrivals:\n        if len(heap) < k:\n            heapq.heappush(heap, value)\n        elif value > heap[0]:\n            heapq.heapreplace(heap, value)\n        answer.append(heap[0] if len(heap) == k else None)\n    return answer",
    "optimalCost": "O((n+q) log(k+1)) time for n initial values, O(min(k,n+q)) auxiliary heap plus O(q) output.",
    "hints": [
      "A one-shot partition does not maintain ranks after future insertions.",
      "The kth largest is the minimum of the retained top k."
    ],
    "trace": [
      [
        "k=3, initial=[4,5,8,2]",
        "Retain [4,5,8]",
        "Arrival 3 leaves kth=4"
      ],
      [
        "Arrivals [5,10,9,4]",
        "Replace retained minima as needed",
        "Full answer [4,5,5,8,8] including first arrival 3"
      ]
    ],
    "edges": "Duplicates count, negative values, k=1, fewer than k accumulated values, empty arrivals.",
    "follow": "Quickselect can initialize a large static top-k partition, but a heap is useful for ongoing updates."
  },
  {
    "fn": "take_gifts",
    "title": "Take Gifts From the Richest Pile",
    "difficulty": "Easy",
    "slug": "take-gifts-from-the-richest-pile",
    "problem": "For k nonnegative steps, replace the largest nonnegative pile with floor(sqrt(pile)); return the final sum. Preserve input; an empty helper list returns zero.",
    "brute": "Scan all pile positions for a maximum on every step, then replace that pile using exact integer square root.",
    "bruteCode": "from math import isqrt\n\ndef take_gifts(piles, k):\n    # Integer square root avoids rounding errors from floating-point conversion.\n    nums = list(piles)\n    for _ in range(k):\n        if not nums:\n            break\n        index = max(range(len(nums)), key=nums.__getitem__)\n        nums[index] = isqrt(nums[index])\n    return sum(nums)",
    "bruteCost": "O(n+kn) priority-scan work, O(n) auxiliary copy, scalar output, plus integer-square-root arithmetic cost.",
    "optimal": "Heapify negated pile sizes so the richest pile is the minimum stored key, then replace that root after each integer square-root reduction.",
    "optimalCode": "import heapq\nfrom math import isqrt\n\ndef take_gifts(piles, k):\n    # A root replacement keeps heap size constant.\n    heap = [-value for value in piles]\n    heapq.heapify(heap)\n    for _ in range(k):\n        if not heap:\n            break\n        heapq.heapreplace(heap, -isqrt(-heap[0]))\n    return -sum(heap)",
    "optimalCost": "O(n+k log(n+1)) priority work and O(n) auxiliary heap, scalar output, plus integer-square-root arithmetic cost.",
    "hints": [
      "Only the current maximum needs to be found repeatedly.",
      "The replacement may decrease priority, requiring a downward repair."
    ],
    "trace": [
      [
        "[25,64,9,4,100], k=4",
        "Reduce 100→10, 64→8, 25→5, 10→3",
        "Remaining [5,8,9,4,3]"
      ],
      [
        "Sum all remaining piles",
        "The heap itself need not be globally sorted",
        "29"
      ]
    ],
    "edges": "k=0, empty, one pile, perfect squares, zero/one fixed points, very large Python integers.",
    "follow": "An early stop is valid once the maximum is <=1 because every subsequent reduction leaves the multiset unchanged."
  },
  {
    "fn": "top_frequent",
    "title": "Top K Frequent Elements",
    "difficulty": "Medium",
    "slug": "top-k-frequent-elements",
    "problem": "Return k distinct values with greatest frequency, for 1<=k<=number of distinct values. This helper breaks frequency ties by first appearance and returns descending frequency order; preserve input.",
    "brute": "Build frequencies, then sort all distinct values by descending count. Python stable sorting preserves the dictionary first-appearance order on ties.",
    "bruteCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Sort all u candidates even though only k need to survive.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    return sorted(counts, key=lambda value: -counts[value])[:k]",
    "bruteCost": "Expected O(n + u log u) time, O(u) auxiliary counts/sorting plus O(k) output, assuming expected hash operations.",
    "optimal": "A frequency is in 1..n, so place values into frequency buckets in first-appearance order, then read buckets from high count to low count.",
    "optimalCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Frequency buckets are a bounded counting structure, not hash collision buckets.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    buckets = [[] for _ in range(len(values) + 1)]\n    for value, count in counts.items():\n        buckets[count].append(value)\n    answer = []\n    for count in range(len(values), 0, -1):\n        for value in buckets[count]:\n            answer.append(value)\n            if len(answer) == k:\n                return answer",
    "optimalCost": "Expected O(n+u) time, O(n+u) auxiliary buckets/counts plus O(k) output. Quickselect over frequency pairs is another expected-linear option with appropriate randomized pivots.",
    "hints": [
      "The frequency domain is bounded by the original length.",
      "What tie policy makes every valid result deterministic for teaching?"
    ],
    "trace": [
      [
        "[1,1,1,2,2,3], k=2",
        "Counts 1:3, 2:2, 3:1",
        "Visit buckets 3 then 2"
      ],
      [
        "Take only two candidates",
        "No need to order every value by comparison",
        "[1,2]"
      ]
    ],
    "edges": "k=1/u, all counts tied, negative values, invalid k. Tie order is the helper contract, stronger than the official any-order output.",
    "follow": "A size-k heap uses O(u+k) auxiliary storage when an O(n) bucket array is undesirable."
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
    "fn": "stream_medians",
    "title": "Find Median from Data Stream",
    "difficulty": "Hard",
    "slug": "find-median-from-data-stream",
    "problem": "Return the median after each insertion into an initially empty integer stream. Odd counts return the middle key; even counts return the mean of the middle two. Preserve input.",
    "brute": "Keep all history and sort a fresh copy for each requested prefix median.",
    "bruteCode": "def stream_medians(values):\n    # Complete prefix reordering repeats substantial work across updates.\n    history, answer = [], []\n    for value in values:\n        history.append(value)\n        ordered = sorted(history)\n        mid = len(ordered) // 2\n        answer.append(ordered[mid] if len(ordered) % 2\n                      else (ordered[mid - 1] + ordered[mid]) / 2)\n    return answer",
    "bruteCost": "O(n² log(n+1)) time upper bound, O(n) auxiliary history/sorting plus O(n) returned medians.",
    "optimal": "Keep a max heap for the lower half and a min heap for the upper half. Route by the lower root, then rebalance so lower has either the same population or one extra; the median comes from one or both roots.",
    "optimalCode": "import heapq\n\ndef stream_medians(values):\n    # lower stores negated keys; the partition invariant is max(lower)<=min(upper).\n    lower, upper, answer = [], [], []\n    for value in values:\n        if not lower or value <= -lower[0]:\n            heapq.heappush(lower, -value)\n        else:\n            heapq.heappush(upper, value)\n        if len(lower) > len(upper) + 1:\n            heapq.heappush(upper, -heapq.heappop(lower))\n        elif len(upper) > len(lower):\n            heapq.heappush(lower, -heapq.heappop(upper))\n        answer.append(-lower[0] if len(lower) > len(upper)\n                      else (-lower[0] + upper[0]) / 2)\n    return answer",
    "optimalCost": "O(n log(n+1)) total insertion time, O(n) auxiliary heaps plus O(n) output. Each insertion is O(log n) worst-case heap work; each median read is O(1).",
    "hints": [
      "Population balance and cross-half value ordering are two different invariants.",
      "Only the boundary roots are needed to read the median."
    ],
    "trace": [
      [
        "Arrivals 1,2,3",
        "After 1: lower={1}; after 2: halves {1}/{2}",
        "Medians 1,1.5"
      ],
      [
        "Insert 3 and rebalance",
        "Lower has 1,2; upper has 3",
        "Next median 2"
      ]
    ],
    "edges": "Empty, duplicate keys, all negative, odd/even prefixes, large fixed-width sums requiring overflow care in other languages.",
    "follow": "Arbitrary deletions require additional indexing or lazy-deletion bookkeeping; these insertion-only heaps do not provide that operation automatically."
  }
];
  const practice=[
  [
    "Kth Largest Element in a Stream",
    "Easy",
    "kth-largest-element-in-a-stream",
    "Retain a size-k frontier"
  ],
  [
    "Take Gifts From the Richest Pile",
    "Easy",
    "take-gifts-from-the-richest-pile",
    "Replace the current extreme"
  ],
  [
    "Last Stone Weight",
    "Easy",
    "last-stone-weight",
    "Repeated max extraction"
  ],
  [
    "Relative Ranks",
    "Easy",
    "relative-ranks",
    "Carry original indices through extraction"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Priority is frequency rather than key magnitude"
  ],
  [
    "Find K Pairs with Smallest Sums",
    "Medium",
    "find-k-pairs-with-smallest-sums",
    "Advance only the extracted sorted row"
  ],
  [
    "Kth Smallest Element in a Sorted Matrix",
    "Medium",
    "kth-smallest-element-in-a-sorted-matrix",
    "One current candidate per row"
  ],
  [
    "Task Scheduler",
    "Medium",
    "task-scheduler",
    "Readiness and priority are different constraints"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Balance two priority boundaries"
  ],
  [
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
    "Tie-safe entries for linked-node frontiers"
  ]
];
  const quiz=[
  {
    "question": "What does the backing array guarantee?",
    "options": [
      "Complete shape and parent-priority order",
      "Fully sorted values",
      "Stable arrival order for every tie"
    ],
    "correct": 0,
    "why": "Heap order is partial; unrelated siblings/subtrees need not be sorted."
  },
  {
    "question": "How does bottom-up heap construction scale?",
    "options": [
      "Always n separate full sorts",
      "O(n) heap work",
      "O(n²) exchanges on all data"
    ],
    "correct": 1,
    "why": "Most nodes have short repair height."
  },
  {
    "question": "For min root 1, what does pushpop(0) return?",
    "options": [
      "1 while retaining 0",
      "Always an error",
      "0 without changing the existing heap"
    ],
    "correct": 2,
    "why": "The incoming smaller item itself wins priority and is immediately popped."
  },
  {
    "question": "What can make equal-priority payload tuples safe and stable?",
    "options": [
      "A monotone serial tie-breaker",
      "Comparing arbitrary dictionaries directly",
      "Discarding all equal priorities"
    ],
    "correct": 0,
    "why": "The serial prevents payload comparison and orders equal priorities by arrival."
  },
  {
    "question": "Does logarithmic heap repair make Python list allocation strictly logarithmic on every push?",
    "options": [
      "Yes",
      "No; an occasional list resize can copy O(n) references",
      "Only for max heaps"
    ],
    "correct": 1,
    "why": "Heap comparisons and dynamic-array allocation are separate cost models."
  }
];
  const modes={
  "min": {
    "label": "Min priority · smaller integer wins",
    "fields": [
      "nums",
      "commands"
    ]
  },
  "max": {
    "label": "Max priority · larger integer wins",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Min priority updates",
    "mode": "min",
    "values": {
      "nums": "5,3,8,1,4",
      "commands": "peek; push 2; pop; replace 6; pushpop 0; size"
    }
  },
  {
    "label": "Max priority updates",
    "mode": "max",
    "values": {
      "nums": "5,3,8,1,4",
      "commands": "peek; push 2; pop; replace 6; pushpop 0; size"
    }
  },
  {
    "label": "Empty semantics",
    "mode": "min",
    "values": {
      "nums": "[]",
      "commands": "peek; pop; replace 4; pushpop 4; push 4; pop; size"
    }
  }
];
  const parseCommands=text=>O.parseCommands(text,true),parseNumbers=text=>K.numbers(text,{limit:12});
  window.HeapLesson={codes,record,parseCommands,parseNumbers,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"heaps",codes,modes,samples,solutions,practice,quiz,onRender:O.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
