/* Dynamic programming: 1D: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "stairs": [
    "def climb_stairs(n):",
    "    # One empty way at n=0; steps have size1 or2.",
    "    ways = [0] * (n + 1)",
    "    ways[0] = 1",
    "    for step in range(1, n + 1):",
    "        ways[step] = ways[step - 1]",
    "        if step >= 2:",
    "            ways[step] += ways[step - 2]",
    "    return {\"ways\": ways[n], \"table\": ways}"
  ],
  "robber": [
    "def house_robber(values):",
    "    # Empty selection is allowed, including for negative house values.",
    "    best = [0] * (len(values) + 1)",
    "    for i, value in enumerate(values):",
    "        take = value + best[max(0, i - 1)]",
    "        best[i + 1] = max(best[i], take)",
    "    indices, k = [], len(values)",
    "    while k > 0:",
    "        if best[k] == best[k - 1]:",
    "            k -= 1  # Ties skip the latest house.",
    "        else:",
    "            indices.append(k - 1)",
    "            k -= 2",
    "    indices.reverse()",
    "    return {\"profit\": best[-1], \"indices\": indices, \"table\": best}"
  ]
};
  function validate(mode,input){if(mode==='stairs')P.whole(input,0,25);else K.validateNumbers(input,{limit:12,min:-20,max:30});}
  function record(mode,input){const t=P.recorder(codes,mode);validate(mode,input);
    if(mode==='stairs'){const n=input,ways=Array(n+1).fill(0);ways[0]=1;const emit=(line,caption,i=0,extra={})=>t.emit(line,caption,{ways,lanes:[P.lane('Ways to reach step',ways,[],[i])],variables:`step=${i}; ways[0]=1 is the empty route`,...extra});emit('ways[0] = 1','There is one way to climb zero steps: take no steps.');for(let i=1;i<=n;i++){ways[i]=ways[i-1];emit('ways[step] = ways[step - 1]','A final one-step move comes from the previous step.',i);if(i>=2){ways[i]+=ways[i-2];emit('ways[step] += ways[step - 2]','Add routes whose final move has size two.',i);}}emit('return {"ways": ways[n], "table": ways}',`Answer: ${ways[n]} routes; earlier states were solved once.`,n,{finished:true,result:{ways:ways[n],table:ways}});return t.steps;}
    const values=input,best=Array(values.length+1).fill(0),indices=[];const emit=(line,caption,i=null,extra={})=>t.emit(line,caption,{best,indices,lanes:[P.lane('House value',values,i===null?[]:[i]),P.lane('Best for first k houses',best),P.lane('Reconstructed indices',indices)],...extra});emit('best = [0] * (len(values) + 1)','The empty prefix has profit zero; skipping all houses is allowed.');for(let i=0;i<values.length;i++){const take=values[i]+best[Math.max(0,i-1)];best[i+1]=Math.max(best[i],take);emit('best[i + 1] = max(best[i], take)',`House ${i}: compare skip ${best[i]} with take ${take}.`,i);}let k=values.length;while(k>0){if(best[k]===best[k-1]){k--;emit('k -= 1  # Ties skip the latest house.','Skip this house during reconstruction.');}else{indices.push(k-1);emit('indices.append(k - 1)','Take this house, then jump past its neighbor.',k-1);k-=2;}}indices.reverse();emit('return {"profit": best[-1], "indices": indices, "table": best}','One optimal nonadjacent selection is reconstructed.',null,{finished:true,result:{profit:best.at(-1),indices,table:best}});return t.steps;
  }
  const solutions=[
  {
    "slug": "climbing-stairs",
    "title": "Climbing Stairs",
    "difficulty": "Easy",
    "fn": "stairs",
    "problem": "Count ordered ways to climb n steps using steps of size1 or2. The empty route counts once for n0.",
    "brute": "Recursively choose the last step without memoization.",
    "bruteCode": "def stairs(n):\n    if n < 2:\n        return 1\n    return stairs(n-1)+stairs(n-2)",
    "bruteCost": "O(2^N) upper-bound time, O(N) recursion, scalar output.",
    "optimal": "Only the previous two counts are needed.",
    "optimalCode": "def stairs(n):\n    previous, current = 1, 1\n    for _ in range(n):\n        previous, current = current, previous+current\n    return previous",
    "optimalCost": "O(N) additions, O(1) integer objects and scalar output; exact integers grow with N.",
    "hints": [
      "Group routes by their final step.",
      "The two groups come from n-1 and n-2."
    ],
    "trace": [
      [
        "n3",
        "Final step1 from2 ways; step2 from1 way",
        "3 routes"
      ],
      [
        "n0",
        "Take no steps",
        "1 route"
      ]
    ],
    "edges": "n0/1 and large exact counts.",
    "follow": "Compare table storage with rolling two-state storage."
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
    "slug": "house-robber",
    "title": "House Robber",
    "difficulty": "Medium",
    "fn": "rob",
    "problem": "Select nonadjacent house values for maximum profit, allowing no houses.",
    "brute": "Choose take or skip recursively.",
    "bruteCode": "def rob(nums):\n    def visit(i):\n        if i >= len(nums):\n            return 0\n        return max(visit(i+1), nums[i]+visit(i+2))\n    return visit(0)",
    "bruteCost": "O(2^N) upper-bound time, O(N) live recursion, scalar output.",
    "optimal": "Keep best values for the previous one-house and two-house prefixes.",
    "optimalCode": "def rob(nums):\n    two_back, one_back = 0, 0\n    for value in nums:\n        two_back, one_back = one_back, max(one_back,two_back+value)\n    return one_back",
    "optimalCost": "O(N) time, O(1) auxiliary, scalar output.",
    "hints": [
      "Taking one house excludes exactly its neighbor.",
      "Skip-all has value0."
    ],
    "trace": [
      [
        "[2,7,9,3,1]",
        "Take indices0,2,4",
        "2+9+1=12"
      ],
      [
        "Compare skip/take at every prefix",
        "Earlier states are reused",
        "12"
      ]
    ],
    "edges": "Empty input, one house and ties.",
    "follow": "How does a circular street change the cases?"
  },
  {
    "slug": "coin-change",
    "title": "Coin Change",
    "difficulty": "Medium",
    "fn": "coin_change",
    "problem": "With unlimited copies of positive coin denominations, return the minimum number making amount, or -1.",
    "brute": "Try each possible last coin recursively.",
    "bruteCode": "def coin_change(coins, amount):\n    def visit(left):\n        if left == 0:\n            return 0\n        if left < 0:\n            return float(\"inf\")\n        return min((1+visit(left-c) for c in coins),default=float(\"inf\"))\n    answer = visit(amount)\n    return -1 if answer == float(\"inf\") else answer",
    "bruteCost": "Exponential in amount in the worst case; O(amount/min_coin) live recursion, scalar output.",
    "optimal": "Solve each amount once, keeping the minimum over valid final coins.",
    "optimalCode": "def coin_change(coins, amount):\n    dp = [0]+[float(\"inf\")]*amount\n    for value in range(1,amount+1):\n        dp[value] = min((1+dp[value-c] for c in coins if c<=value),default=float(\"inf\"))\n    return -1 if dp[amount] == float(\"inf\") else dp[amount]",
    "optimalCost": "O(A·C) time and O(A) work, scalar output; pseudo-polynomial in numeric amount.",
    "hints": [
      "State is remaining or completed amount.",
      "Greedy largest-coin first fails for[1,3,4] and6."
    ],
    "trace": [
      [
        "Coins[1,3,4], amount6",
        "3+3 beats4+1+1",
        "2"
      ],
      [
        "Coins[2], amount3",
        "No exact sum",
        "-1"
      ]
    ],
    "edges": "Amount0, no coins, unreachable sums; coins must be positive.",
    "follow": "Count ways instead of minimizing coins; why must loop order change?"
  },
  {
    "slug": "best-time-to-buy-and-sell-stock-iii",
    "title": "Best Time to Buy and Sell Stock III",
    "difficulty": "Hard",
    "fn": "stock_two",
    "problem": "Maximize stock profit with at most two nonoverlapping buy/sell transactions.",
    "brute": "Enumerate every buy/sell pair, then recursively consider another transaction after the sale.",
    "bruteCode": "def stock_two(prices):\n    def visit(start, left):\n        if left == 0:\n            return 0\n        best = 0\n        for buy in range(start,len(prices)):\n            for sell in range(buy+1,len(prices)):\n                best = max(best,prices[sell]-prices[buy]+visit(sell+1,left-1))\n        return best\n    return visit(0,2)",
    "bruteCost": "O(N⁴) time upper bound, O(1) transaction recursion depth, scalar output.",
    "optimal": "Maintain the best holding/sold value after the first and second transaction stages.",
    "optimalCode": "def stock_two(prices):\n    hold1=hold2=float(\"-inf\")\n    sold1=sold2=0\n    for price in prices:\n        hold1=max(hold1,-price)\n        sold1=max(sold1,hold1+price)\n        hold2=max(hold2,sold1-price)\n        sold2=max(sold2,hold2+price)\n    return sold2",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output.",
    "hints": [
      "Do not store every pair of transaction dates.",
      "A stage records the best value after a specific buy/sell count."
    ],
    "trace": [
      [
        "[3,3,5,0,0,3,1,4]",
        "Buy0 sell3, buy1 sell4",
        "Profit6"
      ],
      [
        "At most two",
        "Doing nothing remains legal",
        "Never force a loss"
      ]
    ],
    "edges": "Empty or decreasing prices, plateaus and same-day zero-profit transitions.",
    "follow": "Generalize to k transactions and explain O(Nk)."
  }
];
  const practice=[
  [
    "Climbing Stairs",
    "Easy",
    "climbing-stairs",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Min Cost Climbing Stairs",
    "Easy",
    "min-cost-climbing-stairs",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Fibonacci Number",
    "Easy",
    "fibonacci-number",
    "Two predecessor counts"
  ],
  [
    "N-th Tribonacci Number",
    "Easy",
    "n-th-tribonacci-number",
    "Three predecessor counts"
  ],
  [
    "House Robber",
    "Medium",
    "house-robber",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Coin Change",
    "Medium",
    "coin-change",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Decode Ways",
    "Medium",
    "decode-ways",
    "Valid suffix choices"
  ],
  [
    "Word Break",
    "Medium",
    "word-break",
    "Feasible prefix states"
  ],
  [
    "Best Time to Buy and Sell Stock III",
    "Hard",
    "best-time-to-buy-and-sell-stock-iii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Paint House III",
    "Hard",
    "paint-house-iii",
    "Prefix plus color/neighborhood state"
  ]
];
  const quiz=[
  {
    "question": "How many empty stair routes exist?",
    "options": [
      "One",
      "Zero",
      "Two"
    ],
    "correct": 0,
    "why": "Doing nothing is one complete route of length0."
  },
  {
    "question": "Which rule solves robber profit?",
    "options": [
      "Sum of both profits",
      "Maximum of skip and take",
      "Always take positive values"
    ],
    "correct": 1,
    "why": "Taking and skipping are competing choices, not both chosen together."
  },
  {
    "question": "Why does taking house i read an earlier prefix?",
    "options": [
      "To make the index negative",
      "Because houses are sorted",
      "Its neighbor must be excluded"
    ],
    "correct": 2,
    "why": "The previous adjacent house cannot also be taken."
  },
  {
    "question": "When can two states replace a full table?",
    "options": [
      "When only the final scalar is required",
      "When any path must be reconstructed for free",
      "Only for sorted values"
    ],
    "correct": 0,
    "why": "Constant predecessor width supports rolling storage, but reconstruction needs more information."
  },
  {
    "question": "What is the fill time?",
    "options": [
      "O(2^N)",
      "O(N)",
      "O(N²) for these recurrences"
    ],
    "correct": 1,
    "why": "Each prefix performs constant arithmetic/choice work."
  }
];
  const modes={
  "stairs": {
    "label": "Count one/two-step climbs",
    "fields": [
      "n"
    ]
  },
  "robber": {
    "label": "Maximum nonadjacent house profit",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "Six steps",
    "mode": "stairs",
    "values": {
      "n": "6"
    }
  },
  {
    "label": "Take or skip houses",
    "mode": "robber",
    "values": {
      "values": "2,7,9,3,1"
    }
  },
  {
    "label": "No steps",
    "mode": "stairs",
    "values": {
      "n": "0"
    }
  },
  {
    "label": "All houses negative",
    "mode": "robber",
    "values": {
      "values": "-4,-2,-7"
    }
  },
  {
    "label": "Empty street",
    "mode": "robber",
    "values": {
      "values": "[]"
    }
  }
];
  window.DP1DLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-1d",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return mode==='stairs'?record(mode,read('n',t=>K.integer(t,0,25))):record(mode,read('values',t=>K.numbers(t,{limit:12,min:-20,max:30})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
