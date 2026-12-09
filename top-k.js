/* Top-K: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "from collections import Counter",
    "from heapq import heappush, heappop",
    "",
    "def frequent_k(values, k):",
    "    # k >= 0; clamp k to distinct count. Higher frequency, then smaller value.",
    "    counts = Counter(values)",
    "    k = min(k, len(counts))",
    "    heap = []",
    "    for value, frequency in counts.items():",
    "        heappush(heap, (frequency, -value))",
    "        if len(heap) > k:",
    "            heappop(heap)",
    "    selected = sorted(heap, key=lambda pair: (-pair[0], -pair[1]))",
    "    return {\"values\": [-negative for _, negative in selected],",
    "            \"frequencies\": [frequency for frequency, _ in selected]}"
  ]
};
  function validate(a,k){K.validateNumbers(a,{limit:16,min:-99,max:99});P.whole(k,0,16);}

function record(mode,values,k){validate(values,k);const counts=new Map(),heap=new F.Heap(),r=P.recorder(codes,mode);for(const value of values)counts.set(value,(counts.get(value)||0)+1);k=Math.min(k,counts.size);const state=()=>({lanes:[P.lane('Frequency entries · value,count',[...counts]),P.lane('Bounded heap · count,-value · weakest at root',heap.data)],variables:`k=${k}`});r.emit('k = min(k, len(counts))','Count values, then clamp the requested result size.',state());for(const[value,frequency]of counts){heap.push([frequency,-value]);r.emit('heappush(heap, (frequency, -value))','Consider a distinct value; larger count wins, smaller value breaks ties.',state());if(heap.size>k){heap.pop();r.emit('heappop(heap)','Evict the weakest of the current k+1 candidates.',state());}}const selected=heap.data.slice().sort((a,b)=>b[0]-a[0]||b[1]-a[1]),result={values:selected.map(x=>-x[1]),frequencies:selected.map(x=>x[0])};r.emit('return {"values": [-negative for _, negative in selected],','Sort only the retained candidates by the requested ranking.',{...state(),lanes:[...state().lanes,P.lane('Selected values',result.values),P.lane('Selected frequencies',result.frequencies)],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "fn": "relative_ranks",
    "title": "Relative Ranks",
    "difficulty": "Easy",
    "slug": "relative-ranks",
    "problem": "Given distinct athlete scores, return rank labels in original athlete order: Gold Medal, Silver Medal, Bronze Medal, then decimal ranks. Preserve input.",
    "brute": "For each athlete, count all strictly larger scores to determine rank.",
    "bruteCode": "def relative_ranks(scores):\n    # Pairwise rank counting is a direct quadratic baseline.\n    medals = [\"Gold Medal\", \"Silver Medal\", \"Bronze Medal\"]\n    answer = []\n    for score in scores:\n        rank = 1 + sum(other > score for other in scores)\n        answer.append(medals[rank - 1] if rank <= 3 else str(rank))\n    return answer",
    "bruteCost": "O(n²) time, O(1) auxiliary state beyond O(n) returned labels.",
    "optimal": "Heapify (negated score, original index) pairs and remove maxima in rank order. Write each label back to its original index.",
    "optimalCode": "import heapq\n\ndef relative_ranks(scores):\n    # Carry indices through reordered extraction to restore original positions.\n    heap = [(-score, index) for index, score in enumerate(scores)]\n    heapq.heapify(heap)\n    medals = [\"Gold Medal\", \"Silver Medal\", \"Bronze Medal\"]\n    answer = [None] * len(scores)\n    for rank in range(1, len(scores) + 1):\n        negative, index = heapq.heappop(heap)\n        answer[index] = medals[rank - 1] if rank <= 3 else str(rank)\n    return answer",
    "optimalCost": "O(n log(n+1)) time, O(n) auxiliary heap plus O(n) returned labels. A general sort is equally asymptotic.",
    "hints": [
      "Rank order differs from the required output order.",
      "Keep each score attached to its original athlete index."
    ],
    "trace": [
      [
        "[10,3,8,9,4]",
        "Extract indices 0,3,2,4,1",
        "Ranks 1..5"
      ],
      [
        "Write labels at original indices",
        "Do not return extraction order",
        "[Gold Medal,5,Bronze Medal,Silver Medal,4]"
      ]
    ],
    "edges": "Empty helper, fewer than three athletes, distinct-score promise; tied scores need a separate ranking policy.",
    "follow": "If only medal winners are needed, stop after three heap extractions."
  },
  {
    "fn": "last_stone",
    "title": "Last Stone Weight",
    "difficulty": "Easy",
    "slug": "last-stone-weight",
    "problem": "Repeatedly smash the two heaviest positive integer stones. Equal weights both disappear; otherwise insert their positive difference. Return the last weight, or zero if none remain. Preserve input.",
    "brute": "Sort a copied list before each smash so the two largest values are at its end.",
    "bruteCode": "def last_stone(stones):\n    # Repeated full ordering is more than extracting two maxima needs.\n    nums = list(stones)\n    while len(nums) > 1:\n        nums.sort()\n        heavy, light = nums.pop(), nums.pop()\n        if heavy != light:\n            nums.append(heavy - light)\n    return nums[0] if nums else 0",
    "bruteCost": "O(n² log(n+1)) upper-bound time across at most n-1 rounds, O(n) auxiliary copy/sorting workspace.",
    "optimal": "Use negated weights in Python heapq so the smallest stored number represents the heaviest stone. Pop twice and push one difference when needed.",
    "optimalCode": "import heapq\n\ndef last_stone(stones):\n    # Negation adapts a min heap into a max-priority structure.\n    heap = [-value for value in stones]\n    heapq.heapify(heap)\n    while len(heap) > 1:\n        heavy, light = -heapq.heappop(heap), -heapq.heappop(heap)\n        if heavy != light:\n            heapq.heappush(heap, -(heavy - light))\n    return -heap[0] if heap else 0",
    "optimalCost": "O(n log(n+1)) time, O(n) auxiliary heap, scalar output.",
    "hints": [
      "The operation needs maxima, not complete order after every smash.",
      "Negate both input and output consistently."
    ],
    "trace": [
      [
        "[2,7,4,1,8,1]",
        "Smash 8 and 7; insert 1",
        "Remaining largest values 4 and 2"
      ],
      [
        "Continue smashing",
        "Eventually one weight remains",
        "1"
      ]
    ],
    "edges": "Empty helper returns 0; one stone, equal pairs, repeated weights. Stones must be positive.",
    "follow": "A bounded small weight domain can support a frequency-based approach instead."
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
    "fn": "kth_largest",
    "title": "Kth Largest Element in an Array",
    "difficulty": "Medium",
    "slug": "kth-largest-element-in-an-array",
    "problem": "Return the kth largest occurrence, counting duplicates; require 1 <= k <= len(values). Preserve input.",
    "brute": "Perform k maximum-selection passes and read the last selected value. Duplicates occupy separate positions.",
    "bruteCode": "def kth_largest(values, k):\n    # A selected descending prefix contains the largest occurrences.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    nums = list(values)\n    for start in range(k):\n        best = start\n        for scan in range(start + 1, len(nums)):\n            if nums[scan] > nums[best]:\n                best = scan\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums[k - 1]",
    "bruteCost": "O(nk) time, O(n) auxiliary copy, scalar output.",
    "optimal": "Maintain a min heap of the largest k occurrences seen so far. Once full, replace its minimum only when a larger value arrives; the root is the kth largest.",
    "optimalCode": "import heapq\n\ndef kth_largest(values, k):\n    # The heap root is the smallest member of the retained top k.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    heap = list(values[:k])\n    heapq.heapify(heap)\n    for index in range(k, len(values)):\n        value = values[index]\n        if value > heap[0]:\n            heapq.heapreplace(heap, value)\n    return heap[0]",
    "optimalCost": "O(n log(k+1)) time and O(k) auxiliary heap; scalar output. Heap construction costs O(k), and later updates cost O(log k).",
    "hints": [
      "Do duplicates count as separate occurrences? Yes.",
      "The top-k set needs only its smallest retained member at the root."
    ],
    "trace": [
      [
        "[3,2,1,5,6,4], k=2",
        "Keep two largest occurrences",
        "Heap ends with 5 and 6"
      ],
      [
        "Read root",
        "The smaller retained value is second largest",
        "5"
      ]
    ],
    "edges": "k=1, k=n, duplicate maxima, negatives; invalid k raises ValueError.",
    "follow": "Quickselect later avoids ordering the selected side, with expected linear time under random pivot assumptions."
  },
  {
    "fn": "smallest_range",
    "title": "Smallest Range Covering Elements from K Lists",
    "difficulty": "Hard",
    "slug": "smallest-range-covering-elements-from-k-lists",
    "problem": "Given k nonempty sorted integer lists, return the smallest closed range containing at least one value from each list. Minimize width, then lower endpoint. Reject no lists or an empty member list.",
    "brute": "Flatten (value,list-id) pairs, sort them, then slide a window until every list is represented. Shrink from the left while coverage remains complete.",
    "bruteCode": "def smallest_range(lists):\n    # Full sorted order makes covered windows consecutive.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    items = sorted((value, group) for group, row in enumerate(lists) for value in row)\n    counts, covered, left = [0] * len(lists), 0, 0\n    best = (float('inf'), 0, 0)\n    for value, group in items:\n        covered += counts[group] == 0\n        counts[group] += 1\n        while covered == len(lists):\n            low, first_group = items[left]\n            best = min(best, (value - low, low, value))\n            counts[first_group] -= 1\n            covered -= counts[first_group] == 0\n            left += 1\n    return list(best[1:])",
    "bruteCost": "O(T log T) time for T total values, O(T+k) auxiliary sorted pairs/counts, two-number output.",
    "optimal": "Keep one frontier value per list in a min heap and track their maximum. Advance the list supplying the minimum: advancing any other list cannot raise the minimum or improve the current range. Stop when that list is exhausted.",
    "optimalCode": "import heapq\n\ndef smallest_range(lists):\n    # Heap holds exactly one live candidate from every list until exhaustion.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    heap = [(row[0], group, 0) for group, row in enumerate(lists)]\n    heapq.heapify(heap)\n    high = max(value for value, group, index in heap)\n    best = (high - heap[0][0], heap[0][0], high)\n    while True:\n        low, group, index = heapq.heappop(heap)\n        best = min(best, (high - low, low, high))\n        index += 1\n        if index == len(lists[group]):\n            return list(best[1:])\n        value = lists[group][index]\n        high = max(high, value)\n        heapq.heappush(heap, (value, group, index))",
    "optimalCost": "O(T log(k+1)) time, O(k) auxiliary frontier heap, constant-sized output. This is a preview of multiway merge and heaps.",
    "hints": [
      "A range must retain one representative from every list.",
      "Only advancing the current minimum can improve the lower bound."
    ],
    "trace": [
      [
        "[[4,10,15,24,26],[0,9,12,20],[5,18,22,30]]",
        "Initial frontier covers [0,5]",
        "Advance the smallest frontier"
      ],
      [
        "Later frontier contains 20,22,24",
        "Width 4 beats prior candidates",
        "[20,24]"
      ]
    ],
    "edges": "One list, duplicate values, equal-width ties, negative endpoints; reject missing lists before reading row[0].",
    "follow": "If lists arrive as sorted streams, the heap frontier avoids loading the complete flattened input."
  }
];
  const practice=[
  [
    "Relative Ranks",
    "Easy",
    "relative-ranks",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Last Stone Weight",
    "Easy",
    "last-stone-weight",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Kth Largest Element in a Stream",
    "Easy",
    "kth-largest-element-in-a-stream",
    "A size-K min heap exposes the current threshold"
  ],
  [
    "Take Gifts From the Richest Pile",
    "Easy",
    "take-gifts-from-the-richest-pile",
    "Repeated global maxima need a different heap direction"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Negate the ranking when the weakest retained point is farthest"
  ],
  [
    "Top K Frequent Words",
    "Medium",
    "top-k-frequent-words",
    "Lexical ties need deliberate comparison direction"
  ],
  [
    "Find K Pairs with Smallest Sums",
    "Medium",
    "find-k-pairs-with-smallest-sums",
    "Use a structured sorted-source frontier"
  ],
  [
    "Smallest Range Covering Elements from K Lists",
    "Hard",
    "smallest-range-covering-elements-from-k-lists",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "With tied counts, which value wins?",
    "options": [
      "The smaller value",
      "The larger value",
      "Whichever hash appears first"
    ],
    "correct": 0,
    "why": "The ranking explicitly uses smaller numeric values first."
  },
  {
    "question": "Why store -value in the heap key?",
    "options": [
      "To negate frequencies",
      "Larger tied values become weaker roots",
      "To sort all input"
    ],
    "correct": 1,
    "why": "For a tie, a more negative second key is removed first."
  },
  {
    "question": "What happens at K=0?",
    "options": [
      "Keep one root",
      "Reject all input",
      "Return no selected values"
    ],
    "correct": 2,
    "why": "Every pushed candidate is immediately removed."
  },
  {
    "question": "Is a heap array sorted?",
    "options": [
      "No",
      "Yes",
      "Only with distinct values"
    ],
    "correct": 0,
    "why": "It guarantees a root priority, not full order."
  },
  {
    "question": "Why is total memory not just O(K)?",
    "options": [
      "Sorting uses N² slots",
      "The frequency map stores U entries",
      "Every value is duplicated K times"
    ],
    "correct": 1,
    "why": "Counting and selection use different storage regions."
  }
];
  const modes={
  "trace": {
    "label": "Most frequent values · bounded heap",
    "fields": [
      "values",
      "k"
    ]
  }
};
  const samples=[
  {
    "label": "Frequency then smaller value",
    "mode": "trace",
    "values": {
      "values": "4,4,1,1,2,3,3,3",
      "k": "2"
    }
  },
  {
    "label": "All ties",
    "mode": "trace",
    "values": {
      "values": "5,2,7,1",
      "k": "2"
    }
  },
  {
    "label": "Ask for zero",
    "mode": "trace",
    "values": {
      "values": "4,4,1,1,2,3,3,3",
      "k": "0"
    }
  },
  {
    "label": "Empty stream",
    "mode": "trace",
    "values": {
      "values": "[]",
      "k": "4"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('k',t=>K.integer(t,0,16))];}
  window.TopKLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"frequent_k"};
  function boot(){K.mount({id:"top-k",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('k',t=>K.integer(t,0,16)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
