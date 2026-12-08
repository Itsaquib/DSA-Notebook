/* DP: intervals: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "matrix-chain": [
    "def matrix_chain(dimensions):",
    "    # [] means no matrices; otherwise n+1 positive dimensions describe n matrices.",
    "    n = max(0, len(dimensions) - 1)",
    "    dp = [[0] * n for _ in range(n)]",
    "    split = [[None] * n for _ in range(n)]",
    "    candidates = 0",
    "    for length in range(2, n + 1):",
    "        for left in range(n - length + 1):",
    "            right = left + length - 1",
    "            dp[left][right] = float(\"inf\")",
    "            for k in range(left, right):",
    "                candidates += 1",
    "                cost = dp[left][k] + dp[k + 1][right] + dimensions[left] * dimensions[k + 1] * dimensions[right + 1]",
    "                if cost < dp[left][right]:",
    "                    dp[left][right] = cost",
    "                    split[left][right] = k",
    "    def build(left, right):",
    "        if left == right:",
    "            return f\"A{left + 1}\"",
    "        k = split[left][right]",
    "        return \"(\" + build(left, k) + \"*\" + build(k + 1, right) + \")\"",
    "    return {\"cost\": dp[0][-1] if n else 0, \"order\": build(0, n - 1) if n else \"\", \"candidates\": candidates}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:7,min:1,max:60});if(a.length===1)throw new Error('Use [] or at least two dimensions for one matrix.');}
  function record(mode,dimensions){const t=P.recorder(codes,mode);validate(dimensions);const n=Math.max(0,dimensions.length-1),dp=Array.from({length:n},()=>Array(n).fill(0)),split=Array.from({length:n},()=>Array(n).fill(null));let candidates=0;
    const emit=(line,caption,left=null,right=null,k=null,extra={})=>t.emit(line,caption,{dp,split,matrix:P.matrix('Minimum scalar multiplications for matrix interval [left,right]',dp,Array.from({length:n},(_,i)=>'A'+(i+1)),Array.from({length:n},(_,i)=>'A'+(i+1)),k===null?[]:[[left,k],[k+1,right]],left===null?[]:[[left,right]]),variables:k===null?'One matrix needs no multiplication.':`Split after A${k+1}: left + right + boundary product`,metrics:{'Split candidates':candidates},...extra});emit('candidates = 0','Build shorter intervals before the intervals that depend on them.');for(let len=2;len<=n;len++)for(let left=0;left<=n-len;left++){const right=left+len-1;dp[left][right]=Infinity;for(let k=left;k<right;k++){candidates++;const cost=dp[left][k]+dp[k+1][right]+dimensions[left]*dimensions[k+1]*dimensions[right+1];emit('cost = dp[left][k] + dp[k + 1][right] + dimensions[left] * dimensions[k + 1] * dimensions[right + 1]',`Try split ${k}: total scalar work ${cost}.`,left,right,k);if(cost<dp[left][right]){dp[left][right]=cost;split[left][right]=k;emit('split[left][right] = k','Keep the first strictly cheaper parenthesization.',left,right,k);}}}
    function build(l,r){if(l===r)return'A'+(l+1);const k=split[l][r];return'('+build(l,k)+'*'+build(k+1,r)+')';}const result={cost:n?dp[0][n-1]:0,order:n?build(0,n-1):'',candidates};emit('return {"cost": dp[0][-1] if n else 0, "order": build(0, n - 1) if n else "", "candidates": candidates}','Matrix order stays fixed; only grouping changes.',null,null,null,{finished:true,result,metrics:{'Minimum scalar work':result.cost,'Split candidates':candidates},lanes:[P.lane('Chosen parenthesization',[result.order||'no matrices'])]});return t.steps;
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
    "title": "Best Time to Buy and Sell Stock",
    "difficulty": "Easy",
    "slug": "best-time-to-buy-and-sell-stock",
    "problem": "Given nonnegative daily prices, buy once and sell on a later day. Return the largest profit, or 0 if no profitable trade exists.",
    "hints": [
      "Buying must happen before selling.",
      "What is the cheapest earlier price for today’s sale?"
    ],
    "brute": "Try every buy day and every later sell day, keeping the greatest nonnegative difference.",
    "bruteCode": "def max_profit(prices):\n    best = 0\n    for buy in range(len(prices)):\n        for sell in range(buy + 1, len(prices)):\n            best = max(best, prices[sell] - prices[buy])\n    return best",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary space and scalar output. Every allowed buy/sell pair is considered.",
    "optimal": "Keep the minimum earlier price and best profit so far. Evaluate selling today before allowing today to become the minimum for future days.",
    "optimalCode": "def max_profit(prices):\n    if not prices:\n        return 0\n    cheapest = prices[0]\n    best = 0\n    for day in range(1, len(prices)):\n        best = max(best, prices[day] - cheapest)  # Sell after an earlier buy.\n        cheapest = min(cheapest, prices[day])\n    return best",
    "optimalCost": "O(n) time, O(1) auxiliary space and scalar output. Each day updates two summary values instead of rescanning earlier days.",
    "trace": [
      [
        "[7,1,5,3,6,4]",
        "cheapest starts 7",
        "best 0"
      ],
      [
        "day 1 price 1",
        "sale would lose; cheapest becomes 1",
        "best 0"
      ],
      [
        "day 4 price 6",
        "sell after earlier price 1",
        "best 5"
      ]
    ],
    "edges": "Empty, one day, equal prices, or strictly falling prices return 0. You cannot sell before buying.",
    "follow": "How does allowing multiple transactions change the contract? Do not silently solve that different problem.",
    "fn": "max_profit"
  },
  {
    "slug": "minimum-cost-tree-from-leaf-values",
    "title": "Minimum Cost Tree From Leaf Values",
    "difficulty": "Medium",
    "fn": "leaf_tree",
    "problem": "Leaves keep their input order. Each internal node costs the product of the maximum leaf in its left and right subtree; minimize total internal cost.",
    "brute": "Try every binary split recursively and combine its subtree costs.",
    "bruteCode": "def leaf_tree(arr):\n    def visit(left,right):\n        if left==right:return 0\n        return min(visit(left,k)+visit(k+1,right)+max(arr[left:k+1])*max(arr[k+1:right+1]) for k in range(left,right))\n    return visit(0,len(arr)-1) if arr else 0",
    "bruteCost": "Exponential split-tree exploration with O(N²) conservative live slice/frame work, scalar output.",
    "optimal": "Precompute interval maxima and fill a shortest-interval-first DP.",
    "optimalCode": "def leaf_tree(arr):\n    n=len(arr)\n    if not n:return 0\n    largest=[[0]*n for _ in range(n)];dp=[[0]*n for _ in range(n)]\n    for left in range(n):\n        for right in range(left,n):largest[left][right]=max(largest[left][right-1] if right>left else 0,arr[right])\n    for size in range(2,n+1):\n        for left in range(n-size+1):\n            right=left+size-1\n            dp[left][right]=min(dp[left][k]+dp[k+1][right]+largest[left][k]*largest[k+1][right] for k in range(left,right))\n    return dp[0][-1]",
    "optimalCost": "O(N³) time, O(N²) auxiliary tables and scalar output. A monotonic-stack follow-up can improve time to O(N).",
    "hints": [
      "A split divides a contiguous leaf interval.",
      "The maximum leaf of an interval does not depend on its tree shape."
    ],
    "trace": [
      [
        "[6,2,4]",
        "Combine2,4 for8, then6,4 for24",
        "Total32"
      ],
      [
        "Other first grouping6,2",
        "12 plus24",
        "36 is worse"
      ]
    ],
    "edges": "Positive leaves, singleton input and fixed leaf order.",
    "follow": "Derive the monotonic-stack nearest-greater strategy."
  },
  {
    "slug": "predict-the-winner",
    "title": "Predict the Winner",
    "difficulty": "Medium",
    "fn": "predict_winner",
    "problem": "Players alternately take an endpoint from a nonnegative array and maximize their score. Can player1 finish with at least as much score?",
    "brute": "Recursively try either endpoint and subtract the opponent’s best advantage.",
    "bruteCode": "def predict_winner(nums):\n    def difference(left,right):\n        if left>right:return 0\n        return max(nums[left]-difference(left+1,right),nums[right]-difference(left,right-1))\n    return difference(0,len(nums)-1)>=0",
    "bruteCost": "O(2^N) time, O(N) recursion, scalar output.",
    "optimal": "An interval stores current-player minus opponent advantage; smaller intervals are already solved.",
    "optimalCode": "def predict_winner(nums):\n    n=len(nums)\n    if not n:return True\n    dp=[[0]*n for _ in range(n)]\n    for i,x in enumerate(nums):dp[i][i]=x\n    for size in range(2,n+1):\n        for left in range(n-size+1):\n            right=left+size-1\n            dp[left][right]=max(nums[left]-dp[left+1][right],nums[right]-dp[left][right-1])\n    return dp[0][-1]>=0",
    "optimalCost": "O(N²) time and O(N²) auxiliary table, scalar output.",
    "hints": [
      "Store a score difference instead of both scores.",
      "After a move, the roles of current player and opponent swap."
    ],
    "trace": [
      [
        "[1,5,2]",
        "Either endpoint lets player2 take5",
        "False"
      ],
      [
        "[1,5,233,7]",
        "An optimal sequence wins",
        "True"
      ]
    ],
    "edges": "Singleton, ties, zeros and empty extension.",
    "follow": "Reduce the table to one row while preserving the interval dependency order."
  },
  {
    "slug": "burst-balloons",
    "title": "Burst Balloons",
    "difficulty": "Hard",
    "fn": "balloons",
    "problem": "Burst all balloons; bursting one earns the product of its current left neighbor, itself, and its current right neighbor. Missing end neighbors have value1.",
    "brute": "Try every next balloon, copying the remaining list.",
    "bruteCode": "def balloons(nums):\n    if not nums:return 0\n    best=0\n    for i,x in enumerate(nums):\n        gain=(nums[i-1] if i else 1)*x*(nums[i+1] if i+1<len(nums) else 1)\n        best=max(best,gain+balloons(nums[:i]+nums[i+1:]))\n    return best",
    "bruteCost": "O(N·N!) upper-bound time including copied sublists, O(N²) peak live copies and scalar output.",
    "optimal": "Choose the last balloon in an open interval; its boundary neighbors then remain fixed.",
    "optimalCode": "def balloons(nums):\n    a=[1]+nums+[1];n=len(a);dp=[[0]*n for _ in range(n)]\n    for gap in range(2,n):\n        for left in range(n-gap):\n            right=left+gap\n            dp[left][right]=max((dp[left][k]+dp[k][right]+a[left]*a[k]*a[right] for k in range(left+1,right)),default=0)\n    return dp[0][-1]",
    "optimalCost": "O(N³) time, O(N²) auxiliary and scalar output.",
    "hints": [
      "Choosing first changes the neighbors of later subproblems.",
      "Choosing last fixes the interval boundaries."
    ],
    "trace": [
      [
        "[3,1,5,8]",
        "One optimal burst order1,5,3,8",
        "167"
      ],
      [
        "Last balloon k inside(left,right)",
        "Independent left/right rewards plus boundary product",
        "Use interval DP"
      ]
    ],
    "edges": "Empty input, zeros and singleton balloon.",
    "follow": "Explain why last-choice DP removes the changing-neighbor dependency."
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
    "Best Time to Buy and Sell Stock",
    "Easy",
    "best-time-to-buy-and-sell-stock",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Minimum Cost Tree From Leaf Values",
    "Medium",
    "minimum-cost-tree-from-leaf-values",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Predict the Winner",
    "Medium",
    "predict-the-winner",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximum Subarray",
    "Medium",
    "maximum-subarray",
    "Crossing versus arbitrary splits"
  ],
  [
    "Palindromic Substrings",
    "Medium",
    "palindromic-substrings",
    "Interval validity"
  ],
  [
    "Longest Palindromic Subsequence",
    "Medium",
    "longest-palindromic-subsequence",
    "Interval optimum"
  ],
  [
    "Minimum Score Triangulation of Polygon",
    "Medium",
    "minimum-score-triangulation-of-polygon",
    "Last triangle split"
  ],
  [
    "Burst Balloons",
    "Hard",
    "burst-balloons",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Strange Printer",
    "Hard",
    "strange-printer",
    "Interval merge choices"
  ]
];
  const quiz=[
  {
    "question": "What may change in matrix-chain planning?",
    "options": [
      "Parentheses only",
      "Matrix order arbitrarily",
      "Matrix dimensions"
    ],
    "correct": 0,
    "why": "Associativity permits regrouping while the original order remains fixed."
  },
  {
    "question": "How many matrices do four dimensions describe?",
    "options": [
      "Four",
      "Three",
      "Five"
    ],
    "correct": 1,
    "why": "Each adjacent dimension pair gives one matrix shape."
  },
  {
    "question": "What costs0?",
    "options": [
      "Every compatible chain",
      "Only an empty dimension value",
      "An interval containing one matrix"
    ],
    "correct": 2,
    "why": "No multiplication is needed to hold an existing matrix."
  },
  {
    "question": "Why fill by increasing interval length?",
    "options": [
      "Both subchains are shorter",
      "It sorts by matrix size",
      "It avoids checking splits"
    ],
    "correct": 0,
    "why": "Every split dependency is already solved."
  },
  {
    "question": "What is optimization time?",
    "options": [
      "O(N)",
      "O(N³)",
      "O(2^N) with this DP"
    ],
    "correct": 1,
    "why": "There are quadratic intervals and linear candidate splits per interval."
  }
];
  const modes={
  "matrix-chain": {
    "label": "Matrix-chain split DP",
    "fields": [
      "dimensions"
    ]
  }
};
  const samples=[
  {
    "label": "Crossing dimensions",
    "mode": "matrix-chain",
    "values": {
      "dimensions": "10,30,5,60"
    }
  },
  {
    "label": "One matrix costs0",
    "mode": "matrix-chain",
    "values": {
      "dimensions": "4,7"
    }
  },
  {
    "label": "Equal-cost grouping ties",
    "mode": "matrix-chain",
    "values": {
      "dimensions": "2,2,2,2"
    }
  },
  {
    "label": "No matrices",
    "mode": "matrix-chain",
    "values": {
      "dimensions": "[]"
    }
  }
];
  window.IntervalDPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-interval",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('dimensions',t=>{const a=K.numbers(t,{limit:7,min:1,max:60});validate(a);return a;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
