/* Backtracking: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "subsets": [
    "def subsets(values):",
    "    # Contract: distinct values; input order defines output order.",
    "    path, output = [], []",
    "    def visit(start):",
    "        output.append(path.copy())",
    "        for i in range(start, len(values)):",
    "            path.append(values[i])",
    "            visit(i + 1)",
    "            path.pop()",
    "    visit(0)",
    "    return output"
  ],
  "permutations": [
    "def permutations(values):",
    "    # Contract: distinct values; use positions once per path.",
    "    path, output, used = [], [], [False] * len(values)",
    "    def visit():",
    "        if len(path) == len(values):",
    "            output.append(path.copy())",
    "            return",
    "        for i in range(len(values)):",
    "            if used[i]:",
    "                continue",
    "            used[i] = True",
    "            path.append(values[i])",
    "            visit()  # Explore this chosen prefix.",
    "            path.pop()",
    "            used[i] = False",
    "    visit()",
    "    return output"
  ]
};
  function validateValues(values,mode){K.validateNumbers(values,{limit:mode==='permutations'?5:8,min:-9,max:9});if(new Set(values).size!==values.length)throw new Error('Use distinct values; duplicate-aware search is a separate follow-up.');}
  function record(mode,values){const t=A.trace(codes,mode,null,'Choose, explore, undo');validateValues(values,mode);const path=[],output=[],used=Array(values.length).fill(false),frames=[];
    const emit=(line,caption,index=null,changed=false,extra={})=>t.emit(line,caption,{path,used,frames,outputCount:output.length,lanes:[A.lane('Candidate values',values,index!==null&&!changed?[index]:[],index!==null&&changed?[index]:[]),A.lane('Current path · mutable work',path),A.lane('Position used · permutation mode',used),A.lane('Recent copied answers · last 8',output.slice(-8))],metrics:{'Saved answers':output.length,'Active calls':frames.length},...extra});
    function visit(start=0){frames.push(start);if(mode==='subsets'){output.push(path.slice());emit('output.append(path.copy())','Save a separate copy at every subset node, including the empty subset.');}else if(path.length===values.length){output.push(path.slice());emit('output.append(path.copy())','A full permutation is a leaf: save a separate copy.');frames.pop();return;}for(let i=mode==='subsets'?start:0;i<values.length;i++){if(mode==='permutations'&&used[i]){emit('continue','This position is already on the current path: skip it.',i);continue;}if(mode==='permutations'){used[i]=true;emit('used[i] = True','Reserve this position for the current branch.',i,true);}path.push(values[i]);emit('path.append(values[i])','Choose: extend the shared working path.',i,true);emit(mode==='subsets'?'visit(i + 1)':'visit()  # Explore this chosen prefix.','Explore the smaller remaining choice space.',i);visit(i+1);path.pop();emit('path.pop()','Undo: remove exactly the choice made by this frame.',i,true);if(mode==='permutations'){used[i]=false;emit('used[i] = False','Release this position before trying the next sibling branch.',i,true);}}frames.pop();}
    emit(mode==='subsets'?'path, output = [], []':'path, output, used = [], [], [False] * len(values)','Create one working path; copied answers will outlive it.');visit();emit('return output','Search complete. The work path is empty again and every saved answer is independent.',null,false,{finished:true,result:output,lanes:[A.lane('All copied answers',output),A.lane('Restored working path',path),A.lane('Restored used flags',used)]});return t.steps;
  }
  const solutions=[
  {
    "title": "Binary Watch",
    "difficulty": "Easy",
    "slug": "binary-watch",
    "fn": "read_watch",
    "problem": "A watch has4 hour LEDs and6 minute LEDs. Return valid h:mm times with exactly turned_on lit LEDs.",
    "hints": [
      "Each LED position can be chosen or skipped.",
      "Alternatively enumerate the 12×60 valid times and count their set bits."
    ],
    "brute": "Explore all ten LED decisions, accumulating selected hour/minute weights, then reject invalid times.",
    "bruteCode": "def read_watch(turned_on):\n    output, weights = [], [1,2,4,8,1,2,4,8,16,32]\n    def visit(i, used, hour, minute):\n        if used > turned_on:\n            return\n        if i == 10:\n            if used == turned_on and hour < 12 and minute < 60:\n                output.append(f\"{hour}:{minute:02d}\")\n            return\n        visit(i+1, used, hour, minute)\n        visit(i+1, used+1, hour+weights[i] if i<4 else hour, minute+weights[i] if i>=4 else minute)\n    visit(0,0,0,0)\n    return sorted(output)",
    "bruteCost": "O(2^L+K log(K+1)) time with L=10, O(L) recursion plus O(K) output/sorting storage. Actual watch sizes are constant.",
    "optimal": "Enumerate only valid hours/minutes; compare their bit counts with the LED budget. This replaces a search over LED assignments with a compact valid-state enumeration.",
    "optimalCode": "def read_watch(turned_on):\n    return sorted(f\"{h}:{m:02d}\" for h in range(12) for m in range(60)\n                  if h.bit_count() + m.bit_count() == turned_on)",
    "optimalCost": "720 fixed-size candidates, O(1) working space aside from O(K) output and sorting storage. General counting includes bit-count and sort costs.",
    "trace": [
      [
        "turned_on0",
        "Only all LEDs off",
        "[\"0:00\"]"
      ],
      [
        "turned_on1",
        "Choose one hour/minute bit that stays valid",
        "10 times"
      ]
    ],
    "edges": "0 LEDs, impossible counts, leading zero only for minutes and unordered official output.",
    "follow": "If the display range grows, when does direct subset selection become preferable?"
  },
  {
    "title": "Sum of All Subset XOR Totals",
    "difficulty": "Easy",
    "slug": "sum-of-all-subset-xor-totals",
    "fn": "subset_xor_sum",
    "problem": "For every subset of a nonempty nonnegative integer list, XOR its values and sum the totals. The empty subset contributes0.",
    "hints": [
      "Choose/skip updates one current XOR.",
      "A bit present in at least one number is set in exactly half of all subset XORs."
    ],
    "brute": "Explore both choices per position and add the XOR at every leaf.",
    "bruteCode": "def subset_xor_sum(nums):\n    def visit(i, current):\n        if i == len(nums):\n            return current\n        return visit(i+1, current) + visit(i+1, current ^ nums[i])\n    return visit(0, 0)",
    "bruteCost": "O(2^N) time, O(N) recursion, scalar output; fixed-width arithmetic model.",
    "optimal": "OR all values to learn which bits occur. Each occurring bit contributes in 2^(N-1) subsets; multiply the OR by that factor.",
    "optimalCode": "def subset_xor_sum(nums):\n    if not nums:\n        return 0\n    mask = 0\n    for value in nums:\n        mask |= value\n    return mask * (1 << (len(nums) - 1))",
    "optimalCost": "O(N) word operations, O(1) auxiliary words and scalar output. Python big integers add bit-length-dependent costs.",
    "trace": [
      [
        "[1,3]",
        "Subset XORs 0,1,3,2",
        "Sum6"
      ],
      [
        "OR is3; N2",
        "Each set bit appears in half of4 subsets",
        "3×2=6"
      ]
    ],
    "edges": "Zero values, repeated values as separate positions, one value; empty input returns0 as an extension.",
    "follow": "Prove the half-subsets claim by pairing subsets that differ at one chosen set-bit position."
  },
  {
    "title": "Subsets",
    "difficulty": "Medium",
    "slug": "subsets",
    "problem": "Given distinct integers, return all subsets, including the empty set. Order does not matter.",
    "hints": [
      "Each position has two choices: skip or include.",
      "Undo a choice before exploring the next branch."
    ],
    "brute": "For each bit mask from 0 to 2ⁿ - 1, inspect all n positions. Bit i says whether position i belongs to the subset.",
    "bruteCode": "def subsets(nums):\n    result = []\n    for mask in range(1 << len(nums)):\n        current = []\n        for i, value in enumerate(nums):\n            if mask & (1 << i):\n                current.append(value)\n        result.append(current)\n    return result",
    "bruteCost": "O((n + 1)2ⁿ) time, O(n) working space excluding O((n + 1)2ⁿ) output. This bound includes n = 0; use the fixed-cost bit-mask model for the count.",
    "optimal": "Build choices incrementally with backtracking: choose, recurse, undo. This avoids scanning every position per result, but copying all outputs still costs Θ(n2ⁿ) for n >= 1.",
    "optimalCode": "def subsets(nums):\n    result, path = [], []\n    def visit(i):\n        if i == len(nums):\n            result.append(path.copy())  # Save a snapshot.\n            return\n        visit(i + 1)                   # Skip nums[i].\n        path.append(nums[i])           # Choose it.\n        visit(i + 1)\n        path.pop()                     # Undo it.\n    visit(0)\n    return result",
    "optimalCost": "O((n + 1)2ⁿ) time and output storage, O(n + 1) auxiliary space for path and frames. It improves shared-prefix work, not the asymptotic output bound.",
    "trace": [
      [
        "nums = [1,2]",
        "skip 1, then skip/include 2",
        "[], [2]"
      ],
      [
        "include 1",
        "skip/include 2",
        "[1], [1,2]"
      ],
      [
        "undo each choice",
        "path is empty again",
        "4 independent lists"
      ]
    ],
    "edges": "[] returns [[]]. Distinct input is required; duplicate values need an additional duplicate-handling rule.",
    "follow": "Why copy path? Appending the same mutable list would make every saved answer change together."
  },
  {
    "title": "Permutations",
    "difficulty": "Medium",
    "slug": "permutations",
    "fn": "permute",
    "problem": "Return all orderings of distinct input values. A value position may appear only once per ordering.",
    "hints": [
      "Generating all N-length products then filtering repeats is wasteful.",
      "A used-position array rejects repeats before descending."
    ],
    "brute": "Generate every N-position product and retain only sequences with N distinct positions.",
    "bruteCode": "from itertools import product\n\ndef permute(nums):\n    return [list(p) for p in product(nums, repeat=len(nums)) if len(set(p)) == len(nums)]",
    "bruteCost": "O(N·N^N) time for N>0, O(N) temporary candidate work plus Θ(N·N!) output; [] yields [[]].",
    "optimal": "Choose an unused position, recurse, then pop the value and release that position. Copy the path only at complete leaves.",
    "optimalCode": "def permutations(values):\n    # Contract: distinct values; use positions once per path.\n    path, output, used = [], [], [False] * len(values)\n    def visit():\n        if len(path) == len(values):\n            output.append(path.copy())\n            return\n        for i in range(len(values)):\n            if used[i]:\n                continue\n            used[i] = True\n            path.append(values[i])\n            visit()  # Explore this chosen prefix.\n            path.pop()\n            used[i] = False\n    visit()\n    return output\n\ndef permute(nums):\n    return permutations(nums)",
    "optimalCost": "O(N·N!) time and returned elements, O(N) live auxiliary frames/path/flags beyond output. Saving snapshots in the lab costs extra.",
    "trace": [
      [
        "[1,2,3]",
        "Choose1 then2 then3",
        "Save[1,2,3]"
      ],
      [
        "Undo3, undo2; choose3 then2",
        "Sibling branch reuses released positions",
        "Save[1,3,2]"
      ]
    ],
    "edges": "Empty input gives one empty permutation; one value; duplicates need a different skip rule.",
    "follow": "How do sorted candidates and a previous-equal-position rule avoid duplicate permutations?"
  },
  {
    "title": "N-Queens",
    "difficulty": "Hard",
    "slug": "n-queens",
    "problem": "Place n queens on an n × n board so none share a row, column, or diagonal. Return every board as strings, for n >= 1.",
    "hints": [
      "Place one queen per row.",
      "Keep sets for occupied columns, row-column, and row+column diagonals."
    ],
    "brute": "Try every column in every row, allowing even conflicting choices, then check each completed candidate for attacking pairs.",
    "bruteCode": "def solve_n_queens(n):\n    if n < 1:\n        raise ValueError(\"n must be positive\")\n    result, cols = [], []\n    def visit():\n        if len(cols) == n:\n            for r in range(n):\n                for s in range(r):\n                    if cols[r] == cols[s] or abs(cols[r] - cols[s]) == r - s:\n                        return\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in cols])\n            return\n        for c in range(n):\n            cols.append(c)\n            visit()\n            cols.pop()\n    visit()\n    return result",
    "bruteCost": "O(nⁿ · n²) time as an upper bound: nⁿ complete candidates with up to O(n²) pair checks. O(n) auxiliary space excluding O(Sn²) returned board characters, where S is the solution count.",
    "optimal": "Prune a branch as soon as it conflicts. A set stores unique values; membership checks are expected O(1), and removing the three markers undoes the choice.",
    "optimalCode": "def solve_n_queens(n):\n    if n < 1:\n        raise ValueError(\"n must be positive\")\n    result, path = [], []\n    columns, down, up = set(), set(), set()\n    def visit(row):\n        if row == n:\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in path])\n            return\n        for col in range(n):\n            if col in columns or row - col in down or row + col in up:\n                continue\n            columns.add(col)\n            down.add(row - col)\n            up.add(row + col)\n            path.append(col)\n            visit(row + 1)\n            path.pop()\n            columns.remove(col)\n            down.remove(row - col)\n            up.remove(row + col)\n    visit(0)\n    return result",
    "optimalCost": "O(n · n! + S n²) upper-bound time with expected O(1) set actions: at most a permutation-prefix tree, scanning n columns per node, plus board output. O(n) auxiliary space; O(Sn²) output and peak total O(n + Sn²).",
    "trace": [
      [
        "n = 4; row 0 col 1",
        "row 1 can use col 3",
        "path [1,3]"
      ],
      [
        "row 2 col 0",
        "row 3 col 2",
        "[1,3,0,2]"
      ],
      [
        "save then undo",
        "eventually find [2,0,3,1]",
        "2 boards"
      ]
    ],
    "edges": "n = 1 has one board; n = 2 and n = 3 have none. Large n has expensive search and output; this is a stretch problem, not a fast production solver.",
    "follow": "Can you use bit masks to enumerate only available columns? How would counting boards instead of returning boards change output storage?"
  }
];
  const practice=[
  [
    "Binary Watch",
    "Easy",
    "binary-watch",
    "Worked above; explain its invariant"
  ],
  [
    "Sum of All Subset XOR Totals",
    "Easy",
    "sum-of-all-subset-xor-totals",
    "Worked above; explain its invariant"
  ],
  [
    "Power of Two",
    "Easy",
    "power-of-two",
    "Termination prerequisite"
  ],
  [
    "Subsets",
    "Medium",
    "subsets",
    "Worked above; explain its invariant"
  ],
  [
    "Permutations",
    "Medium",
    "permutations",
    "Worked above; explain its invariant"
  ],
  [
    "Combination Sum",
    "Medium",
    "combination-sum",
    "Reusable choice with pruning"
  ],
  [
    "Subsets II",
    "Medium",
    "subsets-ii",
    "Duplicate-aware choices"
  ],
  [
    "Permutations II",
    "Medium",
    "permutations-ii",
    "Duplicate skip rule"
  ],
  [
    "N-Queens",
    "Hard",
    "n-queens",
    "Worked above; explain its invariant"
  ],
  [
    "Sudoku Solver",
    "Hard",
    "sudoku-solver",
    "Constraint pruning"
  ]
];
  const quiz=[
  {
    "question": "Why save path.copy()?",
    "options": [
      "So later undo cannot change an answer",
      "To sort the answer automatically",
      "To stop recursion"
    ],
    "correct": 0,
    "why": "The working path is shared mutable state across recursive calls."
  },
  {
    "question": "When is a subset saved?",
    "options": [
      "Only at length N",
      "At every node including the root",
      "Only after sorting input"
    ],
    "correct": 1,
    "why": "Every partial choice sequence represents a valid subset in increasing-position order."
  },
  {
    "question": "When is a permutation saved?",
    "options": [
      "At every prefix",
      "Only when all numbers are positive",
      "When path length equals N"
    ],
    "correct": 2,
    "why": "A complete permutation uses every distinct position exactly once."
  },
  {
    "question": "What must happen after returning from a permutation branch?",
    "options": [
      "Pop and release the chosen position",
      "Keep the used flag forever",
      "Clear all saved output"
    ],
    "correct": 0,
    "why": "Restore the parent state exactly before another sibling choice."
  },
  {
    "question": "Does O(N) working memory mean O(N) total storage?",
    "options": [
      "Yes; copies are free",
      "No; returned answers can be exponential",
      "Yes; factorial output is constant"
    ],
    "correct": 1,
    "why": "Auxiliary live memory excludes the potentially much larger returned output."
  }
];
  const modes={
  "subsets": {
    "label": "Subsets · increasing choice index",
    "fields": [
      "values"
    ]
  },
  "permutations": {
    "label": "Permutations · used positions",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "All subsets",
    "mode": "subsets",
    "values": {
      "values": "1, 2, 3"
    }
  },
  {
    "label": "All permutations",
    "mode": "permutations",
    "values": {
      "values": "1, 2, 3"
    }
  },
  {
    "label": "Empty subset",
    "mode": "subsets",
    "values": {
      "values": "[]"
    }
  },
  {
    "label": "Empty permutation",
    "mode": "permutations",
    "values": {
      "values": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=validateValues;
  window.BacktrackingLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"backtracking",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("values",t=>{const a=K.numbers(t,{limit:mode==="permutations"?5:8,min:-9,max:9});validateValues(a,mode);return a;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
