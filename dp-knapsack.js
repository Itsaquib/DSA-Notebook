/* DP: knapsack: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "zero-one": [
    "def knapsack(weights, values, capacity, unbounded=False):",
    "    # Positive integer weights; integer values; empty selection is allowed.",
    "    n = len(weights)",
    "    dp = [[0] * (capacity + 1) for _ in range(n + 1)]",
    "    cells = 0",
    "    for i in range(1, n + 1):",
    "        weight, value = weights[i - 1], values[i - 1]",
    "        for c in range(capacity + 1):",
    "            cells += 1",
    "            dp[i][c] = dp[i - 1][c]",
    "            if weight <= c:",
    "                previous = dp[i] if unbounded else dp[i - 1]",
    "                dp[i][c] = max(dp[i][c], value + previous[c - weight])",
    "    items, i, c = [], n, capacity",
    "    while i > 0:",
    "        if dp[i][c] == dp[i - 1][c]:",
    "            i -= 1  # Ties skip this item type.",
    "        else:",
    "            items.append(i - 1)",
    "            c -= weights[i - 1]",
    "            if not unbounded:",
    "                i -= 1  # 0/1 uses each item at most once.",
    "    return {\"value\": dp[n][capacity], \"items\": items, \"cells\": cells}"
  ],
  "unbounded": [
    "def knapsack(weights, values, capacity, unbounded=True):",
    "    # Positive integer weights; integer values; empty selection is allowed.",
    "    n = len(weights)",
    "    dp = [[0] * (capacity + 1) for _ in range(n + 1)]",
    "    cells = 0",
    "    for i in range(1, n + 1):",
    "        weight, value = weights[i - 1], values[i - 1]",
    "        for c in range(capacity + 1):",
    "            cells += 1",
    "            dp[i][c] = dp[i - 1][c]",
    "            if weight <= c:",
    "                previous = dp[i] if unbounded else dp[i - 1]",
    "                dp[i][c] = max(dp[i][c], value + previous[c - weight])",
    "    items, i, c = [], n, capacity",
    "    while i > 0:",
    "        if dp[i][c] == dp[i - 1][c]:",
    "            i -= 1  # Ties skip this item type.",
    "        else:",
    "            items.append(i - 1)",
    "            c -= weights[i - 1]",
    "            if not unbounded:",
    "                i -= 1  # 0/1 uses each item at most once.",
    "    return {\"value\": dp[n][capacity], \"items\": items, \"cells\": cells}"
  ]
};
  function validate(w,v,c){K.validateNumbers(w,{limit:6,min:1,max:9});K.validateNumbers(v,{limit:6,min:-9,max:20});if(w.length!==v.length)throw new Error('Use one value per weight.');P.whole(c,0,12);}
  function record(mode,weights,values,capacity){const t=P.recorder(codes,mode);validate(weights,values,capacity);const unbounded=mode==='unbounded',n=weights.length,dp=Array.from({length:n+1},()=>Array(capacity+1).fill(0)),items=[];let cells=0;
    const emit=(line,caption,i=null,c=null,changed=false,extra={})=>t.emit(line,caption,{dp,items,matrix:P.matrix('Rows: first i item types · columns: capacity',dp,Array.from({length:n+1},(_,i)=>i?`${i}: w${weights[i-1]},v${values[i-1]}`:'0: none'),null,i===null||changed?[]:[[i,c]],i!==null&&changed?[[i,c]]:[]),lanes:[P.lane('Selected original item IDs',items)],variables:unbounded?'Take reads current row: another copy is allowed.':'Take reads previous row: each item is used at most once.',metrics:{'DP cells':cells},...extra});
    emit('cells = 0','The empty item prefix and zero capacity start with value zero.');for(let i=1;i<=n;i++){const w=weights[i-1],v=values[i-1];for(let c=0;c<=capacity;c++){cells++;dp[i][c]=dp[i-1][c];emit('dp[i][c] = dp[i - 1][c]','First keep the best value that skips this item type.',i,c);if(w<=c){const row=unbounded?dp[i]:dp[i-1];dp[i][c]=Math.max(dp[i][c],v+row[c-w]);emit('dp[i][c] = max(dp[i][c], value + previous[c - weight])',`Try taking item ${i-1}; dependency is row ${unbounded?i:i-1}, capacity ${c-w}.`,i,c,true);}}}
    let i=n,c=capacity;while(i>0){if(dp[i][c]===dp[i-1][c])i--;else{items.push(i-1);c-=weights[i-1];emit('items.append(i - 1)','Reconstruct a taken item; positive weight guarantees capacity decreases.',i,c);if(!unbounded)i--;}}
    emit('return {"value": dp[n][capacity], "items": items, "cells": cells}','Finished one optimal selection; ties favor skipping the current type.',null,null,false,{finished:true,result:{value:dp[n][capacity],items,cells},metrics:{'Best value':dp[n][capacity],'DP cells':cells}});return t.steps;
  }
  const solutions=[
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
    "slug": "min-cost-climbing-stairs",
    "title": "Min Cost Climbing Stairs",
    "difficulty": "Easy",
    "fn": "min_stair_cost",
    "problem": "Starting before step0 or1, pay a step cost when leaving it; reach the top with size1 or2 moves.",
    "brute": "Try both next steps from each possible start.",
    "bruteCode": "def min_stair_cost(cost):\n    def visit(i):\n        if i >= len(cost):\n            return 0\n        return cost[i]+min(visit(i+1), visit(i+2))\n    return min(visit(0),visit(1))",
    "bruteCost": "O(2^N) upper-bound time, O(N) recursion, scalar output.",
    "optimal": "Compute minimum cost to each prefix endpoint using the two previous states.",
    "optimalCode": "def min_stair_cost(cost):\n    two_back, one_back = 0, 0\n    for top in range(2,len(cost)+1):\n        best = min(one_back+cost[top-1],two_back+cost[top-2])\n        two_back, one_back = one_back, best\n    return one_back",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output.",
    "hints": [
      "Define the state as having reached the endpoint.",
      "Pay the step you leave, not an imaginary top cell."
    ],
    "trace": [
      [
        "[10,15,20]",
        "Start at1 and leave it",
        "Cost15"
      ],
      [
        "Top index3",
        "No top cost exists",
        "15"
      ]
    ],
    "edges": "Two steps, zero costs and empty extension.",
    "follow": "Return which paid steps were used."
  },
  {
    "slug": "partition-equal-subset-sum",
    "title": "Partition Equal Subset Sum",
    "difficulty": "Medium",
    "fn": "can_partition",
    "problem": "Decide whether positive integers can be split into two subsets of equal sum.",
    "brute": "Enumerate subset sums recursively.",
    "bruteCode": "def can_partition(nums):\n    total=sum(nums)\n    if total%2:return False\n    def visit(i,left):\n        if left==0:return True\n        if i==len(nums) or left<0:return False\n        return visit(i+1,left) or visit(i+1,left-nums[i])\n    return visit(0,total//2)",
    "bruteCost": "O(2^N) time upper bound, O(N) recursion, scalar output.",
    "optimal": "Solve a0/1 subset-sum target, scanning sums downward so each item is used once.",
    "optimalCode": "def can_partition(nums):\n    total=sum(nums)\n    if total%2:return False\n    target=total//2;possible=[False]*(target+1);possible[0]=True\n    for value in nums:\n        for s in range(target,value-1,-1):\n            possible[s]=possible[s] or possible[s-value]\n    return possible[target]",
    "optimalCost": "O(N·target) pseudo-polynomial time, O(target) auxiliary and scalar output.",
    "hints": [
      "Equal sides each sum to half the total.",
      "Upward updates would let one value be reused."
    ],
    "trace": [
      [
        "[1,5,11,5]",
        "Target11; subset[11]",
        "True"
      ],
      [
        "[1,2,5]",
        "Target4 is impossible",
        "False"
      ]
    ],
    "edges": "Odd total, duplicate values and the empty extension.",
    "follow": "Return a witness subset without accidentally reusing an item."
  },
  {
    "slug": "coin-change-ii",
    "title": "Coin Change II",
    "difficulty": "Medium",
    "fn": "change_ways",
    "problem": "Count unordered combinations making amount with unlimited copies of distinct positive coin denominations.",
    "brute": "For each denomination, try every allowed copy count.",
    "bruteCode": "def change_ways(amount,coins):\n    def visit(i,left):\n        if i==len(coins):return int(left==0)\n        return sum(visit(i+1,left-count*coins[i]) for count in range(left//coins[i]+1))\n    return visit(0,amount)",
    "bruteCost": "Product of possible copy-count ranges in the worst case; O(C) recursion, scalar output.",
    "optimal": "Process coin types outside and amounts upward inside, so order does not create duplicate combinations.",
    "optimalCode": "def change_ways(amount,coins):\n    ways=[0]*(amount+1);ways[0]=1\n    for coin in coins:\n        for value in range(coin,amount+1):\n            ways[value]+=ways[value-coin]\n    return ways[amount]",
    "optimalCost": "O(CA) time, O(A) auxiliary and scalar output; counts are exact integers.",
    "hints": [
      "A combination is identified by its coin counts, not its ordering.",
      "The current coin can be reused, so read the updated row."
    ],
    "trace": [
      [
        "Amount5, coins[1,2,5]",
        "[1×5],[1×3,2],[1,2×2],[5]",
        "4"
      ],
      [
        "Amount0",
        "One empty combination",
        "1"
      ]
    ],
    "edges": "No coins, unreachable amount and distinct-denomination contract.",
    "follow": "Swap the loop order and explain why it counts ordered sequences instead."
  },
  {
    "slug": "profitable-schemes",
    "title": "Profitable Schemes",
    "difficulty": "Hard",
    "fn": "schemes",
    "problem": "Choose crimes using at most n members and profit at least min_profit. Count subsets modulo1,000,000,007; each crime is used once.",
    "brute": "Enumerate all crime subsets and check member/profit sums.",
    "bruteCode": "def schemes(n,min_profit,group,profit):\n    answer=0\n    for mask in range(1<<len(group)):\n        members=sum(g for i,g in enumerate(group) if mask>>i&1)\n        earned=sum(p for i,p in enumerate(profit) if mask>>i&1)\n        answer+=members<=n and earned>=min_profit\n    return answer%1000000007",
    "bruteCost": "O(C·2^C) time, O(1) numeric work beyond the subset mask and scalar output.",
    "optimal": "Cap profit at the target and update a fresh state layer for each crime, including the skip choices.",
    "optimalCode": "def schemes(n,min_profit,group,profit):\n    mod=1000000007\n    dp=[[0]*(min_profit+1) for _ in range(n+1)];dp[0][0]=1\n    for size,gain in zip(group,profit):\n        following=[row.copy() for row in dp]\n        for used in range(n-size+1):\n            for earned in range(min_profit+1):\n                capped=min(min_profit,earned+gain)\n                following[used+size][capped]=(following[used+size][capped]+dp[used][earned])%mod\n        dp=following\n    return sum(row[min_profit] for row in dp)%mod",
    "optimalCost": "O(C·N·(P+1)) time including copies, O(N(P+1)) peak DP storage despite two live layers, scalar output.",
    "hints": [
      "Profits beyond the target are equivalent for future feasibility.",
      "Use a fresh layer to prevent taking one crime twice."
    ],
    "trace": [
      [
        "n5,target3, groups[2,2],profits[2,3]",
        "Take second alone or both",
        "2 schemes"
      ],
      [
        "Target0",
        "Empty subset qualifies",
        "Keep its initial count1"
      ]
    ],
    "edges": "Zero target, zero profit, insufficient members and empty crime list.",
    "follow": "Can descending in-place loops replace the fresh layer safely?"
  }
];
  const practice=[
  [
    "Last Stone Weight",
    "Easy",
    "last-stone-weight",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Min Cost Climbing Stairs",
    "Easy",
    "min-cost-climbing-stairs",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Counting Bits",
    "Easy",
    "counting-bits",
    "Small-state recurrence"
  ],
  [
    "Partition Equal Subset Sum",
    "Medium",
    "partition-equal-subset-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Coin Change II",
    "Medium",
    "coin-change-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Target Sum",
    "Medium",
    "target-sum",
    "Signed-choice counts"
  ],
  [
    "Last Stone Weight II",
    "Medium",
    "last-stone-weight-ii",
    "Closest subset partition"
  ],
  [
    "Perfect Squares",
    "Medium",
    "perfect-squares",
    "Minimum unbounded item count"
  ],
  [
    "Coin Change",
    "Medium",
    "coin-change",
    "Unbounded amount minimum"
  ],
  [
    "Profitable Schemes",
    "Hard",
    "profitable-schemes",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Which row does0/1 take read?",
    "options": [
      "Previous item row",
      "Current item row",
      "An arbitrary later row"
    ],
    "correct": 0,
    "why": "Using the previous row prevents reusing that item."
  },
  {
    "question": "Which row does unbounded take read?",
    "options": [
      "Only row0",
      "Current row at lower capacity",
      "A higher capacity"
    ],
    "correct": 1,
    "why": "The current type may appear again in the smaller-capacity solution."
  },
  {
    "question": "Why require positive weights?",
    "options": [
      "To forbid negative values",
      "To sort by value/weight",
      "To shrink same-row dependencies"
    ],
    "correct": 2,
    "why": "Zero positive-value unlimited items can make the objective unbounded."
  },
  {
    "question": "What does the base value0 mean?",
    "options": [
      "Empty selection is allowed",
      "Every capacity is exactly filled",
      "All weights cost zero"
    ],
    "correct": 0,
    "why": "Within-capacity maximization permits leaving capacity unused."
  },
  {
    "question": "How is O(NC) classified?",
    "options": [
      "Always polynomial in capacity bit length",
      "Pseudo-polynomial in numeric capacity",
      "Exponential only in N"
    ],
    "correct": 1,
    "why": "The table has C+1 columns even though C is encoded with logarithmically many bits."
  }
];
  const modes={
  "zero-one": {
    "label": "0/1 · previous-row take",
    "fields": [
      "weights",
      "values",
      "capacity"
    ]
  },
  "unbounded": {
    "label": "Unbounded · current-row take",
    "fields": [
      "weights",
      "values",
      "capacity"
    ]
  }
};
  const samples=[
  {
    "label": "Each item once",
    "mode": "zero-one",
    "values": {
      "weights": "2,3,4",
      "values": "4,5,7",
      "capacity": "6"
    }
  },
  {
    "label": "Copies change the answer",
    "mode": "unbounded",
    "values": {
      "weights": "2,3,4",
      "values": "4,5,7",
      "capacity": "6"
    }
  },
  {
    "label": "Zero capacity",
    "mode": "zero-one",
    "values": {
      "weights": "2,3",
      "values": "4,5",
      "capacity": "0"
    }
  },
  {
    "label": "No items",
    "mode": "unbounded",
    "values": {
      "weights": "[]",
      "values": "[]",
      "capacity": "5"
    }
  }
];
  window.KnapsackLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-knapsack",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const w=read('weights',t=>K.numbers(t,{limit:6,min:1,max:9})),v=read('values',t=>{const a=K.numbers(t,{limit:6,min:-9,max:20});if(a.length!==w.length)throw new Error('Use one value per weight.');return a;}),c=read('capacity',t=>K.integer(t,0,12));return record(mode,w,v,c);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
