/* Greedy: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "intervals": [
    "def select_intervals(intervals):",
    "    # Valid half-open intervals start < end; retain original IDs.",
    "    order = sorted(range(len(intervals)), key=lambda i: (intervals[i][1], intervals[i][0], i))",
    "    chosen, last_end, checks = [], float(\"-inf\"), 0",
    "    for i in order:",
    "        start, end = intervals[i]",
    "        checks += 1",
    "        if start >= last_end:",
    "            chosen.append(i)",
    "            last_end = end",
    "    return {\"ids\": chosen, \"count\": len(chosen), \"checks\": checks}"
  ]
};
  function validate(a){if(!Array.isArray(a)||a.length>12||a.some(p=>!Array.isArray(p)||p.length!==2||p.some(x=>!Number.isInteger(x)||x< -20||x>20)||p[0]>=p[1]))throw new Error('Use up to12 integer [start,end] pairs in-20..20 with start<end.');}
  function record(mode,intervals){const t=P.recorder(codes,mode);validate(intervals);const order=intervals.map((_,i)=>i).sort((a,b)=>intervals[a][1]-intervals[b][1]||intervals[a][0]-intervals[b][0]||a-b),chosen=[];let lastEnd=-Infinity,checks=0;
    const emit=(line,caption,id=null,changed=false,extra={})=>t.emit(line,caption,{chosen,lastEnd,lanes:[P.lane('Earliest-finish order · original ID: [start,end)',order.map(i=>`${i}: [${intervals[i][0]},${intervals[i][1]})`),id===null||changed?[]:[order.indexOf(id)],id!==null&&changed?[order.indexOf(id)]:[]),P.lane('Selected original IDs',chosen)],variables:`Last selected end: ${lastEnd===-Infinity?'none':lastEnd}`,metrics:{'Compatibility checks':checks,'Selected intervals':chosen.length},...extra});
    emit('chosen, last_end, checks = [], float("-inf"), 0','Sort by earliest finish, then choose only compatible half-open intervals.');
    for(const i of order){const[start,end]=intervals[i];checks++;emit('checks += 1',`Check interval ${i}: start ${start} against last end ${lastEnd===-Infinity?'none':lastEnd}.`,i);if(start>=lastEnd){chosen.push(i);lastEnd=end;emit('last_end = end','Accept: among remaining compatible choices this one finishes earliest.',i,true);}}
    emit('return {"ids": chosen, "count": len(chosen), "checks": checks}','Maximum compatible interval count complete; this does not optimize arbitrary interval profit.',null,false,{finished:true,result:{ids:chosen,count:chosen.length,checks}});return t.steps;
  }
  const solutions=[
  {
    "slug": "assign-cookies",
    "title": "Assign Cookies",
    "difficulty": "Easy",
    "fn": "cookies",
    "problem": "Each child has a minimum cookie size; each cookie serves one child. Maximize satisfied children.",
    "brute": "Try assigning or skipping each cookie and retain the best count.",
    "bruteCode": "def cookies(greed, sizes):\n    def visit(i, used):\n        if i == len(sizes):\n            return 0\n        best = visit(i + 1, used)\n        for child, need in enumerate(greed):\n            if child not in used and sizes[i] >= need:\n                best = max(best, 1 + visit(i + 1, used | {child}))\n        return best\n    return visit(0, set())",
    "bruteCost": "O((G+1)^S(G+S)) conservative time, O(GS) peak copied-set/frame storage, scalar output.",
    "optimal": "Sort both lists; give the smallest usable cookie to the least demanding remaining child.",
    "optimalCode": "def cookies(greed, sizes):\n    g, s = sorted(greed), sorted(sizes)\n    child = 0\n    for size in s:\n        if child < len(g) and size >= g[child]:\n            child += 1\n    return child",
    "optimalCost": "O(G log(G+1)+S log(S+1)) time, O(G+S) sorted-copy storage, scalar output.",
    "hints": [
      "Which child can use the smallest cookie?",
      "Saving a larger cookie cannot hurt a later, more demanding child."
    ],
    "trace": [
      [
        "Greed[1,2,3], cookies[1,1]",
        "Serve child needing1",
        "Count1"
      ],
      [
        "Second cookie1",
        "Cannot serve needs2 or3",
        "Return1"
      ]
    ],
    "edges": "Empty lists, duplicate sizes and cookies too small.",
    "follow": "Explain an exchange argument instead of assuming sorting proves correctness."
  },
  {
    "slug": "can-place-flowers",
    "title": "Can Place Flowers",
    "difficulty": "Easy",
    "fn": "flowers",
    "problem": "Given a valid0/1 flowerbed with no adjacent existing flowers, can at least n additional flowers be planted without adjacency?",
    "brute": "Try planting or skipping at every legal empty position.",
    "bruteCode": "def flowers(bed, n):\n    def visit(i, remaining):\n        if remaining <= 0:\n            return True\n        if i == len(bed):\n            return False\n        if visit(i + 1, remaining):\n            return True\n        if bed[i] == 0 and (i == 0 or bed[i-1] == 0) and (i+1 == len(bed) or bed[i+1] == 0):\n            bed[i] = 1\n            answer = visit(i + 1, remaining - 1)\n            bed[i] = 0\n            return answer\n        return False\n    return visit(0, n)",
    "bruteCost": "O(2^L) time upper bound, O(L) recursion and scalar output; temporary edits are restored.",
    "optimal": "Plant in the earliest legal slot. Moving the first new flower left cannot reduce room for later flowers.",
    "optimalCode": "def flowers(bed, n):\n    work = bed.copy()\n    for i in range(len(work)):\n        if not work[i] and (i == 0 or not work[i-1]) and (i+1 == len(work) or not work[i+1]):\n            work[i] = 1\n            n -= 1\n    return n <= 0",
    "optimalCost": "O(L) time and O(L) copied work; scalar output. Mutating an authorized input could remove the copy.",
    "hints": [
      "What is the earliest legal slot?",
      "Compare any feasible first placement with that slot."
    ],
    "trace": [
      [
        "[1,0,0,0,1], n1",
        "Only index2 is legal",
        "Plant there"
      ],
      [
        "Neighbors remain separated",
        "One placement meets the request",
        "True"
      ]
    ],
    "edges": "n0, an empty bed, singleton beds and endpoints.",
    "follow": "Return planted positions while preserving the input."
  },
  {
    "slug": "non-overlapping-intervals",
    "title": "Non-overlapping Intervals",
    "difficulty": "Medium",
    "fn": "erase_overlap",
    "problem": "Remove the fewest intervals so the remaining half-open intervals do not overlap. Touching endpoints are compatible.",
    "brute": "Enumerate every retained subset and test compatibility after sorting it.",
    "bruteCode": "from itertools import combinations\n\ndef erase_overlap(intervals):\n    best = 0\n    for k in range(len(intervals)+1):\n        for chosen in combinations(intervals, k):\n            order = sorted(chosen)\n            if all(order[i-1][1] <= order[i][0] for i in range(1, len(order))):\n                best = max(best, k)\n    return len(intervals) - best",
    "bruteCost": "O(2^N N log(N+1)) time, O(N) peak subset/sorted work, scalar output.",
    "optimal": "Keep a maximum-size compatible set by earliest finish, then remove everything else.",
    "optimalCode": "def select_intervals(intervals):\n    # Valid half-open intervals start < end; retain original IDs.\n    order = sorted(range(len(intervals)), key=lambda i: (intervals[i][1], intervals[i][0], i))\n    chosen, last_end, checks = [], float(\"-inf\"), 0\n    for i in order:\n        start, end = intervals[i]\n        checks += 1\n        if start >= last_end:\n            chosen.append(i)\n            last_end = end\n    return {\"ids\": chosen, \"count\": len(chosen), \"checks\": checks}\n\ndef erase_overlap(intervals):\n    return len(intervals) - select_intervals(intervals)[\"count\"]",
    "optimalCost": "O(N log(N+1)) time, O(N) sorted-ID and returned selection work, scalar final output.",
    "hints": [
      "Minimum removals equals N minus maximum retained count.",
      "Use finish time, not shortest duration."
    ],
    "trace": [
      [
        "[[1,2],[2,3],[1,3]]",
        "Keep[1,2] then[2,3]",
        "2 retained"
      ],
      [
        "N3 minus2",
        "Remove[1,3]",
        "1 removal"
      ]
    ],
    "edges": "Empty input, duplicates, nested intervals and touching endpoints.",
    "follow": "Why does earliest finish fail if intervals have different profits?"
  },
  {
    "slug": "jump-game",
    "title": "Jump Game",
    "difficulty": "Medium",
    "fn": "can_jump",
    "problem": "A nonnegative array gives each index’s maximum forward jump. Decide whether the last index is reachable; official input is nonempty.",
    "brute": "Recursively try every legal jump from the current index.",
    "bruteCode": "def can_jump(nums):\n    if not nums:\n        return False\n    def visit(i):\n        if i >= len(nums)-1:\n            return True\n        return any(visit(j) for j in range(i+1, min(len(nums), i+nums[i]+1)))\n    return visit(0)",
    "bruteCost": "Exponential path exploration in the worst case, O(N) live recursion and scalar output.",
    "optimal": "Maintain the farthest reachable index. Every processed reachable index can extend that frontier.",
    "optimalCode": "def can_jump(nums):\n    if not nums:\n        return False\n    farthest = 0\n    for i, jump in enumerate(nums):\n        if i > farthest:\n            return False\n        farthest = max(farthest, i+jump)\n        if farthest >= len(nums)-1:\n            return True\n    return False",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output.",
    "hints": [
      "Do you need every route, or just a reachable frontier?",
      "An index beyond the frontier cannot help extend it."
    ],
    "trace": [
      [
        "[2,3,1,1,4]",
        "Index0 reaches2; index1 reaches4",
        "Goal reachable"
      ],
      [
        "[3,2,1,0,4]",
        "Frontier stops at3",
        "False"
      ]
    ],
    "edges": "One value, zeros, a blocking zero and jumps beyond the last index.",
    "follow": "Return a route or the minimum number of jumps."
  },
  {
    "slug": "candy",
    "title": "Candy",
    "difficulty": "Hard",
    "fn": "candy",
    "problem": "Give each child at least one candy; a child with higher rating than an adjacent child needs more candies. Minimize total candies.",
    "brute": "Repeatedly repair every violated adjacent constraint until no candy count changes.",
    "bruteCode": "def candy(ratings):\n    amounts = [1] * len(ratings)\n    while True:\n        changed = False\n        for i in range(len(ratings)):\n            need = 1\n            if i and ratings[i] > ratings[i-1]:\n                need = max(need, amounts[i-1]+1)\n            if i+1 < len(ratings) and ratings[i] > ratings[i+1]:\n                need = max(need, amounts[i+1]+1)\n            if need > amounts[i]:\n                amounts[i], changed = need, True\n        if not changed:\n            return sum(amounts)",
    "bruteCost": "O(N²) time upper bound across local propagation passes, O(N) work and scalar output.",
    "optimal": "Left-to-right satisfies left-neighbor rises; right-to-left raises counts only when the right neighbor requires it.",
    "optimalCode": "def candy(ratings):\n    amounts = [1] * len(ratings)\n    for i in range(1, len(ratings)):\n        if ratings[i] > ratings[i-1]:\n            amounts[i] = amounts[i-1]+1\n    for i in range(len(ratings)-2, -1, -1):\n        if ratings[i] > ratings[i+1]:\n            amounts[i] = max(amounts[i], amounts[i+1]+1)\n    return sum(amounts)",
    "optimalCost": "O(N) time and O(N) auxiliary, scalar output.",
    "hints": [
      "The left and right constraints can be solved separately.",
      "A later repair must preserve the earlier lower bound."
    ],
    "trace": [
      [
        "Ratings[1,0,2]",
        "Left pass[1,1,2]",
        "Right pass raises first to2"
      ],
      [
        "Candies[2,1,2]",
        "Both neighbors are satisfied",
        "Total5"
      ]
    ],
    "edges": "Equal ratings impose no extra inequality, peaks, valleys and empty extension.",
    "follow": "Can slope lengths reduce auxiliary storage to O(1)?"
  }
];
  const practice=[
  [
    "Assign Cookies",
    "Easy",
    "assign-cookies",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Can Place Flowers",
    "Easy",
    "can-place-flowers",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Lemonade Change",
    "Easy",
    "lemonade-change",
    "Preserve small change"
  ],
  [
    "Non-overlapping Intervals",
    "Medium",
    "non-overlapping-intervals",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Jump Game",
    "Medium",
    "jump-game",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Jump Game II",
    "Medium",
    "jump-game-ii",
    "Reachability layers"
  ],
  [
    "Gas Station",
    "Medium",
    "gas-station",
    "Discard impossible starts"
  ],
  [
    "Minimum Number of Arrows to Burst Balloons",
    "Medium",
    "minimum-number-of-arrows-to-burst-balloons",
    "Endpoint exchange"
  ],
  [
    "Partition Labels",
    "Medium",
    "partition-labels",
    "Last-occurrence boundary"
  ],
  [
    "Candy",
    "Hard",
    "candy",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "What is this interval objective?",
    "options": [
      "Maximum compatible count",
      "Maximum total arbitrary profit",
      "Earliest starting session"
    ],
    "correct": 0,
    "why": "The exchange proof is for unweighted count."
  },
  {
    "question": "When can an interval start?",
    "options": [
      "Strictly after last_end only",
      "At or after last_end",
      "At any earlier time"
    ],
    "correct": 1,
    "why": "Half-open intervals permit endpoint equality."
  },
  {
    "question": "Why is earliest finish safe?",
    "options": [
      "It is always shortest",
      "It always starts first",
      "It leaves all later options available in an exchanged optimum"
    ],
    "correct": 2,
    "why": "A no-later finish cannot block a later compatible interval."
  },
  {
    "question": "What dominates time?",
    "options": [
      "Sorting",
      "The constant-size end variable",
      "Path reconstruction"
    ],
    "correct": 0,
    "why": "The scan is linear after the O(N log N) sort."
  },
  {
    "question": "What changes with arbitrary profits?",
    "options": [
      "Nothing",
      "The count proof no longer solves the objective",
      "Only the tie breaker"
    ],
    "correct": 1,
    "why": "A single long valuable interval can beat several short low-value ones."
  }
];
  const modes={
  "intervals": {
    "label": "Earliest-finish interval selection",
    "fields": [
      "intervals"
    ]
  }
};
  const samples=[
  {
    "label": "Competing intervals",
    "mode": "intervals",
    "values": {
      "intervals": "[[0,3],[1,2],[2,4],[3,5],[4,6]]"
    }
  },
  {
    "label": "Touching and tied finishes",
    "mode": "intervals",
    "values": {
      "intervals": "[[0,2],[1,2],[2,3],[3,4]]"
    }
  },
  {
    "label": "Empty schedule",
    "mode": "intervals",
    "values": {
      "intervals": "[]"
    }
  }
];
  window.GreedyLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"greedy",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('intervals',t=>{const a=P.json(t);validate(a);return a;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
