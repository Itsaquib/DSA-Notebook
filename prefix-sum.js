/* Prefix sum: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def range_sums(values, queries):",
    "    # Valid half-open [left,right) ranges; empty ranges are allowed.",
    "    prefix = [0]",
    "    for value in values:",
    "        prefix.append(prefix[-1] + value)",
    "    answers = []",
    "    for left, right in queries:",
    "        answers.append(prefix[right] - prefix[left])",
    "    return {\"prefix\": prefix, \"answers\": answers}"
  ]
};
  function validate(a,q){K.validateNumbers(a,{limit:16,min:-99,max:99});F.field('queries',()=>F.ranges(q,a.length));}

function record(mode,values,queries){validate(values,queries);const r=P.recorder(codes,mode),prefix=[0],answers=[];const state=(indices=[])=>({lanes:[P.lane('Input values',values),P.lane('Exclusive prefix totals · prefix[0]=0',prefix,indices),P.lane('Range sums',answers)]});r.emit('prefix = [0]','The empty prefix has sum zero.',state());for(const value of values){prefix.push(prefix.at(-1)+value);r.emit('prefix.append(prefix[-1] + value)','Add one value to the preceding prefix total.',state([prefix.length-1]));}for(const[left,right]of queries){answers.push(prefix[right]-prefix[left]);r.emit('answers.append(prefix[right] - prefix[left])',`Sum [${left},${right}) = ${prefix[right]} - ${prefix[left]}.`,state([left,right]));}r.emit('return {"prefix": prefix, "answers": answers}','Every query uses two stored totals.',{...state(),finished:true,result:{prefix,answers}});return r.steps;
}
  const solutions=[
  {
    "fn": "immutable_sums",
    "title": "Range Sum Query - Immutable",
    "difficulty": "Easy",
    "slug": "range-sum-query-immutable",
    "problem": "Answer inclusive index queries [left,right] on an unchanged integer array; return a list of sums.",
    "brute": "Resum each requested slice.",
    "bruteCode": "def immutable_sums(nums, queries):\n    return [sum(nums[left:right+1]) for left,right in queries]",
    "bruteCost": "O(qn) worst-case time; O(n) temporary slice and O(q) answers.",
    "optimal": "Build a prefix array once; subtract prefix[left] from prefix[right+1]. Static queries need no update tree.",
    "optimalCode": "def immutable_sums(nums, queries):\n    prefix = [0]\n    for value in nums:\n        prefix.append(prefix[-1] + value)\n    return [prefix[right+1] - prefix[left] for left,right in queries]",
    "optimalCost": "O(n+q) time, O(n) prefix storage plus O(q) answers. Prefix array length n+1 includes the empty prefix.",
    "hints": [
      "Resum each requested slice.",
      "Build a prefix array once; subtract prefix[left] from prefix[right+1]. Static queries need no update tree."
    ],
    "trace": [
      [
        "[-2,0,3,-5,2,-1], query [0,2]",
        "prefix[3]-prefix[0]",
        "1"
      ],
      [
        "query [2,5]",
        "prefix[6]-prefix[2]",
        "-1"
      ]
    ],
    "edges": "Inclusive external bounds differ from the half-open main lab; negative numbers and single-element queries work.",
    "follow": "Point updates invalidate a suffix of prefix sums; a segment or Fenwick tree handles them efficiently."
  },
  {
    "fn": "pivot_index",
    "title": "Find Pivot Index",
    "difficulty": "Easy",
    "slug": "find-pivot-index",
    "problem": "Return the leftmost position whose strictly-left sum equals its strictly-right sum, or -1.",
    "brute": "Sum both slices independently for every candidate.",
    "bruteCode": "def pivot_index(nums):\n    for i in range(len(nums)):\n        if sum(nums[:i]) == sum(nums[i+1:]):\n            return i\n    return -1",
    "bruteCost": "O(n²) time and O(n) temporary slicing storage.",
    "optimal": "Keep total and running left sum; right equals total-left-current.",
    "optimalCode": "def pivot_index(nums):\n    total, left = sum(nums), 0\n    for i,value in enumerate(nums):\n        if left == total - left - value:\n            return i\n        left += value\n    return -1",
    "optimalCost": "O(n) time and O(1) auxiliary state; input preserved.",
    "hints": [
      "Sum both slices independently for every candidate.",
      "Keep total and running left sum; right equals total-left-current."
    ],
    "trace": [
      [
        "[1,7,3,6,5,6]",
        "At index 3, left=11 and right=11",
        "return 3"
      ],
      [
        "[2,1,-1]",
        "Empty left sum equals 0",
        "return 0"
      ]
    ],
    "edges": "Empty list, negatives, one value, multiple pivots; return the first.",
    "follow": "An update/query workload justifies range structures; a one-pass static task usually does not."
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
    "title": "Product of Array Except Self",
    "difficulty": "Medium",
    "slug": "product-of-array-except-self",
    "problem": "For each index, return the product of all other elements without division. Use the empty-product convention 1, so [] returns [] and a singleton returns [1].",
    "hints": [
      "For index i, split the other elements into a left part and a right part.",
      "Reuse the output list to store left products first."
    ],
    "brute": "For each output index, multiply every other input value. This works with zeros and needs no division.",
    "bruteCode": "def product_except_self(nums):\n    answer = []\n    for i in range(len(nums)):\n        product = 1\n        for j in range(len(nums)):\n            if i != j:\n                product *= nums[j]\n        answer.append(product)\n    return answer",
    "bruteCost": "O(n²) time, O(1) auxiliary space excluding O(n) output. Arithmetic is counted in the fixed-size-value model.",
    "optimal": "A prefix is the part before a position; a suffix is the part after it. First store left products in the output, then multiply by a running right product while walking backward.",
    "optimalCode": "def product_except_self(nums):\n    answer = [1] * len(nums)\n    prefix = 1\n    for i in range(len(nums)):\n        answer[i] = prefix  # Product strictly before i.\n        prefix *= nums[i]\n    suffix = 1\n    for i in range(len(nums) - 1, -1, -1):\n        answer[i] *= suffix\n        suffix *= nums[i]\n    return answer",
    "optimalCost": "O(n) time, O(1) auxiliary space excluding O(n) returned output; peak extra storage including output is O(n). Two full scans avoid repeated products; large Python integers add digit-dependent costs.",
    "trace": [
      [
        "[1,2,3,4]",
        "left products before each position",
        "[1,1,2,6]"
      ],
      [
        "walk backward",
        "multiply by right products 1,4,12,24",
        "[24,12,8,6]"
      ]
    ],
    "edges": "One zero leaves only its own output possibly nonzero; two zeros give all zeros. Negative inputs work; no division is needed.",
    "follow": "What if division were allowed? You would still need careful zero handling; explain why this method avoids it entirely.",
    "fn": "product_except_self"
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
    "follow": "Why is sorting all prefixes first and forgetting their original index sides incorrect?"
  }
];
  const practice=[
  [
    "Range Sum Query - Immutable",
    "Easy",
    "range-sum-query-immutable",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find Pivot Index",
    "Easy",
    "find-pivot-index",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Running Sum of 1d Array",
    "Easy",
    "running-sum-of-1d-array",
    "Build inclusive running sums and compare boundary conventions"
  ],
  [
    "Find the Highest Altitude",
    "Easy",
    "find-the-highest-altitude",
    "The empty prefix is a real starting altitude"
  ],
  [
    "Subarray Sum Equals K",
    "Medium",
    "subarray-sum-equals-k",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Product of Array Except Self",
    "Medium",
    "product-of-array-except-self",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Subarray Sums Divisible by K",
    "Medium",
    "subarray-sums-divisible-by-k",
    "Count prior normalized prefix remainders"
  ],
  [
    "Continuous Subarray Sum",
    "Medium",
    "continuous-subarray-sum",
    "Preserve earliest remainder positions and minimum length"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Max Sum of Rectangle No Larger Than K",
    "Hard",
    "max-sum-of-rectangle-no-larger-than-k",
    "Compress one dimension and search ordered prefix totals"
  ]
];
  const quiz=[
  {
    "question": "What is sum [1,3) in [3,-2,5,1]?",
    "options": [
      "3",
      "6",
      "4"
    ],
    "correct": 0,
    "why": "The values are -2 and 5; subtract prefix[1] from prefix[3]."
  },
  {
    "question": "Why keep prefix[0]?",
    "options": [
      "It duplicates the first value",
      "It represents the empty prefix",
      "It stores N"
    ],
    "correct": 1,
    "why": "Ranges starting at zero need the same subtraction formula."
  },
  {
    "question": "Do negative values break subtraction?",
    "options": [
      "Yes",
      "Only for empty ranges",
      "No"
    ],
    "correct": 2,
    "why": "Cancellation is an algebraic identity."
  },
  {
    "question": "Can range minimum use prefix subtraction?",
    "options": [
      "No",
      "Yes",
      "Only with positive values"
    ],
    "correct": 0,
    "why": "Minimum has no subtraction inverse."
  },
  {
    "question": "How much work per static query?",
    "options": [
      "O(range length)",
      "O(1) arithmetic operations",
      "O(log N)"
    ],
    "correct": 1,
    "why": "The two boundary totals are already stored."
  }
];
  const modes={
  "trace": {
    "label": "Exclusive prefixes and range sums",
    "fields": [
      "values",
      "queries"
    ]
  }
};
  const samples=[
  {
    "label": "Signed sums and empty range",
    "mode": "trace",
    "values": {
      "values": "3,-2,5,1",
      "queries": "[[0, 4], [1, 3], [2, 2]]"
    }
  },
  {
    "label": "No values",
    "mode": "trace",
    "values": {
      "values": "[]",
      "queries": "[[0, 0]]"
    }
  },
  {
    "label": "No queries",
    "mode": "trace",
    "values": {
      "values": "3,-2,5,1",
      "queries": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('queries',P.json)];}
  window.PrefixSumLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"range_sums"};
  function boot(){K.mount({id:"prefix-sum",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('queries',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
