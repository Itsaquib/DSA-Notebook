/* Sparse table: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def static_minimum(values, queries):",
    "    # Immutable values; nonempty half-open valid ranges. min is idempotent.",
    "    n = len(values)",
    "    logs = [0] * (n + 1)",
    "    for length in range(2, n + 1):",
    "        logs[length] = logs[length // 2] + 1",
    "    table = [list(values)] if n else []",
    "    power = 1",
    "    while 2 * power <= n:",
    "        previous = table[-1]",
    "        table.append([min(previous[i], previous[i + power]) for i in range(n - 2 * power + 1)])",
    "        power *= 2",
    "    answers = []",
    "    for left, right in queries:",
    "        level = logs[right - left]",
    "        width = 1 << level",
    "        answers.append(min(table[level][left], table[level][right - width]))",
    "    return {\"table\": table, \"answers\": answers, \"logs\": logs}"
  ]
};
  function validate(a,q){K.validateNumbers(a,{limit:16,min:-99,max:99});F.field('queries',()=>F.ranges(q,a.length,true));}

function record(mode,values,queries){validate(values,queries);const n=values.length,logs=Array(n+1).fill(0),table=n?[values.slice()]:[],answers=[],r=P.recorder(codes,mode);let power=1;
 const state=(checking=[],changing=[])=>({matrix:P.matrix('Minimum of each power-of-two block · None means no full block',table.map(row=>Array.from({length:n},(_,i)=>i<row.length?row[i]:null)),table.map((_,j)=>'2^'+j),values.map((_,i)=>i),checking,changing),lanes:[P.lane('Original values',values),P.lane('Range minima',answers)]});
 r.emit('table = [list(values)] if n else []','Level zero stores length-one ranges.',state());for(let length=2;length<=n;length++)logs[length]=logs[Math.floor(length/2)]+1;while(2*power<=n){const previous=table.at(-1),row=Array.from({length:n-2*power+1},(_,i)=>Math.min(previous[i],previous[i+power]));table.push(row);r.emit('table.append([min(previous[i], previous[i + power]) for i in range(n - 2 * power + 1)])','Combine two adjacent half blocks; unused trailing starts have no block.',state([],row.map((_,i)=>[table.length-1,i])));power*=2;}for(const[left,right]of queries){const level=logs[right-left],width=2**level;answers.push(Math.min(table[level][left],table[level][right-width]));r.emit('answers.append(min(table[level][left], table[level][right - width]))',`Cover [${left},${right}) with two length-${width} blocks; overlapping minima are safe.`,state([[level,left],[level,right-width]]));}r.emit('return {"table": table, "answers": answers, "logs": logs}','Static preprocessing gives constant-time idempotent range queries.',{...state(),finished:true,result:{table,answers,logs}});return r.steps;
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
    "optimal": "Contrast with static idempotent queries: sums use invertibility or a mutable structure rather than overlapping sparse-table blocks. Build a prefix array once; subtract prefix[left] from prefix[right+1]. Static queries need no update tree.",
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
    "optimal": "Contrast with static idempotent queries: sums use invertibility or a mutable structure rather than overlapping sparse-table blocks. Keep total and running left sum; right equals total-left-current.",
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
    "slug": "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit",
    "title": "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit",
    "difficulty": "Medium",
    "fn": "bounded_difference",
    "problem": "Return the longest contiguous subarray whose maximum minus minimum is at most a nonnegative limit. Empty input returns0.",
    "brute": "Enumerate all windows and compute their extrema directly.",
    "bruteCode": "def bounded_difference(nums,limit):\n    return max((j-i for i in range(len(nums)) for j in range(i+1,len(nums)+1) if max(nums[i:j])-min(nums[i:j])<=limit),default=0)",
    "bruteCost": "O(N³) scan/copy work and O(N) peak temporary slices.",
    "optimal": "Precompute sparse min/max tables, then binary-search the farthest valid end for each start. Range validity is monotone as the end grows.",
    "optimalCode": "def bounded_difference(nums,limit):\n    n=len(nums)\n    if not n:return 0\n    low,high=[list(nums)],[list(nums)];power=1\n    while 2*power<=n:\n        low.append([min(low[-1][i],low[-1][i+power]) for i in range(n-2*power+1)])\n        high.append([max(high[-1][i],high[-1][i+power]) for i in range(n-2*power+1)])\n        power*=2\n    best=0\n    for start in range(n):\n        left,right=start+1,n\n        while left<right:\n            end=(left+right+1)//2;level=(end-start).bit_length()-1;width=1<<level\n            maximum=max(high[level][start],high[level][end-width])\n            minimum=min(low[level][start],low[level][end-width])\n            if maximum-minimum<=limit:left=end\n            else:right=end-1\n        best=max(best,left-start)\n    return best",
    "optimalCost": "O(N log(N+1)) preprocessing and end-search time; O(N log(N+1)) retained tables and O(1) scalar output. The monotonic-deque lesson provides a linear alternative.",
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
    "follow": "Compare this static-query reuse with a linear two-deque solution."
  },
  {
    "fn": "mutable_sums",
    "title": "Range Sum Query - Mutable",
    "difficulty": "Medium",
    "slug": "range-sum-query-mutable",
    "problem": "Process (set,index,value) and (sum,left,right) requests; sums use inclusive bounds and updates assign values. Return only query sums and preserve the input.",
    "brute": "Copy the array and scan each requested range.",
    "bruteCode": "def mutable_sums(nums, commands):\n    values, answer = list(nums), []\n    for op,a,b in commands:\n        if op == \"set\":\n            values[a] = b\n        else:\n            answer.append(sum(values[a:b+1]))\n    return answer",
    "bruteCost": "O(n+qn) worst-case time, O(n) copy plus O(q) answers; slices may add O(n) peak temporary storage.",
    "optimal": "Contrast with static idempotent queries: sums use invertibility or a mutable structure rather than overlapping sparse-table blocks. Use a padded iterative sum tree; repair ancestors after an assignment and consume disjoint query blocks.",
    "optimalCode": "def mutable_sums(nums, commands):\n    size = 1\n    while size < len(nums):\n        size *= 2\n    tree = [0] * (2*size)\n    tree[size:size+len(nums)] = nums\n    for p in range(size-1,0,-1):\n        tree[p] = tree[2*p] + tree[2*p+1]\n    answer = []\n    for op,a,b in commands:\n        if op == \"set\":\n            p = size+a\n            tree[p] = b\n            p //= 2\n            while p:\n                tree[p] = tree[2*p] + tree[2*p+1]\n                p //= 2\n        else:\n            left,right,total = size+a,size+b+1,0\n            while left < right:\n                if left % 2:\n                    total += tree[left]\n                    left += 1\n                if right % 2:\n                    right -= 1\n                    total += tree[right]\n                left //= 2\n                right //= 2\n            answer.append(total)\n    return answer",
    "optimalCost": "O(n+q log(n+1)) time and O(n) tree storage plus query output. Nonempty valid query/update indices are required.",
    "hints": [
      "Copy the array and scan each requested range.",
      "Use a padded iterative sum tree; repair ancestors after an assignment and consume disjoint query blocks."
    ],
    "trace": [
      [
        "[1,3,5], sum 0 2",
        "Disjoint blocks cover all three leaves",
        "9"
      ],
      [
        "set 1 2; sum 0 2",
        "Repair only index 1 ancestors",
        "8"
      ]
    ],
    "edges": "One element, negatives, repeated assignments, non-power-of-two lengths; convert inclusive right to right+1.",
    "follow": "Lazy propagation is needed for efficient range updates; a point-update tree does not provide them automatically."
  },
  {
    "title": "Largest Rectangle in Histogram",
    "difficulty": "Hard",
    "slug": "largest-rectangle-in-histogram",
    "problem": "Given nonnegative bar heights of width 1, return the maximum rectangular area under consecutive bars. Empty input returns 0.",
    "hints": [
      "A rectangle’s height is limited by the shortest bar in its interval.",
      "Keep unresolved bars ordered by height; a lower bar settles earlier heights."
    ],
    "brute": "For every left endpoint, extend right while maintaining the minimum height seen. Check that minimum times interval width.",
    "bruteCode": "def largest_rectangle(heights):\n    best = 0\n    for left in range(len(heights)):\n        minimum = heights[left]\n        for right in range(left, len(heights)):\n            minimum = min(minimum, heights[right])\n            best = max(best, minimum * (right - left + 1))\n    return best",
    "bruteCost": "O(n²) time, O(1) auxiliary state, and scalar output. There are n(n+1)/2 intervals, with constant work per extension.",
    "optimal": "A monotonic stack keeps indexes whose heights are strictly increasing. At a lower or equal height, pop settled bars and measure their widths using the new top as the left boundary; a final -1 sentinel flushes all remaining nonnegative heights.",
    "optimalCode": "def largest_rectangle(heights):\n    stack = []\n    best = 0\n    for right in range(len(heights) + 1):\n        current = heights[right] if right < len(heights) else -1\n        while stack and heights[stack[-1]] >= current:\n            height = heights[stack.pop()]\n            left = stack[-1] if stack else -1\n            width = right - left - 1\n            best = max(best, height * width)\n        if right < len(heights):\n            stack.append(right)\n    return best",
    "optimalCost": "O(n) worst-case total time and O(n) auxiliary indexes, with scalar output. Every index is pushed once and popped once; an individual loop iteration can still pop many indexes.",
    "trace": [
      [
        "[2,1,5,6,2,3]",
        "at right=4, height drops to 2",
        "pop height 6: width 1, area 6"
      ],
      [
        "pop height 5",
        "left boundary index 1, right boundary 4",
        "width 2, area 10"
      ],
      [
        "finish with sentinel",
        "settle remaining bars",
        "best area 10"
      ]
    ],
    "edges": "All equal, all zero, increasing, decreasing, empty, and one-bar inputs work. The >= rule removes older equal heights while allowing the newer index to inherit the earlier usable left boundary.",
    "follow": "This ordered-stack technique returns in the monotonic-stack lesson. Explain the boundary invariant and each index’s lifetime before calling the nested loops quadratic.",
    "fn": "largest_rectangle"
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
    "Invertible sums use prefixes rather than overlapping minima"
  ],
  [
    "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit",
    "Medium",
    "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Range Sum Query - Mutable",
    "Medium",
    "range-sum-query-mutable",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Corporate Flight Bookings",
    "Medium",
    "corporate-flight-bookings",
    "Offline additive updates use differences"
  ],
  [
    "Sum of Subarray Minimums",
    "Medium",
    "sum-of-subarray-minimums",
    "Compare repeated RMQ with linear boundary contribution counting"
  ],
  [
    "Maximum Subarray Min-Product",
    "Medium",
    "maximum-sum-min-product",
    "Combine sum prefixes and minimum boundaries"
  ],
  [
    "Largest Rectangle in Histogram",
    "Hard",
    "largest-rectangle-in-histogram",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximal Rectangle",
    "Hard",
    "maximal-rectangle",
    "Histogram reductions offer another static-boundary comparison"
  ]
];
  const quiz=[
  {
    "question": "Why can the two query blocks overlap?",
    "options": [
      "min is idempotent",
      "Every query has power-of-two length",
      "All values are positive"
    ],
    "correct": 0,
    "why": "min(x,x)=x, so duplicated coverage changes nothing."
  },
  {
    "question": "Can the same formula compute sum?",
    "options": [
      "Always",
      "No, overlap double-counts",
      "Only for negative values"
    ],
    "correct": 1,
    "why": "Addition is not idempotent."
  },
  {
    "question": "What does None in the visual table mean?",
    "options": [
      "A missing source number",
      "Positive infinity input",
      "No full block starts there"
    ],
    "correct": 2,
    "why": "Compact table rows omit incomplete trailing blocks."
  },
  {
    "question": "Are empty minimum queries accepted?",
    "options": [
      "No",
      "Yes, returning zero",
      "Only in an empty array"
    ],
    "correct": 0,
    "why": "Minimum of an empty interval is outside this contract."
  },
  {
    "question": "What is one preprocessed query cost?",
    "options": [
      "O(log N) block scan",
      "O(1) aggregate work",
      "O(N)"
    ],
    "correct": 1,
    "why": "Two blocks and one log lookup suffice."
  }
];
  const modes={
  "trace": {
    "label": "Static range minimum by two overlapping blocks",
    "fields": [
      "values",
      "queries"
    ]
  }
};
  const samples=[
  {
    "label": "Overlapping query blocks",
    "mode": "trace",
    "values": {
      "values": "7,2,5,1,6,3",
      "queries": "[[0, 6], [1, 4], [2, 3]]"
    }
  },
  {
    "label": "One value",
    "mode": "trace",
    "values": {
      "values": "-3",
      "queries": "[[0, 1]]"
    }
  },
  {
    "label": "No values or queries",
    "mode": "trace",
    "values": {
      "values": "[]",
      "queries": "[]"
    }
  },
  {
    "label": "Duplicate minima",
    "mode": "trace",
    "values": {
      "values": "2,1,1,3",
      "queries": "[[0, 4], [1, 3]]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('queries',P.json)];}
  window.SparseTableLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"static_minimum"};
  function boot(){K.mount({id:"sparse-table",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('queries',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
