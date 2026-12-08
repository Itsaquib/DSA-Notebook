/* DP: longest increasing subsequence: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "quadratic": [
    "from bisect import bisect_left",
    "",
    "def lis(values, fast=False):",
    "    # Strictly increasing: equal values replace a tail, never extend it.",
    "    n = len(values)",
    "    lengths, parent = [1] * n, [None] * n",
    "    tails, where = [], []",
    "    for i, value in enumerate(values):",
    "        if fast:",
    "            pos = bisect_left(tails, value)",
    "            parent[i] = where[pos - 1] if pos else None",
    "            if pos == len(tails):",
    "                tails.append(value)",
    "                where.append(i)",
    "            else:",
    "                tails[pos] = value",
    "                where[pos] = i",
    "        else:",
    "            for j in range(i):",
    "                if values[j] < value and lengths[j] + 1 > lengths[i]:",
    "                    lengths[i] = lengths[j] + 1",
    "                    parent[i] = j",
    "    end = where[-1] if fast and where else max(range(n), key=lambda i: lengths[i], default=None)",
    "    indices = []",
    "    while end is not None:",
    "        indices.append(end)",
    "        end = parent[end]",
    "    indices.reverse()",
    "    return {\"length\": len(indices), \"indices\": indices, \"sequence\": [values[i] for i in indices]}"
  ],
  "tails": [
    "from bisect import bisect_left",
    "",
    "def lis(values, fast=True):",
    "    # Strictly increasing: equal values replace a tail, never extend it.",
    "    n = len(values)",
    "    lengths, parent = [1] * n, [None] * n",
    "    tails, where = [], []",
    "    for i, value in enumerate(values):",
    "        if fast:",
    "            pos = bisect_left(tails, value)",
    "            parent[i] = where[pos - 1] if pos else None",
    "            if pos == len(tails):",
    "                tails.append(value)",
    "                where.append(i)",
    "            else:",
    "                tails[pos] = value",
    "                where[pos] = i",
    "        else:",
    "            for j in range(i):",
    "                if values[j] < value and lengths[j] + 1 > lengths[i]:",
    "                    lengths[i] = lengths[j] + 1",
    "                    parent[i] = j",
    "    end = where[-1] if fast and where else max(range(n), key=lambda i: lengths[i], default=None)",
    "    indices = []",
    "    while end is not None:",
    "        indices.append(end)",
    "        end = parent[end]",
    "    indices.reverse()",
    "    return {\"length\": len(indices), \"indices\": indices, \"sequence\": [values[i] for i in indices]}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:12,min:-99,max:120});}
  function record(mode,values){const t=P.recorder(codes,mode);validate(values);const n=values.length,fast=mode==='tails',lengths=Array(n).fill(1),parent=Array(n).fill(null),tails=[],where=[],indices=[];
    const emit=(line,caption,i=null,changed=null,extra={})=>t.emit(line,caption,{lengths,parent,tails,where,lanes:[P.lane('Input order',values,i===null?[]:[i]),P.lane(fast?'Minimum possible tail per length':'Best increasing length ending at index',fast?tails:lengths,[],changed===null?[]:[changed]),P.lane('Predecessor indices',parent)],...extra});emit('tails, where = [], []','An increasing subsequence preserves input order; strict means equal values cannot extend it.');for(let i=0;i<n;i++){const value=values[i];if(fast){let lo=0,hi=tails.length;while(lo<hi){const mid=(lo+hi)>>1;if(tails[mid]<value)lo=mid+1;else hi=mid;}const pos=lo;emit('pos = bisect_left(tails, value)',`Lower bound places ${value} at tail position ${pos}; tails are summaries, not necessarily one subsequence.`,i);parent[i]=pos?where[pos-1]:null;if(pos===tails.length){tails.push(value);where.push(i);emit('where.append(i)','Extend the best length and save its endpoint.',i,pos);}else{tails[pos]=value;where[pos]=i;emit('where[pos] = i','Replace a tail without changing that length; predecessor links keep a real route.',i,pos);}}else for(let j=0;j<i;j++)if(values[j]<value&&lengths[j]+1>lengths[i]){lengths[i]=lengths[j]+1;parent[i]=j;emit('parent[i] = j','A smaller earlier value extends the best sequence ending here.',i,i);}}
    let end=fast&&where.length?where.at(-1):n?lengths.indexOf(Math.max(...lengths)):null;while(end!==null){indices.push(end);emit('indices.append(end)','Follow predecessor indices back through one real increasing subsequence.');end=parent[end];}indices.reverse();const result={length:indices.length,indices,sequence:indices.map(i=>values[i])};emit('return {"length": len(indices), "indices": indices, "sequence": [values[i] for i in indices]}','Finished; selected indices increase and selected values strictly increase.',null,null,{finished:true,result,metrics:{'LIS length':result.length},lanes:[P.lane('Chosen indices',indices),P.lane('Chosen values',result.sequence)]});return t.steps;
  }
  const solutions=[
  {
    "slug": "longest-continuous-increasing-subsequence",
    "title": "Longest Continuous Increasing Subsequence",
    "difficulty": "Easy",
    "fn": "continuous_lis",
    "problem": "Return the longest strictly increasing contiguous run length.",
    "brute": "Try every starting index and extend until the run stops increasing.",
    "bruteCode": "def continuous_lis(nums):\n    best=0\n    for i in range(len(nums)):\n        j=i+1\n        while j<len(nums) and nums[j]>nums[j-1]:j+=1\n        best=max(best,j-i)\n    return best",
    "bruteCost": "O(N²) time, O(1) auxiliary and scalar output.",
    "optimal": "Carry the current run length, resetting to1 on a non-increase.",
    "optimalCode": "def continuous_lis(nums):\n    best=current=0\n    for i,value in enumerate(nums):\n        current=current+1 if i and value>nums[i-1] else 1\n        best=max(best,current)\n    return best",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output.",
    "hints": [
      "Contiguous is a stronger requirement than subsequence.",
      "Only the previous value decides whether this run extends."
    ],
    "trace": [
      [
        "[1,3,5,4,7]",
        "Run1,3,5 has length3",
        "3"
      ],
      [
        "Equal adjacent values",
        "Strict increase breaks",
        "Reset to1"
      ]
    ],
    "edges": "Empty extension, one value, duplicates and decreasing data.",
    "follow": "Why does a general LIS need more state?"
  },
  {
    "slug": "maximum-ascending-subarray-sum",
    "title": "Maximum Ascending Subarray Sum",
    "difficulty": "Easy",
    "fn": "ascending_sum",
    "problem": "Given positive integers, return the largest sum of a strictly ascending contiguous subarray.",
    "brute": "Try every starting point and accumulate its ascending run.",
    "bruteCode": "def ascending_sum(nums):\n    best=0\n    for i in range(len(nums)):\n        total=nums[i];best=max(best,total)\n        for j in range(i+1,len(nums)):\n            if nums[j]<=nums[j-1]:break\n            total+=nums[j];best=max(best,total)\n    return best",
    "bruteCost": "O(N²) time, O(1) auxiliary and scalar output.",
    "optimal": "For positive values, the whole current ascending run is best among its suffixes.",
    "optimalCode": "def ascending_sum(nums):\n    current=best=0\n    for i,value in enumerate(nums):\n        current=current+value if i and value>nums[i-1] else value\n        best=max(best,current)\n    return best",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output; positivity is required for this simple recurrence.",
    "hints": [
      "Use the official positive-value contract.",
      "A non-increase starts a new run."
    ],
    "trace": [
      [
        "[10,20,30,5,10,50]",
        "Runs sum60 and65",
        "65"
      ],
      [
        "Equal values",
        "Cannot extend strict ascent",
        "Start again"
      ]
    ],
    "edges": "One value and all decreasing; negative values require a different recurrence.",
    "follow": "Allow negative values and preserve the option to start a shorter suffix."
  },
  {
    "slug": "longest-increasing-subsequence",
    "title": "Longest Increasing Subsequence",
    "difficulty": "Medium",
    "fn": "lis_length",
    "problem": "Return the length of a strictly increasing subsequence, preserving original index order.",
    "brute": "Enumerate all subsets of positions and test strict increase.",
    "bruteCode": "def lis_length(nums):\n    best=0\n    for mask in range(1<<len(nums)):\n        chosen=[x for i,x in enumerate(nums) if mask>>i&1]\n        if all(chosen[i-1]<chosen[i] for i in range(1,len(chosen))):best=max(best,len(chosen))\n    return best",
    "bruteCost": "O(N·2^N) time, O(N) candidate work and scalar output.",
    "optimal": "A lower-bound tail replacement preserves the smallest last value for each feasible length.",
    "optimalCode": "from bisect import bisect_left\n\ndef lis(values, fast=True):\n    # Strictly increasing: equal values replace a tail, never extend it.\n    n = len(values)\n    lengths, parent = [1] * n, [None] * n\n    tails, where = [], []\n    for i, value in enumerate(values):\n        if fast:\n            pos = bisect_left(tails, value)\n            parent[i] = where[pos - 1] if pos else None\n            if pos == len(tails):\n                tails.append(value)\n                where.append(i)\n            else:\n                tails[pos] = value\n                where[pos] = i\n        else:\n            for j in range(i):\n                if values[j] < value and lengths[j] + 1 > lengths[i]:\n                    lengths[i] = lengths[j] + 1\n                    parent[i] = j\n    end = where[-1] if fast and where else max(range(n), key=lambda i: lengths[i], default=None)\n    indices = []\n    while end is not None:\n        indices.append(end)\n        end = parent[end]\n    indices.reverse()\n    return {\"length\": len(indices), \"indices\": indices, \"sequence\": [values[i] for i in indices]}\n\ndef lis_length(nums):\n    return lis(nums)[\"length\"]",
    "optimalCost": "O(N log(N+1)) time, O(N) tails/parents/reconstruction work and scalar wrapper output.",
    "hints": [
      "A smaller tail leaves more options for later values.",
      "Use lower bound for strict increase, not upper bound."
    ],
    "trace": [
      [
        "[10,9,2,5,3,7,101,18]",
        "One LIS is2,3,7,18",
        "Length4"
      ],
      [
        "[2,2,2]",
        "Equal tails replace",
        "Length1"
      ]
    ],
    "edges": "Empty input, decreasing data, duplicates and negative values.",
    "follow": "Recover an actual sequence rather than returning the tails array."
  },
  {
    "slug": "number-of-longest-increasing-subsequence",
    "title": "Number of Longest Increasing Subsequence",
    "difficulty": "Medium",
    "fn": "number_lis",
    "problem": "Count index-distinct longest strictly increasing subsequences.",
    "brute": "Enumerate increasing position subsets and count those of greatest valid length.",
    "bruteCode": "def number_lis(nums):\n    best=count=0\n    for mask in range(1,1<<len(nums)):\n        values=[x for i,x in enumerate(nums) if mask>>i&1]\n        if all(values[i-1]<values[i] for i in range(1,len(values))):\n            if len(values)>best:best,count=len(values),1\n            elif len(values)==best:count+=1\n    return count",
    "bruteCost": "O(N·2^N) time, O(N) temporary candidate storage, scalar output.",
    "optimal": "Each endpoint stores its best length and how many ways attain that length.",
    "optimalCode": "def number_lis(nums):\n    n=len(nums);length=[1]*n;ways=[1]*n\n    for i in range(n):\n        for j in range(i):\n            if nums[j]<nums[i]:\n                if length[j]+1>length[i]:length[i],ways[i]=length[j]+1,ways[j]\n                elif length[j]+1==length[i]:ways[i]+=ways[j]\n    best=max(length,default=0)\n    return sum(count for size,count in zip(length,ways) if size==best)",
    "optimalCost": "O(N²) time, O(N) auxiliary counts/lengths and scalar output.",
    "hints": [
      "Length alone loses how many ways tie.",
      "A better length replaces the count; an equal length adds it."
    ],
    "trace": [
      [
        "[1,3,5,4,7]",
        "1,3,5,7 and1,3,4,7",
        "2"
      ],
      [
        "[2,2,2]",
        "Each singleton is a length1 LIS",
        "3"
      ]
    ],
    "edges": "Empty extension, duplicate values at different indices and large counts.",
    "follow": "Can a Fenwick tree store both best length and count?"
  },
  {
    "slug": "russian-doll-envelopes",
    "title": "Russian Doll Envelopes",
    "difficulty": "Hard",
    "fn": "envelopes",
    "problem": "Nest envelopes only when both width and height strictly increase. Return the maximum chain length.",
    "brute": "Sort by width and compute quadratic DP over valid two-dimensional predecessors.",
    "bruteCode": "def envelopes(items):\n    order=sorted(items);dp=[1]*len(order)\n    for i,(w,h) in enumerate(order):\n        for j in range(i):\n            if order[j][0]<w and order[j][1]<h:dp[i]=max(dp[i],dp[j]+1)\n    return max(dp,default=0)",
    "bruteCost": "O(N²) time, O(N) sorted copy/DP work and scalar output.",
    "optimal": "Sort width ascending and height descending on equal widths, then run strict LIS on heights.",
    "optimalCode": "from bisect import bisect_left\n\ndef envelopes(items):\n    tails=[]\n    for w,h in sorted(items,key=lambda item:(item[0],-item[1])):\n        i=bisect_left(tails,h)\n        if i==len(tails):tails.append(h)\n        else:tails[i]=h\n    return len(tails)",
    "optimalCost": "O(N log(N+1)) time and O(N) sorted/tail storage, scalar output.",
    "hints": [
      "Equal widths must never extend each other.",
      "Descending equal-width heights enforce that before one-dimensional LIS."
    ],
    "trace": [
      [
        "[[5,4],[6,4],[6,7],[2,3]]",
        "[2,3]→[5,4]→[6,7]",
        "3"
      ],
      [
        "Equal widths6",
        "Descending heights prevents a false chain",
        "Strict nesting preserved"
      ]
    ],
    "edges": "Identical envelopes, equal dimensions and empty extension.",
    "follow": "Return the envelope indices in one optimal nesting."
  }
];
  const practice=[
  [
    "Longest Continuous Increasing Subsequence",
    "Easy",
    "longest-continuous-increasing-subsequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximum Ascending Subarray Sum",
    "Easy",
    "maximum-ascending-subarray-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Squares of a Sorted Array",
    "Easy",
    "squares-of-a-sorted-array",
    "Ordered-data prerequisite"
  ],
  [
    "Longest Increasing Subsequence",
    "Medium",
    "longest-increasing-subsequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of Longest Increasing Subsequence",
    "Medium",
    "number-of-longest-increasing-subsequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Increasing Triplet Subsequence",
    "Medium",
    "increasing-triplet-subsequence",
    "Two minimum tails"
  ],
  [
    "Maximum Length of Pair Chain",
    "Medium",
    "maximum-length-of-pair-chain",
    "Chain ordering"
  ],
  [
    "Maximal Square",
    "Medium",
    "maximal-square",
    "Compare a different DP state"
  ],
  [
    "Russian Doll Envelopes",
    "Hard",
    "russian-doll-envelopes",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Make Array Strictly Increasing",
    "Hard",
    "make-array-strictly-increasing",
    "Replacement plus increasing-state optimization"
  ]
];
  const quiz=[
  {
    "question": "Can an LIS skip positions?",
    "options": [
      "Yes",
      "Never",
      "Only negative positions"
    ],
    "correct": 0,
    "why": "A subsequence may skip while preserving relative order."
  },
  {
    "question": "What happens to an equal tail in strict mode?",
    "options": [
      "A new length is always added",
      "It is replaced, not extended",
      "The input is rejected"
    ],
    "correct": 1,
    "why": "bisect_left finds the first value≥the new value."
  },
  {
    "question": "Is the tails array always a real LIS?",
    "options": [
      "Always",
      "Only if it contains duplicates",
      "No"
    ],
    "correct": 2,
    "why": "Different tail entries may come from incompatible histories."
  },
  {
    "question": "What supports reconstruction?",
    "options": [
      "Original-index predecessors",
      "Sorting tails again",
      "Only the final length"
    ],
    "correct": 0,
    "why": "Predecessor links preserve an actual subsequence route."
  },
  {
    "question": "What is fast-mode time?",
    "options": [
      "O(N²) always",
      "O(N log(N+1))",
      "O(log N) total"
    ],
    "correct": 1,
    "why": "There are N binary searches plus constant-time replacements."
  }
];
  const modes={
  "quadratic": {
    "label": "Quadratic endpoint DP",
    "fields": [
      "values"
    ]
  },
  "tails": {
    "label": "Binary-search minimum tails",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "Endpoint predecessors",
    "mode": "quadratic",
    "values": {
      "values": "10,9,2,5,3,7,101,18"
    }
  },
  {
    "label": "Tails and a real predecessor route",
    "mode": "tails",
    "values": {
      "values": "10,9,2,5,3,7,101,18"
    }
  },
  {
    "label": "Duplicates stay strict",
    "mode": "tails",
    "values": {
      "values": "2,2,2,2"
    }
  },
  {
    "label": "Empty input",
    "mode": "quadratic",
    "values": {
      "values": "[]"
    }
  }
];
  window.LISLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-lis",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:12,min:-99,max:120})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
