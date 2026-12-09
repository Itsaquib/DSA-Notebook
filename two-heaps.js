/* Two heaps: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "from heapq import heappush, heappop",
    "",
    "def running_medians(values):",
    "    # Lower max heap uses negated keys; lower has equal size or one extra.",
    "    lower, upper, medians = [], [], []",
    "    for value in values:",
    "        heappush(lower, -value)",
    "        heappush(upper, -heappop(lower))",
    "        if len(upper) > len(lower):",
    "            heappush(lower, -heappop(upper))",
    "        median = -lower[0] if len(lower) > len(upper) else (-lower[0] + upper[0]) / 2",
    "        medians.append(median)",
    "    return {\"medians\": medians, \"lower\": sorted(-x for x in lower), \"upper\": sorted(upper)}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:16,min:-99,max:99});}

function record(mode,values){validate(values);const lower=new F.Heap(),upper=new F.Heap(),medians=[],r=P.recorder(codes,mode);const state=()=>({lanes:[P.lane('Lower heap · original signed values · maximum at root',lower.data.map(x=>-x[0])),P.lane('Upper heap · minimum at root',upper.data.map(x=>x[0])),P.lane('Running medians',medians)]});r.emit('lower, upper, medians = [], [], []','Both ordered halves start empty.',state());for(const value of values){lower.push([-value]);r.emit('heappush(lower, -value)','Insert into the lower half using a negative heap key.',state());upper.push([-lower.pop()[0]]);r.emit('heappush(upper, -heappop(lower))','Move the largest lower value across the boundary.',state());if(upper.size>lower.size){lower.push([-upper.pop()[0]]);r.emit('heappush(lower, -heappop(upper))','Restore equal sizes or one extra value in lower.',state());}const median=lower.size>upper.size?-lower.top[0]:(-lower.top[0]+upper.top[0])/2;medians.push(median);r.emit('medians.append(median)','Read one middle value or average the two middle values.',state());}const result={medians,lower:lower.data.map(x=>-x[0]).sort((a,b)=>a-b),upper:upper.data.map(x=>x[0]).sort((a,b)=>a-b)};r.emit('return {"medians": medians, "lower": sorted(-x for x in lower), "upper": sorted(upper)}','Return all prefix medians and sorted diagnostic halves.',{...state(),finished:true,result});return r.steps;
}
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
    "title": "Moving Average from Data Stream",
    "difficulty": "Easy",
    "slug": "moving-average-from-data-stream",
    "problem": "Implement MovingAverage(size) and next(value), returning the mean of the newest size numeric samples seen so far. The positive integer window is a count of samples; before it fills, divide by the number received.",
    "hints": [
      "Which oldest value leaves the sum when a new sample arrives at a full window?",
      "Keep both a deque and a running total instead of recomputing the sum."
    ],
    "brute": "Store the entire history, slice its most recent window, and sum that slice on every call. This gives correct means but keeps old samples forever and repeats additions.",
    "bruteCode": "class MovingAverage:\n    def __init__(self, size):\n        if type(size) is not int or size < 1:\n            raise ValueError(\"size must be a positive integer\")\n        self.size = size\n        self.history = []\n\n    def next(self, value):\n        self.history.append(value)\n        recent = self.history[-self.size:]\n        return sum(recent) / len(recent)",
    "bruteCost": "After N samples with window C, each call sums/copies O(min(C,N)) values plus amortized O(1) list append; an individual append may resize in O(N). O(N) retained history and O(min(C,N)) temporary slice, with one numeric output per call.",
    "optimal": "If the deque already has C samples, subtract and remove its leftmost value. Append the new sample at the right, add it to the total, and divide by the current deque length. Eviction is explicit so its value can leave the sum.",
    "optimalCode": "from collections import deque\n\nclass MovingAverage:\n    def __init__(self, size):\n        if type(size) is not int or size < 1:\n            raise ValueError(\"size must be a positive integer\")\n        self.size = size\n        self.window = deque()\n        self.total = 0\n\n    def next(self, value):\n        if len(self.window) == self.size:\n            self.total -= self.window.popleft()\n        self.window.append(value)\n        self.total += value\n        return self.total / len(self.window)",
    "optimalCost": "O(1) work per next call in the usual deque endpoint/fixed-size-arithmetic model; O(min(C,N)) retained samples plus a total. This deque grows as samples arrive, rather than preallocating C ring slots; returned float means may round.",
    "trace": [
      [
        "C=3; next(1)",
        "Window [1], total 1",
        "1.0"
      ],
      [
        "next(10); next(3)",
        "Window [1,10,3], total 14",
        "14/3"
      ],
      [
        "next(5)",
        "Remove 1 before appending 5; total 18",
        "6.0"
      ]
    ],
    "edges": "Window one, zero, negative samples, duplicates, and fewer samples than the window. Constructor size must be positive; division uses the actual live count, never an empty denominator.",
    "follow": "deque(maxlen=C) would silently evict on append, hiding the old value needed to repair the total. Inspect/subtract it first or use the explicit popleft approach shown here; distinguish a sample-count window from elapsed-time expiration.",
    "fn": "MovingAverage"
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
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Moving Average from Data Stream",
    "Easy",
    "moving-average-from-data-stream",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Last Stone Weight",
    "Easy",
    "last-stone-weight",
    "One max heap is sufficient for repeated largest values"
  ],
  [
    "Relative Ranks",
    "Easy",
    "relative-ranks",
    "Distinguish full ranking from a maintained median boundary"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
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
    "A single bounded heap answers a different order statistic"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sliding Window Median",
    "Hard",
    "sliding-window-median",
    "Add lazy deletion and live-size accounting"
  ],
  [
    "IPO",
    "Hard",
    "ipo",
    "Use capital eligibility and profit heaps with different roles"
  ]
];
  const quiz=[
  {
    "question": "What are the two invariants?",
    "options": [
      "Cross-half order and balanced sizes",
      "Sorted heap arrays",
      "Equal values forbidden"
    ],
    "correct": 0,
    "why": "Both ordering and size are needed to expose the true middle."
  },
  {
    "question": "Median of [-5,3]?",
    "options": [
      "-5",
      "-1",
      "3"
    ],
    "correct": 1,
    "why": "Average the two middle values: (-5+3)/2."
  },
  {
    "question": "Why negate lower keys in Python?",
    "options": [
      "Negative input is required",
      "To reverse output",
      "heapq is a min heap"
    ],
    "correct": 2,
    "why": "Negated values expose the original maximum at the minimum key."
  },
  {
    "question": "How much stream storage?",
    "options": [
      "O(N)",
      "O(1)",
      "O(log N)"
    ],
    "correct": 0,
    "why": "No old values are discarded in insertion-only median maintenance."
  },
  {
    "question": "Does this support removal automatically?",
    "options": [
      "Yes",
      "No",
      "Only remove minima"
    ],
    "correct": 1,
    "why": "Arbitrary deletion needs extra index or lazy-deletion machinery."
  }
];
  const modes={
  "trace": {
    "label": "Running median stream",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "Mixed stream",
    "mode": "trace",
    "values": {
      "values": "2,1,2,4,3"
    }
  },
  {
    "label": "Equal values",
    "mode": "trace",
    "values": {
      "values": "2,2,2"
    }
  },
  {
    "label": "Signed values",
    "mode": "trace",
    "values": {
      "values": "-5,3,-1,8"
    }
  },
  {
    "label": "Empty input",
    "mode": "trace",
    "values": {
      "values": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99}))];}
  window.TwoHeapsLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"running_medians"};
  function boot(){K.mount({id:"two-heaps",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
