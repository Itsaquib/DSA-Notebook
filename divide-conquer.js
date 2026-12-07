/* Divide and conquer: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "crossing": [
    "def maximum_subarray(values):",
    "    # Return sum and half-open [start,end); empty input has no nonempty answer.",
    "    calls, scans = 0, 0",
    "    def choose(options):",
    "        return max(options, key=lambda p: (p[0], -p[1], -p[2]))",
    "    def solve(lo, hi):",
    "        nonlocal calls, scans",
    "        calls += 1",
    "        if hi - lo == 1:",
    "            return (values[lo], lo, hi)",
    "        mid = (lo + hi) // 2",
    "        left = solve(lo, mid)",
    "        right = solve(mid, hi)",
    "        total, suffix = 0, None",
    "        for i in range(mid - 1, lo - 1, -1):",
    "            total += values[i]",
    "            scans += 1",
    "            suffix = choose([p for p in (suffix, (total, i, mid)) if p is not None])",
    "        total, prefix = 0, None",
    "        for j in range(mid, hi):",
    "            total += values[j]",
    "            scans += 1",
    "            prefix = choose([p for p in (prefix, (total, mid, j + 1)) if p is not None])",
    "        cross = (suffix[0] + prefix[0], suffix[1], prefix[2])",
    "        answer = choose([left, right, cross])",
    "        return answer",
    "    best = solve(0, len(values)) if values else None",
    "    return {\"sum\": best[0] if best else None, \"start\": best[1] if best else None,",
    "            \"end\": best[2] if best else None, \"calls\": calls, \"scans\": scans}"
  ]
};
  function record(mode,values){K.validateNumbers(values,{limit:16,min:-99,max:99});const t=A.trace(codes,mode,null,'Divide, solve, combine'),stack=[];let calls=0,scans=0;
    const choose=items=>items.filter(Boolean).sort((a,b)=>b[0]-a[0]||a[1]-b[1]||a[2]-b[2])[0];
    const emit=(line,caption,lo=0,hi=0,index=null,extra={})=>t.emit(line,caption,{values,stack,calls,scans,lanes:[A.lane('Original values · active half-open range',values,index===null?Array.from({length:hi-lo},(_,i)=>lo+i):[index]),A.lane('Active recursive ranges · [lo,hi)',stack.map(p=>`[${p[0]},${p[1]})`))],metrics:{'Recursive calls':calls,'Crossing additions':scans},...extra});
    function solve(lo,hi){calls++;stack.push([lo,hi]);emit('calls += 1',`Solve [${lo},${hi}); the input is never sliced.`,lo,hi);if(hi-lo===1){const leaf=[values[lo],lo,hi];emit('return (values[lo], lo, hi)','One element is the best nonempty subarray of this range.',lo,hi);stack.pop();return leaf;}const mid=Math.floor((lo+hi)/2),left=solve(lo,mid),right=solve(mid,hi);let total=0,suffix=null,prefix=null;for(let i=mid-1;i>=lo;i--){total+=values[i];scans++;suffix=choose([suffix,[total,i,mid]]);emit('suffix = choose([p for p in (suffix, (total, i, mid)) if p is not None])',`Scan left suffix ending at split ${mid}; best sum ${suffix[0]}.`,lo,hi,i);}total=0;for(let j=mid;j<hi;j++){total+=values[j];scans++;prefix=choose([prefix,[total,mid,j+1]]);emit('prefix = choose([p for p in (prefix, (total, mid, j + 1)) if p is not None])',`Scan right prefix beginning at split ${mid}; best sum ${prefix[0]}.`,lo,hi,j);}const cross=[suffix[0]+prefix[0],suffix[1],prefix[2]],answer=choose([left,right,cross]);emit('answer = choose([left, right, cross])',`Compare left ${left[0]}, right ${right[0]}, crossing ${cross[0]}; choose ${answer[0]}.`,lo,hi,null,{lanes:[A.lane('Values',values),A.lane('Candidates · sum,start,end',[left,right,cross]),A.lane('Chosen · sum,start,end',[answer]),A.lane('Active ranges',stack)]});stack.pop();return answer;}
    const best=values.length?solve(0,values.length):null,result={sum:best?.[0]??null,start:best?.[1]??null,end:best?.[2]??null,calls,scans};emit('return {"sum": best[0] if best else None, "start": best[1] if best else None,','Return the best nonempty interval; ties choose smaller start, then smaller end.',0,0,null,{finished:true,result,lanes:[A.lane('Original values',values,[],[],best?Array.from({length:best[2]-best[1]},(_,i)=>best[1]+i):[]),A.lane('Answer · sum,start,end',[result.sum,result.start,result.end])]});return t.steps;
  }
  const solutions=[
  {
    "fn": "majority",
    "title": "Majority Element",
    "difficulty": "Easy",
    "slug": "majority-element",
    "problem": "A nonempty integer array is guaranteed to contain a value occurring more than floor(n/2) times. Return that majority value; preserve input.",
    "brute": "Sort a copy and return the middle item: a strict majority must cover the middle sorted position.",
    "bruteCode": "def majority(values):\n    # The majority guarantee, not sorting alone, justifies the middle item.\n    if not values:\n        raise ValueError(\"nonempty majority input required\")\n    return sorted(values)[len(values) // 2]",
    "bruteCost": "O(n log n) time, O(n) auxiliary sorted copy/workspace; scalar output. Deterministic last-pivot Quicksort can make this baseline quadratic instead.",
    "optimal": "Cancel unequal votes using Boyer-Moore. A strict majority cannot be entirely canceled by all other values, so the surviving candidate is the answer.",
    "optimalCode": "def majority(values):\n    # Valid only with the stated strict-majority guarantee.\n    if not values:\n        raise ValueError(\"nonempty majority input required\")\n    candidate, balance = None, 0\n    for value in values:\n        if balance == 0:\n            candidate = value\n        balance += 1 if value == candidate else -1\n    return candidate",
    "optimalCost": "O(n) time, O(1) auxiliary state and scalar output.",
    "hints": [
      "Does a majority occupy the middle of sorted order?",
      "Pairing a majority vote with a different vote cannot eliminate all majority votes."
    ],
    "trace": [
      [
        "[2,2,1,1,1,2,2]",
        "Cancel unequal votes",
        "Candidate may change during the scan"
      ],
      [
        "Strict majority remains",
        "Four copies of 2 out of seven",
        "2"
      ]
    ],
    "edges": "Singleton, all equal, negatives. Input without a guaranteed majority needs a second validation pass.",
    "follow": "If only a plurality is promised, cancellation alone cannot identify the most frequent value."
  },
  {
    "fn": "tree_depth",
    "title": "Maximum Depth of Binary Tree",
    "difficulty": "Easy",
    "slug": "maximum-depth-of-binary-tree",
    "problem": "Return the number of nodes on the longest root-to-leaf path. Empty depth is zero; preserve all links.",
    "brute": "Carry a copied root-to-current value path for each pending node, then retain the largest path length.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_depth(root):\n    # Retaining full path copies does more work than computing a length needs.\n    if root is None:\n        return 0\n    stack, best = [(root, [])], 0\n    while stack:\n        node, path = stack.pop()\n        path = path + [node.val]\n        best = max(best, len(path))\n        if node.left is not None:\n            stack.append((node.left, path))\n        if node.right is not None:\n            stack.append((node.right, path))\n    return best",
    "bruteCost": "O(nh) time upper bound due to path copies; O(nh) auxiliary upper bound for pending copied paths, with tighter storage depending on shape; scalar output.",
    "optimal": "Compute one plus the larger child height. Each child result is just a number; no root-to-node path list is needed.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_depth(root):\n    # The empty-child base case makes a leaf height exactly one.\n    if root is None:\n        return 0\n    return 1 + max(tree_depth(root.left), tree_depth(root.right))",
    "optimalCost": "O(n) time, O(h+1) recursive state and scalar output. Very deep trees may need an explicit stack to avoid Python recursion limits.",
    "hints": [
      "Does the answer need path values or only a path length?",
      "What height should a missing child contribute?"
    ],
    "trace": [
      [
        "[3,9,20,null,null,15,7]",
        "Leaves 9,15,7 have height 1",
        "Node 20 has height 2"
      ],
      [
        "Root height",
        "1+max(1,2)",
        "3"
      ]
    ],
    "edges": "Empty depth zero, singleton one, all-left/all-right chains, duplicates unrelated to depth.",
    "follow": "State whether depth counts nodes or edges; this helper follows the official node-count convention."
  },
  {
    "title": "Maximum Subarray",
    "difficulty": "Medium",
    "slug": "maximum-subarray",
    "fn": "max_subarray",
    "problem": "Return the largest sum of a nonempty contiguous subarray of a nonempty integer list. This worked solution returns the sum; the lab also returns deterministic interval bounds.",
    "hints": [
      "Enumerate each start and extend its running sum for a baseline.",
      "Any best interval is entirely left, entirely right, or crosses the split."
    ],
    "brute": "Try every start/end with an incrementally extended running sum.",
    "bruteCode": "def max_subarray(nums):\n    best = nums[0]\n    for i in range(len(nums)):\n        total = 0\n        for j in range(i, len(nums)):\n            total += nums[j]\n            best = max(best, total)\n    return best",
    "bruteCost": "O(N²) time, O(1) auxiliary, scalar output.",
    "optimal": "Divide the interval, solve both halves, and scan the best suffix/prefix to build the crossing answer. Use indices so no input slices are allocated.",
    "optimalCode": "def maximum_subarray(values):\n    # Return sum and half-open [start,end); empty input has no nonempty answer.\n    calls, scans = 0, 0\n    def choose(options):\n        return max(options, key=lambda p: (p[0], -p[1], -p[2]))\n    def solve(lo, hi):\n        nonlocal calls, scans\n        calls += 1\n        if hi - lo == 1:\n            return (values[lo], lo, hi)\n        mid = (lo + hi) // 2\n        left = solve(lo, mid)\n        right = solve(mid, hi)\n        total, suffix = 0, None\n        for i in range(mid - 1, lo - 1, -1):\n            total += values[i]\n            scans += 1\n            suffix = choose([p for p in (suffix, (total, i, mid)) if p is not None])\n        total, prefix = 0, None\n        for j in range(mid, hi):\n            total += values[j]\n            scans += 1\n            prefix = choose([p for p in (prefix, (total, mid, j + 1)) if p is not None])\n        cross = (suffix[0] + prefix[0], suffix[1], prefix[2])\n        answer = choose([left, right, cross])\n        return answer\n    best = solve(0, len(values)) if values else None\n    return {\"sum\": best[0] if best else None, \"start\": best[1] if best else None,\n            \"end\": best[2] if best else None, \"calls\": calls, \"scans\": scans}\n\ndef max_subarray(nums):\n    return maximum_subarray(nums)[\"sum\"]",
    "optimalCost": "O(N log N) time, O(log N) live recursion and O(1) output. Kadane or a four-field linear combine can improve time further to O(N).",
    "trace": [
      [
        "[-2,1,-3,4,-1,2,1,-5,4]",
        "Best interval crosses the middle",
        "4 + (-1) + 2 + 1"
      ],
      [
        "Compare with each half",
        "Crossing wins",
        "6"
      ]
    ],
    "edges": "All negatives, one element, equal best intervals; official input is nonempty.",
    "follow": "Return total, best prefix, best suffix and best subarray from each call; can each merge become O(1)?"
  },
  {
    "fn": "sort_array",
    "title": "Sort an Array",
    "difficulty": "Medium",
    "slug": "sort-an-array",
    "problem": "Return a nondecreasing integer list without changing input. Avoid relying on a built-in sorting routine; the improved implementation guarantees O(n log n) worst-case time.",
    "brute": "Selection-sort a copy, scanning the entire remaining suffix for its next minimum.",
    "bruteCode": "def sort_array(values):\n    # A simple quadratic comparison-sort baseline.\n    nums = list(values)\n    for start in range(len(nums) - 1):\n        best = start\n        for i in range(start + 1, len(nums)):\n            if nums[i] < nums[best]:\n                best = i\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums",
    "bruteCost": "O(n²) time, O(n) returned copy and O(1) additional state.",
    "optimal": "Bottom-up merge sorted width-one runs, then width-two runs, and keep doubling. Reuse one scratch array and choose the left item on ties.",
    "optimalCode": "def sort_array(values):\n    # Iterative merge sort avoids recursive call frames.\n    nums = list(values)\n    scratch = [0] * len(nums)\n    width = 1\n    while width < len(nums):\n        for lo in range(0, len(nums), 2 * width):\n            mid, hi = min(lo + width, len(nums)), min(lo + 2 * width, len(nums))\n            i, j = lo, mid\n            for out in range(lo, hi):\n                if i < mid and (j >= hi or nums[i] <= nums[j]):\n                    scratch[out] = nums[i]\n                    i += 1\n                else:\n                    scratch[out] = nums[j]\n                    j += 1\n            for out in range(lo, hi):\n                nums[out] = scratch[out]\n        width *= 2\n    return nums",
    "optimalCost": "O(n log n) worst-case time for n>=2, O(n) auxiliary scratch plus O(n) returned copy; O(1) recursion storage.",
    "hints": [
      "A singleton run is already sorted.",
      "After one pass, how large is each guaranteed sorted run?"
    ],
    "trace": [
      [
        "[5,2,3,1]",
        "Merge singletons",
        "[2,5] and [1,3]"
      ],
      [
        "Merge width-two runs",
        "Choose fronts 1,2,3,5",
        "[1,2,3,5]"
      ]
    ],
    "edges": "Empty, singleton, odd number of runs, all equal, sorted/reversed data.",
    "follow": "An already-ordered adjacent-run check can skip a merge, but this written version intentionally always merges."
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
    "Majority Element",
    "Easy",
    "majority-element",
    "Worked above; explain its invariant"
  ],
  [
    "Maximum Depth of Binary Tree",
    "Easy",
    "maximum-depth-of-binary-tree",
    "Worked above; explain its invariant"
  ],
  [
    "Merge Two Sorted Lists",
    "Easy",
    "merge-two-sorted-lists",
    "Combine two answers"
  ],
  [
    "Squares of a Sorted Array",
    "Easy",
    "squares-of-a-sorted-array",
    "Ordered merge"
  ],
  [
    "Maximum Subarray",
    "Medium",
    "maximum-subarray",
    "Worked above; explain its invariant"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Worked above; explain its invariant"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "One-branch contrast"
  ],
  [
    "Different Ways to Add Parentheses",
    "Medium",
    "different-ways-to-add-parentheses",
    "Split at operators"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Worked above; explain its invariant"
  ],
  [
    "Reverse Pairs",
    "Hard",
    "reverse-pairs",
    "Count across halves"
  ]
];
  const quiz=[
  {
    "question": "Which case do the two recursive calls miss?",
    "options": [
      "An interval crossing the split",
      "Every one-element range",
      "An interval entirely left"
    ],
    "correct": 0,
    "why": "A contiguous optimum can include values from both halves."
  },
  {
    "question": "What is the answer for[-8,-3,-5]?",
    "options": [
      "0",
      "-3",
      "-16"
    ],
    "correct": 1,
    "why": "The required interval is nonempty, so an empty zero answer is invalid."
  },
  {
    "question": "Why is this implementation O(N log N)?",
    "options": [
      "Only one branch is visited",
      "Recursion itself always costs log N",
      "Linear combine work across logarithmically many levels"
    ],
    "correct": 2,
    "why": "Both halves are solved and their crossing scans sum to O(N) per level."
  },
  {
    "question": "What avoids slice allocation?",
    "options": [
      "Pass lo/hi indices",
      "Copy both halves every call",
      "Sort the input first"
    ],
    "correct": 0,
    "why": "The original input is shared read-only; ranges define the subproblems."
  },
  {
    "question": "What can reduce combine time to O(1)?",
    "options": [
      "Remove the base case",
      "Return total/prefix/suffix/best summaries",
      "Ignore crossing intervals"
    ],
    "correct": 1,
    "why": "Those summaries contain everything a parent needs without rescanning values."
  }
];
  const modes={
  "crossing": {
    "label": "Maximum subarray · crossing scans",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "Crossing wins",
    "mode": "crossing",
    "values": {
      "values": "-2, 4, -1, 3"
    }
  },
  {
    "label": "All negative",
    "mode": "crossing",
    "values": {
      "values": "-5, -2, -7"
    }
  },
  {
    "label": "Ties and zeros",
    "mode": "crossing",
    "values": {
      "values": "0, 0, -1, 0"
    }
  },
  {
    "label": "Empty input",
    "mode": "crossing",
    "values": {
      "values": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=values=>K.validateNumbers(values,{limit:16,min:-99,max:99});
  window.DivideConquerLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"divide-conquer",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("values",t=>K.numbers(t,{limit:16,min:-99,max:99})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
