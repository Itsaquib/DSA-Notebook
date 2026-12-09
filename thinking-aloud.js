/* Thinking out loud: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def explain_search(values, target):",
    "    # Sorted ascending input. Say the candidate interval and why a half is safe to discard.",
    "    left, right, probes, decisions = 0, len(values), 0, []",
    "    while left < right:",
    "        middle = (left + right) // 2",
    "        probes += 1",
    "        if values[middle] < target:",
    "            decisions.append([left, right, middle, \"too small: discard through middle\"])",
    "            left = middle + 1",
    "        else:",
    "            decisions.append([left, right, middle, \"large enough: keep middle as boundary\"])",
    "            right = middle",
    "    found = left if left < len(values) and values[left] == target else -1",
    "    return {\"index\": found, \"lower_bound\": left, \"probes\": probes, \"decisions\": decisions}"
  ]
};
  function validate(a,t){F.sorted(a);P.whole(t,-99,99);}

function record(mode,values,target){validate(values,target);const r=P.recorder(codes,mode),decisions=[];let left=0,right=values.length,probes=0;const state=(middle=-1)=>({proseLanes:[1],lanes:[P.lane('Sorted values',values,middle<0?[]:[middle]),P.lane('Reasoned decisions · old left,right,middle,proof',decisions)],variables:`Candidate lower-bound interval=[${left},${right}); target=${target}`,metrics:{'Probes':probes}});r.emit('left, right, probes, decisions = 0, len(values), 0, []','Clarify sorted input, duplicates, and an absent-target result before coding.',state());while(left<right){const middle=Math.floor((left+right)/2);probes++;if(values[middle]<target){decisions.push([left,right,middle,'too small: discard through middle']);r.emit('decisions.append([left, right, middle, "too small: discard through middle"])','This value and every earlier value are too small; none can be the boundary.',state(middle));left=middle+1;}else{decisions.push([left,right,middle,'large enough: keep middle as boundary']);r.emit('decisions.append([left, right, middle, "large enough: keep middle as boundary"])','This value is a candidate; retain its boundary while discarding larger positions.',state(middle));right=middle;}}const found=left<values.length&&values[left]===target?left:-1,result={index:found,lower_bound:left,probes,decisions};r.emit('return {"index": found, "lower_bound": left, "probes": probes, "decisions": decisions}','Check equality at the boundary, then summarize why the interval always shrank.',{...state(),lanes:[...state().lanes,P.lane('First matching index / lower bound',[found,left])],finished:true,result});return r.steps;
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
    "fn": "search_insert",
    "title": "Search Insert Position",
    "difficulty": "Easy",
    "slug": "search-insert-position",
    "problem": "Return the first index whose value is >= target, or n if none exists. Input is sorted nondecreasing; duplicates extend the official contract.",
    "brute": "Scan left to right and return the first qualifying position.",
    "bruteCode": "def search_insert(nums, target):\n    # Scan left to right and return the first qualifying position.\n    for index, value in enumerate(nums):\n        if value >= target:\n            return index\n    return len(nums)",
    "bruteCost": "O(n) time and O(1) auxiliary space; scalar output may equal n.",
    "optimal": "Use a half-open interval and retain midpoint when it might be the first >= target.",
    "optimalCode": "def search_insert(nums, target):\n    # Use a half-open interval and retain midpoint when it might be the first >= target.\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary space, integer output. No list insertion is performed by this function.",
    "hints": [
      "Is the answer a value or an insertion boundary?",
      "Keep midpoint when its value is already large enough."
    ],
    "trace": [
      [
        "[1,2,2,5], target 2",
        "Retain qualifying midpoints",
        "Boundary 1"
      ],
      [
        "Target 6",
        "All values are too small",
        "Return n=4"
      ]
    ],
    "edges": "Empty returns 0, target before/after all values, and repeated equal values.",
    "follow": "Actually inserting into a contiguous list afterward can shift O(n) references; finding the position is only the search cost."
  },
  {
    "fn": "range_of",
    "title": "Find First and Last Position of Element in Sorted Array",
    "difficulty": "Medium",
    "slug": "find-first-and-last-position-of-element-in-sorted-array",
    "problem": "Return [first,last] target indices in sorted nondecreasing nums, or [-1,-1] if absent.",
    "brute": "Scan every position and retain the first/last matching index.",
    "bruteCode": "def range_of(nums, target):\n    # Scan every position and retain the first/last matching index.\n    first = last = -1\n    for index, value in enumerate(nums):\n        if value == target:\n            if first == -1:\n                first = index\n            last = index\n    return [first, last]",
    "bruteCost": "O(n) time, O(1) auxiliary space and constant-size output.",
    "optimal": "Find lower and upper boundaries separately; verify the lower boundary before converting upper to the last element index.",
    "optimalCode": "def range_of(nums, target):\n    # Find lower and upper boundaries separately; verify the lower boundary before converting upper to the last element index.\n    def boundary(strict):\n        lo, hi = 0, len(nums)\n        while lo < hi:\n            mid = lo + (hi - lo) // 2\n            if nums[mid] < target or (strict and nums[mid] == target):\n                lo = mid + 1\n            else:\n                hi = mid\n        return lo\n    first = boundary(False)\n    if first == len(nums) or nums[first] != target:\n        return [-1, -1]\n    return [first, boundary(True) - 1]",
    "optimalCost": "O(log(n+1)) total time for two searches, O(1) auxiliary working state, two-index output.",
    "hints": [
      "Which boundary is first >= target, and which is first > target?",
      "Absent values still have insertion positions, so verify equality."
    ],
    "trace": [
      [
        "[1,2,2,2,4], target 2",
        "Lower=1; upper=4",
        "[1,3]"
      ],
      [
        "Target 3",
        "Lower points at value 4",
        "[-1,-1]"
      ]
    ],
    "edges": "Empty, all equal, one match, target absent between values, and an upper boundary at n.",
    "follow": "The number of matches is upper-lower, not last-first."
  },
  {
    "fn": "rotated_find",
    "title": "Search in Rotated Sorted Array",
    "difficulty": "Medium",
    "slug": "search-in-rotated-sorted-array",
    "problem": "Search an ascending list of distinct integers rotated at an unknown pivot; return target index or -1, preserving input.",
    "brute": "Use an ordinary linear scan, ignoring the rotation.",
    "bruteCode": "def rotated_find(nums, target):\n    # Use an ordinary linear scan, ignoring the rotation.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) time, O(1) auxiliary state, scalar output.",
    "optimal": "At least one side of midpoint is sorted. Check whether target lies inside that sorted side before choosing the retained half.",
    "optimalCode": "def rotated_find(nums, target):\n    # At least one side of midpoint is sorted.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[lo] <= nums[mid]:\n            if nums[lo] <= target < nums[mid]:\n                hi = mid - 1\n            else:\n                lo = mid + 1\n        else:\n            if nums[mid] < target <= nums[hi]:\n                lo = mid + 1\n            else:\n                hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time and O(1) auxiliary state under the distinct-key rotated-sorted precondition.",
    "hints": [
      "Which half can be proved sorted on this iteration?",
      "A sorted half is useful only if the target lies within its endpoint values."
    ],
    "trace": [
      [
        "[4,5,6,7,0,1,2], target 0",
        "Left half is sorted but excludes 0",
        "Keep right half"
      ],
      [
        "Right interval [0,1,2]",
        "Narrow by ordinary comparisons",
        "Return 4"
      ]
    ],
    "edges": "No rotation, pivot at an endpoint, one value and absent target. Duplicates require additional reasoning and can degrade to linear time.",
    "follow": "Ordinary binary search cannot be applied blindly to the entire rotated sequence."
  },
  {
    "title": "Median of Two Sorted Arrays",
    "difficulty": "Hard",
    "slug": "median-of-two-sorted-arrays",
    "problem": "Return the median of two already sorted integer lists of lengths m and n. The median is the middle value, or the average of the two middle values for an even total. At least one input must contain a value.",
    "hints": [
      "Merging works, but it reads all values. Can you locate the middle boundary without building the merged row?",
      "Cut both lists into left and right parts. The left side needs half the values, and every left value must be at most every right value."
    ],
    "brute": "Merge the two sorted lists by repeatedly taking the smaller next value. Then read the middle of the combined list.",
    "bruteCode": "def median_brute(a, b):\n    if not a and not b:\n        raise ValueError(\"At least one list must be nonempty\")\n    merged = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            merged.append(a[i])\n            i += 1\n        else:\n            merged.append(b[j])\n            j += 1\n    while i < len(a):\n        merged.append(a[i])\n        i += 1\n    while j < len(b):\n        merged.append(b[j])\n        j += 1\n    middle = len(merged) // 2\n    if len(merged) % 2 == 1:\n        return merged[middle]\n    return (merged[middle - 1] + merged[middle]) / 2",
    "bruteCost": "O(m + n) time because each input value is copied once. O(m + n) auxiliary space for merged; the returned output is just one number.",
    "optimal": "Binary-search a cut in the shorter list. The other cut is fixed by the number of values needed on the left. A cut is valid when a_left ≤ b_right and b_left ≤ a_right; otherwise move the first cut toward the side that repairs the broken comparison.",
    "optimalCode": "def median(a, b):\n    if not a and not b:\n        raise ValueError(\"At least one list must be nonempty\")\n    if len(a) > len(b):\n        a, b = b, a          # Exchange names; no list copy.\n    m, n = len(a), len(b)\n    half = (m + n + 1) // 2\n    left, right = 0, m       # m + 1 possible cuts in a.\n    while left <= right:\n        cut_a = (left + right) // 2\n        cut_b = half - cut_a\n        a_left = a[cut_a - 1] if cut_a else float(\"-inf\")\n        a_right = a[cut_a] if cut_a < m else float(\"inf\")\n        b_left = b[cut_b - 1] if cut_b else float(\"-inf\")\n        b_right = b[cut_b] if cut_b < n else float(\"inf\")\n        if a_left <= b_right and b_left <= a_right:\n            if (m + n) % 2 == 1:\n                return max(a_left, b_left)\n            return (max(a_left, b_left) + min(a_right, b_right)) / 2\n        if a_left > b_right:\n            right = cut_a - 1\n        else:\n            left = cut_a + 1\n    raise ValueError(\"Inputs must satisfy the sorted-list contract\")",
    "optimalCost": "O(1 + log(min(m, n) + 1)) time and O(1) auxiliary space: search the shorter list’s cut positions using a fixed number of variables. This includes the constant-time case where one list is empty.",
    "trace": [
      [
        "a = [1, 6], b = [2, 3, 8]",
        "need 3 values on the left",
        "half = 3"
      ],
      [
        "cut_a = 1, cut_b = 2",
        "left edges: 1 and 3",
        "right edges: 6 and 8"
      ],
      [
        "Check the cut",
        "1 ≤ 8 and 3 ≤ 6",
        "valid partition"
      ],
      [
        "Total length 5 is odd",
        "largest left value is 3",
        "return 3"
      ]
    ],
    "picture": "a: [ 1 | 6 ]\nb: [ 2, 3 | 8 ]\n\nleft side: 1, 2, 3    right side: 6, 8\n3 values on the left; all are ≤ every right value.",
    "extra": "A partition is a split into parts. The values −∞ and +∞ are sentinels: stand-in boundary values when a side is empty. In Python, max returns the largest value and min the smallest; “x if condition else y” chooses one of two values.",
    "edges": "One input may be empty. Duplicates and negative values are fine. Both empty raises ValueError; sorted input is a precondition, and the function does not scan to validate it.",
    "follow": "Can the merge approach save memory? Yes: keep only the last two values while merging up to the middle. That gives O(m + n) worst-case time and O(1) auxiliary space, but does not reach logarithmic time.",
    "fn": "median",
    "bruteFn": "median_brute"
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
    "Search Insert Position",
    "Easy",
    "search-insert-position",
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
    "Find First and Last Position of Element in Sorted Array",
    "Medium",
    "find-first-and-last-position-of-element-in-sorted-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Search in Rotated Sorted Array",
    "Medium",
    "search-in-rotated-sorted-array",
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
    "Median of Two Sorted Arrays",
    "Hard",
    "median-of-two-sorted-arrays",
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
    "question": "Which statement explains a decision?",
    "options": [
      "Everything through mid is too small",
      "I type left equals mid plus one",
      "The loop runs again"
    ],
    "correct": 0,
    "why": "The first statement supplies the reason, not just the syntax."
  },
  {
    "question": "Does lower_bound guarantee equality?",
    "options": [
      "Always",
      "No",
      "Only for duplicates"
    ],
    "correct": 1,
    "why": "It finds the first large-enough value; absence is possible."
  },
  {
    "question": "What is the best response to uncertainty?",
    "options": [
      "Hide it",
      "Recite more syntax",
      "State it and try a counterexample"
    ],
    "correct": 2,
    "why": "A named uncertainty can be inspected and resolved."
  },
  {
    "question": "Why keep middle when it is large enough?",
    "options": [
      "It may be the first valid boundary",
      "To avoid termination",
      "Because values are distinct"
    ],
    "correct": 0,
    "why": "Discarding it could lose the answer."
  },
  {
    "question": "What does empty input return?",
    "options": [
      "An index0 match",
      "Boundary0 and index-1",
      "An exception"
    ],
    "correct": 1,
    "why": "No element exists to pass the final equality check."
  }
];
  const modes={
  "trace": {
    "label": "State the invariant of a lower-bound search",
    "fields": [
      "values",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Explain duplicate boundaries",
    "mode": "trace",
    "values": {
      "values": "1,3,3,3,8,12",
      "target": "3"
    }
  },
  {
    "label": "Absent between values",
    "mode": "trace",
    "values": {
      "values": "1,3,3,3,8,12",
      "target": "5"
    }
  },
  {
    "label": "Larger than all values",
    "mode": "trace",
    "values": {
      "values": "1,3,3,3,8,12",
      "target": "99"
    }
  },
  {
    "label": "Empty candidates",
    "mode": "trace",
    "values": {
      "values": "[]",
      "target": "3"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-99,99))];}
  window.ThinkingAloudLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"explain_search"};
  function boot(){K.mount({id:"thinking-aloud",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-99,99)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
