/* DP: bitmasks: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "tour": [
    "def tsp(cost):",
    "    # Directed nonnegative costs; None means no edge. Start/end0, visit each once.",
    "    n = len(cost)",
    "    if n == 0:",
    "        return {\"cost\": 0, \"route\": [], \"transitions\": 0}",
    "    if n == 1:",
    "        return {\"cost\": 0, \"route\": [0, 0], \"transitions\": 0}",
    "    inf = float(\"inf\")",
    "    dp = [[inf] * n for _ in range(1 << n)]",
    "    parent = [[None] * n for _ in range(1 << n)]",
    "    dp[1][0] = 0",
    "    transitions = 0",
    "    for mask in range(1 << n):",
    "        for u in range(n):",
    "            if dp[mask][u] == inf:",
    "                continue  # Only reachable prefix states extend.",
    "            for v in range(n):",
    "                if mask & (1 << v) or cost[u][v] is None:",
    "                    continue  # Use an unvisited vertex and an existing edge.",
    "                transitions += 1",
    "                next_mask = mask | (1 << v)",
    "                candidate = dp[mask][u] + cost[u][v]",
    "                if candidate < dp[next_mask][v]:",
    "                    dp[next_mask][v] = candidate",
    "                    parent[next_mask][v] = u",
    "    full, best, end = (1 << n) - 1, inf, None",
    "    for u in range(1, n):",
    "        if cost[u][0] is not None and dp[full][u] + cost[u][0] < best:",
    "            best, end = dp[full][u] + cost[u][0], u",
    "    route = None",
    "    if end is not None:",
    "        route, mask, u = [], full, end",
    "        while u is not None:",
    "            route.append(u)",
    "            previous = parent[mask][u]",
    "            mask ^= 1 << u",
    "            u = previous",
    "        route.reverse()",
    "        route.append(0)",
    "    return {\"cost\": None if best == inf else best, \"route\": route, \"transitions\": transitions}"
  ]
};
  function validate(a){if(!Array.isArray(a)||a.length>5||a.some(row=>!Array.isArray(row)||row.length!==a.length||row.some(x=>x!==null&&(!Number.isInteger(x)||x<0||x>40))))throw new Error('Use a square0..5 matrix with integer costs0..40 or null absent edges.');}
  function record(mode,cost){const t=P.recorder(codes,mode);validate(cost);const n=cost.length;if(n<=1){const result={cost:0,route:n?[0,0]:[],transitions:0};t.emit(n?'return {"cost": 0, "route": [0, 0], "transitions": 0}':'return {"cost": 0, "route": [], "transitions": 0}','An empty or singleton tour needs no edge payment.',{finished:true,result,lanes:[P.lane('Final cost',[0]),P.lane('Final cycle',result.route)]});return t.steps;}const dp=Array.from({length:1<<n},()=>Array(n).fill(Infinity)),parent=Array.from({length:1<<n},()=>Array(n).fill(null));dp[1][0]=0;let transitions=0;
    const emit=(line,caption,mask=null,u=null,changed=false,extra={})=>t.emit(line,caption,{dp,parent,matrix:P.matrix('dp[visited mask][last vertex] · bit0 is vertex0',dp,dp.map((_,i)=>i.toString(2).padStart(n,'0')),null,mask===null||changed?[]:[[mask,u]],mask!==null&&changed?[[mask,u]]:[]),metrics:{'Valid extensions':transitions},...extra});emit('transitions = 0','State001… starts at vertex0; ∞ states do not represent real partial tours.');for(let mask=0;mask<1<<n;mask++)for(let u=0;u<n;u++){if(dp[mask][u]===Infinity)continue;for(let v=0;v<n;v++){if(mask&(1<<v)||cost[u][v]===null)continue;transitions++;const next=mask|(1<<v),candidate=dp[mask][u]+cost[u][v];emit('transitions += 1',`Extend mask ${mask.toString(2)} from ${u} to unvisited ${v}.`,mask,u);if(candidate<dp[next][v]){dp[next][v]=candidate;parent[next][v]=u;emit('parent[next_mask][v] = u','Save a strictly cheaper way to reach this visited-set/endpoint state.',next,v,true);}}}
    const full=(1<<n)-1;let best=Infinity,end=null;for(let u=1;u<n;u++)if(cost[u][0]!==null&&dp[full][u]+cost[u][0]<best){best=dp[full][u]+cost[u][0];end=u;emit('best, end = dp[full][u] + cost[u][0], u','All vertices visited: pay the closing edge back to0.',full,u);}
    let route=null;if(end!==null){route=[];let mask=full,u=end;while(u!==null){route.push(u);const p=parent[mask][u];mask^=1<<u;u=p;}route.reverse();route.push(0);}emit('return {"cost": None if best == inf else best, "route": route, "transitions": transitions}','Return a minimum Hamiltonian cycle, or None when no closing tour exists.',null,null,false,{finished:true,result:{cost:best===Infinity?null:best,route,transitions},lanes:[P.lane('Final cost',[best===Infinity?null:best]),P.lane('Final cycle',route??[])]});return t.steps;
  }
  const solutions=[
  {
    "slug": "number-of-1-bits",
    "title": "Number of 1 Bits",
    "difficulty": "Easy",
    "fn": "hamming_weight",
    "problem": "Count the set bits of a nonnegative integer; the official input fits an unsigned32-bit word.",
    "brute": "Build its binary text and count ones.",
    "bruteCode": "def hamming_weight(n):\n    return bin(n).count(\"1\")",
    "bruteCost": "O(W) time and O(W) binary-string storage, scalar output, W=bit length.",
    "optimal": "Each n&(n-1) removes exactly one set bit.",
    "optimalCode": "def hamming_weight(n):\n    count=0\n    while n:\n        n &= n-1\n        count+=1\n    return count",
    "optimalCost": "K iterations for K set bits; O(K) fixed-word operations and O(1) words. Python big-integer bit operations depend on W.",
    "hints": [
      "Subtracting1 flips the lowest1 and every zero below it.",
      "AND preserves only the other set bits."
    ],
    "trace": [
      [
        "13 =1101",
        "1101→1100→1000→0",
        "3 bits"
      ],
      [
        "0",
        "No loop iteration",
        "0"
      ]
    ],
    "edges": "Zero, a single high bit and all bits set; negative Python integers are outside the contract.",
    "follow": "Count bits for every value0..n using a recurrence."
  },
  {
    "slug": "counting-bits",
    "title": "Counting Bits",
    "difficulty": "Easy",
    "fn": "count_bits",
    "problem": "Return the number of set bits for every integer0..n inclusive.",
    "brute": "Count bits independently in every value.",
    "bruteCode": "def count_bits(n):\n    return [bin(i).count(\"1\") for i in range(n+1)]",
    "bruteCost": "O(N log(N+1)) character work, O(log N) temporary text and Θ(N) output.",
    "optimal": "Removing the low bit links i to i>>1, whose answer was already computed.",
    "optimalCode": "def count_bits(n):\n    bits=[0]*(n+1)\n    for i in range(1,n+1):bits[i]=bits[i>>1]+(i&1)\n    return bits",
    "optimalCost": "O(N) fixed-word time and Θ(N) output, O(1) auxiliary beyond output.",
    "hints": [
      "Half the value keeps all bits except the lowest.",
      "Add that discarded low bit back to the count."
    ],
    "trace": [
      [
        "n5",
        "Counts0,1,1,2,1,2",
        "[0,1,1,2,1,2]"
      ],
      [
        "i5=101",
        "bits2+1",
        "2"
      ]
    ],
    "edges": "n0 and powers-of-two boundaries.",
    "follow": "Compare this recurrence with bits[i&(i-1)]+1."
  },
  {
    "slug": "can-i-win",
    "title": "Can I Win",
    "difficulty": "Medium",
    "fn": "can_i_win",
    "problem": "Players choose unused integers1..maximum; the first to reach the desired total wins. Determine whether the first player can force a win.",
    "brute": "Explore the game tree using an immutable chosen set without caching.",
    "bruteCode": "def can_i_win(maximum,target):\n    if target<=0:return True\n    if maximum*(maximum+1)//2<target:return False\n    def visit(used,left):\n        for x in range(1,maximum+1):\n            if x not in used and (x>=left or not visit(used|{x},left-x)):return True\n        return False\n    return visit(set(),target)",
    "bruteCost": "O(M!·M²) conservative repeated game-tree/set work, O(M²) live copied sets and scalar output.",
    "optimal": "Memoize the used-number mask; the remaining target is determined by it and the original target.",
    "optimalCode": "from functools import lru_cache\n\ndef can_i_win(maximum,target):\n    if target<=0:return True\n    if maximum*(maximum+1)//2<target:return False\n    @lru_cache(None)\n    def visit(mask,left):\n        for x in range(1,maximum+1):\n            bit=1<<(x-1)\n            if not mask&bit and (x>=left or not visit(mask|bit,left-x)):return True\n        return False\n    return visit(0,target)",
    "optimalCost": "O(M·2^M) fixed-word time and O(2^M+M) memo/stack work, scalar output.",
    "hints": [
      "Different choice orders can produce the same used set.",
      "A state wins if one move wins immediately or leaves the opponent losing."
    ],
    "trace": [
      [
        "maximum10,target11",
        "Any first x lets the opponent choose11-x",
        "False"
      ],
      [
        "target0",
        "Already reached",
        "True"
      ]
    ],
    "edges": "Impossible total, immediate win and target0.",
    "follow": "Why is left redundant once the initial target and mask are fixed?"
  },
  {
    "slug": "beautiful-arrangement",
    "title": "Beautiful Arrangement",
    "difficulty": "Medium",
    "fn": "arrangements",
    "problem": "Count permutations of1..n where value is divisible by its1-based position or position is divisible by value.",
    "brute": "Generate every permutation and test all positions.",
    "bruteCode": "from itertools import permutations\n\ndef arrangements(n):\n    return sum(all(x%i==0 or i%x==0 for i,x in enumerate(p,1)) for p in permutations(range(1,n+1)))",
    "bruteCost": "O(N·N!) time, O(N) temporary permutation work and scalar output.",
    "optimal": "Memoize the used-value mask; its popcount determines the next position.",
    "optimalCode": "from functools import lru_cache\n\ndef arrangements(n):\n    @lru_cache(None)\n    def visit(mask):\n        position=mask.bit_count()+1\n        if position>n:return 1\n        return sum(visit(mask|(1<<(x-1))) for x in range(1,n+1) if not mask&(1<<(x-1)) and (x%position==0 or position%x==0))\n    return visit(0)",
    "optimalCost": "O(N·2^N) fixed-word time, O(2^N) memo plus O(N) live stack and scalar output.",
    "hints": [
      "The next position follows from how many values were used.",
      "Order history is irrelevant once the used set is known."
    ],
    "trace": [
      [
        "n2",
        "[1,2] and[2,1] both satisfy divisibility",
        "2"
      ],
      [
        "Complete mask",
        "One valid completed arrangement",
        "Return1"
      ]
    ],
    "edges": "n1 and the empty n0 extension.",
    "follow": "Precompute allowed values for each position."
  },
  {
    "slug": "shortest-path-visiting-all-nodes",
    "title": "Shortest Path Visiting All Nodes",
    "difficulty": "Hard",
    "fn": "visit_all",
    "problem": "In an undirected graph, find the minimum number of edges in a walk visiting every vertex. You may start/end anywhere and revisit vertices.",
    "brute": "Run state-space BFS separately from every possible starting vertex.",
    "bruteCode": "from collections import deque\n\ndef visit_all(graph):\n    n=len(graph)\n    if not n:return 0\n    best=float(\"inf\")\n    for root in range(n):\n        queue=deque([(root,1<<root,0)]);seen={(root,1<<root)}\n        while queue:\n            u,mask,d=queue.popleft()\n            if mask==(1<<n)-1:best=min(best,d);break\n            for v in graph[u]:\n                state=(v,mask|(1<<v))\n                if state not in seen:seen.add(state);queue.append((*state,d+1))\n    return -1 if best==float(\"inf\") else best",
    "bruteCost": "O(V(V+E)2^V) time upper bound, O(V2^V) state memory, scalar output.",
    "optimal": "Seed one multi-source BFS with every singleton state, merging equivalent endpoint/mask states from different starts.",
    "optimalCode": "from collections import deque\n\ndef visit_all(graph):\n    n=len(graph)\n    if not n:return 0\n    queue=deque((u,1<<u,0) for u in range(n));seen={(u,1<<u) for u in range(n)}\n    while queue:\n        u,mask,d=queue.popleft()\n        if mask==(1<<n)-1:return d\n        for v in graph[u]:\n            state=(v,mask|(1<<v))\n            if state not in seen:seen.add(state);queue.append((*state,d+1))\n    return -1",
    "optimalCost": "O((V+E)2^V) time and O(V2^V) auxiliary, scalar output; bitmasks use the fixed-word model.",
    "hints": [
      "The current vertex alone does not say which vertices were visited.",
      "Equivalent endpoint/mask states need only their shortest distance."
    ],
    "trace": [
      [
        "Star0 linked to1,2,3",
        "Walk1→0→2→0→3",
        "4 edges"
      ],
      [
        "Singleton graph",
        "Already visited everything",
        "0"
      ]
    ],
    "edges": "Singleton, cycles, revisits and disconnected extension returning-1.",
    "follow": "Compare this walk problem with the lab’s Hamiltonian cycle, which forbids revisiting interior vertices."
  }
];
  const practice=[
  [
    "Number of 1 Bits",
    "Easy",
    "number-of-1-bits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Counting Bits",
    "Easy",
    "counting-bits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Single Number",
    "Easy",
    "single-number",
    "XOR prerequisite"
  ],
  [
    "Can I Win",
    "Medium",
    "can-i-win",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Beautiful Arrangement",
    "Medium",
    "beautiful-arrangement",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Partition to K Equal Sum Subsets",
    "Medium",
    "partition-to-k-equal-sum-subsets",
    "Used-item masks"
  ],
  [
    "Matchsticks to Square",
    "Medium",
    "matchsticks-to-square",
    "Subset assignment"
  ],
  [
    "Shortest Path Visiting All Nodes",
    "Hard",
    "shortest-path-visiting-all-nodes",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Smallest Sufficient Team",
    "Hard",
    "smallest-sufficient-team",
    "Covered-skill masks"
  ],
  [
    "Minimum XOR Sum of Two Arrays",
    "Hard",
    "minimum-xor-sum-of-two-arrays",
    "Assignment masks"
  ]
];
  const quiz=[
  {
    "question": "Why keep the endpoint?",
    "options": [
      "Future road costs depend on it",
      "It makes masks smaller",
      "It forbids ties"
    ],
    "correct": 0,
    "why": "Identical visited sets ending at different vertices have different extension costs."
  },
  {
    "question": "What does a transition add?",
    "options": [
      "Every remaining bit at once",
      "One unvisited vertex bit",
      "A previously visited interior vertex"
    ],
    "correct": 1,
    "why": "Hamiltonian prefix paths visit each vertex once."
  },
  {
    "question": "Is zero an absent edge?",
    "options": [
      "Always",
      "Only from0",
      "No"
    ],
    "correct": 2,
    "why": "None denotes absence; zero is a legitimate cost."
  },
  {
    "question": "What must a full-mask path still do?",
    "options": [
      "Return to0 through an existing edge",
      "Stop at any endpoint automatically",
      "Visit0 twice more"
    ],
    "correct": 0,
    "why": "The round-trip objective includes a closing edge."
  },
  {
    "question": "How many subsets exist?",
    "options": [
      "N",
      "2^N",
      "N²"
    ],
    "correct": 1,
    "why": "Bit packing changes representation, not the count of possible sets."
  }
];
  const modes={
  "tour": {
    "label": "Visited mask + endpoint tour DP",
    "fields": [
      "cost"
    ]
  }
};
  const samples=[
  {
    "label": "Four-city round trip",
    "mode": "tour",
    "values": {
      "cost": "[[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]"
    }
  },
  {
    "label": "No closing cycle",
    "mode": "tour",
    "values": {
      "cost": "[[0,2,null],[null,0,3],[null,null,0]]"
    }
  },
  {
    "label": "Singleton tour",
    "mode": "tour",
    "values": {
      "cost": "[[null]]"
    }
  },
  {
    "label": "No vertices",
    "mode": "tour",
    "values": {
      "cost": "[]"
    }
  }
];
  window.BitmaskDPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-bitmask",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('cost',t=>{const a=P.json(t);validate(a);return a;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
