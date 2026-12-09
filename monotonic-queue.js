/* Monotonic queue: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "from collections import deque",
    "",
    "def window_maxima(values, width):",
    "    # 1 <= width <= n; empty input accepts width=0 only.",
    "    candidates, answers, removals = deque(), [], 0",
    "    for i, value in enumerate(values):",
    "        while candidates and candidates[0] <= i - width:",
    "            candidates.popleft()",
    "            removals += 1",
    "        while candidates and values[candidates[-1]] <= value:",
    "            candidates.pop()",
    "            removals += 1",
    "        candidates.append(i)",
    "        if i >= width - 1:",
    "            answers.append(values[candidates[0]])",
    "    return {\"maxima\": answers, \"removals\": removals}"
  ]
};
  function validate(a,w){K.validateNumbers(a,{limit:16,min:-99,max:99});F.field('width',()=>P.whole(w,a.length?1:0,a.length));}

function record(mode,values,width){validate(values,width);const candidates=[],answers=[],r=P.recorder(codes,mode);let head=0,removals=0;const state=i=>({lanes:[P.lane('Input',values,i<0?[]:[i]),P.lane('Candidate indices · front to back',candidates.slice(head)),P.lane('Window maxima',answers)],variables:`width=${width}; right=${i}`,metrics:{'Candidate removals':removals}});r.emit('candidates, answers, removals = deque(), [], 0','Start with no candidates; indices track expiration.',state(-1));for(let i=0;i<values.length;i++){while(head<candidates.length&&candidates[head]<=i-width){head++;removals++;r.emit('candidates.popleft()','Remove an index outside the current window.',state(i));}while(head<candidates.length&&values[candidates.at(-1)]<=values[i]){candidates.pop();removals++;r.emit('candidates.pop()','A newer equal-or-larger value dominates this old tail.',state(i));}candidates.push(i);r.emit('candidates.append(i)','Append the newest candidate.',state(i));if(i>=width-1){answers.push(values[candidates[head]]);r.emit('answers.append(values[candidates[0]])','The front is the maximum of this complete window.',state(i));}}
 r.emit('return {"maxima": answers, "removals": removals}','Each index entered once and left at most once.',{...state(values.length-1),finished:true,result:{maxima:answers,removals}});return r.steps;
}
  const solutions=[
  {
    "slug": "maximum-average-subarray-i",
    "title": "Maximum Average Subarray I",
    "difficulty": "Easy",
    "fn": "maximum_average",
    "problem": "For a nonempty numeric array and valid fixed width k, return the largest average among width-k contiguous subarrays.",
    "brute": "Sum each full window independently.",
    "bruteCode": "def maximum_average(nums,k):\n    return max(sum(nums[i:i+k]) for i in range(len(nums)-k+1))/k",
    "bruteCost": "O(NK) addition/copy work and O(K) peak slice storage.",
    "optimal": "Keep a rolling sum, adding the entering value and subtracting the expired value. Divide the largest total once.",
    "optimalCode": "def maximum_average(nums,k):\n    total=sum(nums[:k]);best=total\n    for right in range(k,len(nums)):\n        total+=nums[right]-nums[right-k]\n        best=max(best,total)\n    return best/k",
    "optimalCost": "O(N) time and O(K) peak initial slice in this listing; O(1) rolling state after initialization.",
    "hints": [
      "Every compared window has the same positive divisor.",
      "Only two boundary values change on a shift."
    ],
    "trace": [
      [
        "1,12,-5,-6,50,3 k4",
        "Totals2,51,42",
        "Best51/4=12.75"
      ],
      [
        "All negative",
        "Initialize from a real window",
        "Do not use best0"
      ]
    ],
    "edges": "Width1, whole-array width and all-negative values.",
    "follow": "Replace a sum with a maximum and explain why a monotonic deque is needed."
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
    "title": "Reveal Cards In Increasing Order",
    "difficulty": "Medium",
    "slug": "reveal-cards-in-increasing-order",
    "problem": "Arrange distinct integer cards so repeatedly revealing the top card, then moving the next top card to the bottom, reveals values in increasing order. Return an initial top-to-bottom arrangement without modifying deck.",
    "hints": [
      "Can you undo moving the top card to the bottom?",
      "Reconstruct the deck from the largest revealed card back to the smallest."
    ],
    "brute": "Try each permutation, simulate reveals with a deque, and compare the visible sequence with the sorted target. This complete search quickly becomes impractical, but gives an independent small-case baseline.",
    "bruteCode": "from collections import deque\nfrom itertools import permutations\n\ndef reveal_order(deck):\n    target = sorted(deck)\n    for candidate in permutations(deck):\n        waiting = deque(candidate)\n        visible = []\n        while waiting:\n            visible.append(waiting.popleft())\n            if waiting:\n                waiting.append(waiting.popleft())\n        if visible == target:\n            return list(candidate)",
    "bruteCost": "O(n! · n + n log n) worst-case time: up to n! candidates, O(n) simulation each, plus sorting. O(n) working storage, with O(n) returned arrangement; permutations are generated rather than all retained.",
    "optimal": "Process sorted values from largest to smallest. Undo the last rotation by moving the current bottom card to the top, then undo the reveal by placing the next card on top. These are deque endpoint operations, not arbitrary-index insertion.",
    "optimalCode": "from collections import deque\n\ndef reveal_order(deck):\n    waiting = deque()\n    for card in sorted(deck, reverse=True):\n        if waiting:\n            waiting.appendleft(waiting.pop())  # Undo top-to-bottom rotation.\n        waiting.appendleft(card)  # Undo revealing this card.\n    return list(waiting)",
    "optimalCost": "O(n log n) time dominated by sorting; O(n) total deque work. O(n) auxiliary sorted/deque storage and O(n) output list, with linear peak live storage; no mutation of deck.",
    "trace": [
      [
        "Cards 2,3,5,7; start with 7",
        "Undo reveal of largest",
        "[7]"
      ],
      [
        "Process 5, then 3",
        "Undo rotation, then prepend next card",
        "[5,7] → [3,7,5]"
      ],
      [
        "Process 2",
        "Move 5 to top, then prepend 2",
        "[2,5,3,7]"
      ],
      [
        "Forward verification",
        "Reveal 2,3,5,7",
        "Increasing order"
      ]
    ],
    "edges": "Empty input returns []; one card needs no rotation. The original problem guarantees distinct cards; a rotation is performed only when a card remains after a reveal.",
    "follow": "A forward construction can queue output positions instead of reversing operations. Explain which operation each reverse step undoes; arbitrary rotate(k) is not automatically constant time.",
    "fn": "reveal_order"
  },
  {
    "slug": "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit",
    "title": "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit",
    "difficulty": "Medium",
    "fn": "bounded_difference",
    "problem": "Return the longest contiguous subarray whose maximum minus minimum is at most a nonnegative limit. Empty input returns0.",
    "brute": "Enumerate all windows and compute their extrema directly.",
    "bruteCode": "def bounded_difference(nums,limit):\n    return max((j-i for i in range(len(nums)) for j in range(i+1,len(nums)+1) if max(nums[i:j])-min(nums[i:j])<=limit),default=0)",
    "bruteCost": "O(N³) scan/copy work and O(N) peak temporary slices.",
    "optimal": "Maintain maximum and minimum candidate deques, and shrink until their exposed difference is valid.",
    "optimalCode": "from collections import deque\ndef bounded_difference(nums,limit):\n    high,low=deque(),deque();left=best=0\n    for right,value in enumerate(nums):\n        while high and nums[high[-1]]<=value:high.pop()\n        while low and nums[low[-1]]>=value:low.pop()\n        high.append(right);low.append(right)\n        while nums[high[0]]-nums[low[0]]>limit:\n            left+=1\n            while high[0]<left:high.popleft()\n            while low[0]<left:low.popleft()\n        best=max(best,right-left+1)\n    return best",
    "optimalCost": "O(N) total deque work and O(N) worst-case candidates.",
    "hints": [
      "Absolute pairwise difference is bounded exactly when max-min is bounded.",
      "Both extrema need expiration by index."
    ],
    "trace": [
      [
        "8,2,4,7 limit4",
        "Valid longest windows2,4 and4,7",
        "Length2"
      ],
      [
        "10,1,2,4,7,2 limit5",
        "Window1,2,4,7 fails until left repairs",
        "Best4"
      ]
    ],
    "edges": "Duplicate extrema, empty input and zero limit.",
    "follow": "Use static sparse min/max tables to test range validity instead."
  },
  {
    "title": "Sliding Window Maximum",
    "difficulty": "Hard",
    "slug": "sliding-window-maximum",
    "problem": "Move a window of k neighboring values across a list and return the largest value in each position. For [2, 1, 5, 3] with k = 2, return [2, 5, 5]. Assume 1 <= k <= the list length.",
    "hints": [
      "A smaller value behind a newer larger value can never win while both remain in the window.",
      "Keep candidate indexes in a deque: remove expired ones from the front and dominated ones from the back."
    ],
    "brute": "For each window, inspect all k values again to find its largest value. The next window shares most values, but this method repeats their comparisons.",
    "bruteCode": "def window_maximum_brute(nums, k):\n    if not 1 <= k <= len(nums):\n        raise ValueError(\"k must be between 1 and len(nums)\")\n    answer = []\n    for left in range(len(nums) - k + 1):\n        largest = nums[left]\n        for i in range(left + 1, left + k):\n            largest = max(largest, nums[i])\n        answer.append(largest)\n    return answer",
    "bruteCost": "O((n − k + 1)k) time, bounded by O(nk). O(1) auxiliary space excluding O(n − k + 1) output.",
    "optimal": "Keep candidate indexes with values strictly decreasing from front to back. Expire indexes that left the window; remove older candidates no larger than the new value. The front then holds the largest remaining value.",
    "optimalCode": "from collections import deque\n\ndef window_maximum(nums, k):\n    if not 1 <= k <= len(nums):\n        raise ValueError(\"k must be between 1 and len(nums)\")\n    candidates = deque()\n    answer = []\n    for i, value in enumerate(nums):\n        if candidates and candidates[0] <= i - k:\n            candidates.popleft()   # Remove an expired index.\n        while candidates and nums[candidates[-1]] <= value:\n            candidates.pop()       # A newer value dominates it.\n        candidates.append(i)\n        if i >= k - 1:             # A full window now exists.\n            answer.append(nums[candidates[0]])\n    return answer",
    "optimalCost": "O(n) total time: each index enters once and leaves at most once, from either end. O(k) auxiliary space for candidate indexes, plus O(n − k + 1) output. One arrival may still remove many candidates.",
    "trace": [
      [
        "Read 2, then 1",
        "candidate indexes [0, 1]",
        "first maximum: 2"
      ],
      [
        "Read 5 at index 2",
        "expire 0, remove dominated 1",
        "candidate indexes [2]; maximum 5"
      ],
      [
        "Read 3 at index 3",
        "candidate indexes [2, 3]",
        "maximum 5"
      ],
      [
        "End",
        "all full windows processed",
        "return [2, 5, 5]"
      ]
    ],
    "proof": "Charge every removal to the index being removed. An expired or dominated index never returns, so the total number of removals is at most n.",
    "usage": "print(window_maximum([2, 1, 5, 3], 2))  # [2, 5, 5]",
    "edges": "k = 1 returns each value. k = n returns one maximum. Equal values may discard the older index safely; this function rejects empty input and invalid k.",
    "follow": "Why use a deque instead of a list with pop(0)? A deque supports removal at either end without shifting every later element.",
    "fn": "window_maximum",
    "bruteFn": "window_maximum_brute"
  }
];
  const practice=[
  [
    "Maximum Average Subarray I",
    "Easy",
    "maximum-average-subarray-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Moving Average from Data Stream",
    "Easy",
    "moving-average-from-data-stream",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Max Consecutive Ones",
    "Easy",
    "max-consecutive-ones",
    "A simple run counter is enough; do not force a deque"
  ],
  [
    "Reveal Cards In Increasing Order",
    "Medium",
    "reveal-cards-in-increasing-order",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit",
    "Medium",
    "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Minimum Size Subarray Sum",
    "Medium",
    "minimum-size-subarray-sum",
    "Positive sums use a different shrinking invariant"
  ],
  [
    "Jump Game VI",
    "Medium",
    "jump-game-vi",
    "Expire out-of-reach DP candidates"
  ],
  [
    "Sliding Window Maximum",
    "Hard",
    "sliding-window-maximum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Constrained Subsequence Sum",
    "Hard",
    "constrained-subsequence-sum",
    "Keep maxima of recent DP values, not raw input values"
  ],
  [
    "Shortest Subarray with Sum at Least K",
    "Hard",
    "shortest-subarray-with-sum-at-least-k",
    "Monotone prefix candidates handle signed sums"
  ]
];
  const quiz=[
  {
    "question": "Why remove an older equal value?",
    "options": [
      "The newer equal lasts longer",
      "Equal values are invalid",
      "It is already expired"
    ],
    "correct": 0,
    "why": "The newer index dominates its entire remaining lifetime."
  },
  {
    "question": "Which end handles expiration?",
    "options": [
      "Back only",
      "Front",
      "Both at random"
    ],
    "correct": 1,
    "why": "Candidate indices increase from front to back."
  },
  {
    "question": "When is the first answer emitted?",
    "options": [
      "Immediately",
      "After all input",
      "After width values arrive"
    ],
    "correct": 2,
    "why": "Only complete windows qualify."
  },
  {
    "question": "What native type avoids front shifts?",
    "options": [
      "collections.deque",
      "Python list pop(0)",
      "A sorted tuple"
    ],
    "correct": 0,
    "why": "Deque supports efficient endpoint removal."
  },
  {
    "question": "What is live candidate storage?",
    "options": [
      "Always O(1)",
      "O(width)",
      "O(N²)"
    ],
    "correct": 1,
    "why": "Every retained candidate lies inside the active window."
  }
];
  const modes={
  "trace": {
    "label": "Maximum of every fixed-width window",
    "fields": [
      "values",
      "width"
    ]
  }
};
  const samples=[
  {
    "label": "Sliding maximum",
    "mode": "trace",
    "values": {
      "values": "1,3,-1,-3,5,3,6,7",
      "width": "3"
    }
  },
  {
    "label": "Width one",
    "mode": "trace",
    "values": {
      "values": "1,3,-1,-3,5,3,6,7",
      "width": "1"
    }
  },
  {
    "label": "Equal plateaus",
    "mode": "trace",
    "values": {
      "values": "2,2,2,2",
      "width": "2"
    }
  },
  {
    "label": "Empty stream",
    "mode": "trace",
    "values": {
      "values": "[]",
      "width": "0"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('width',t=>K.integer(t,0,16))];}
  window.MonotonicQueueLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"window_maxima"};
  function boot(){K.mount({id:"monotonic-queue",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('width',t=>K.integer(t,0,16)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
