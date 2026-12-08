/* Math: combinatorics: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "pascal": [
    "def combinations(n, k):",
    "    # Nonnegative integers; impossible k>n has zero choices.",
    "    if k > n:",
    "        return {\"value\": 0, \"row\": [], \"additions\": 0}",
    "    k = min(k, n - k)",
    "    row = [0] * (k + 1)",
    "    row[0] = 1",
    "    additions = 0",
    "    for size in range(1, n + 1):",
    "        for chosen in range(min(size, k), 0, -1):",
    "            row[chosen] += row[chosen - 1]",
    "            additions += 1",
    "    return {\"value\": row[k], \"row\": row, \"additions\": additions}"
  ]
};
  function validate(n,k){P.whole(n,0,20);P.whole(k,0,20);}
  function record(mode,n,k){const t=P.recorder(codes,mode);validate(n,k);if(k>n){t.emit('return {"value": 0, "row": [], "additions": 0}','Cannot choose more distinct objects than exist.',{finished:true,result:{value:0,row:[],additions:0},lanes:[P.lane('Exact combination count',[0])]});return t.steps;}const width=Math.min(k,n-k),row=Array(width+1).fill(0);row[0]=1;let additions=0;
    const emit=(line,caption,size=0,j=null,extra={})=>t.emit(line,caption,{row,size,lanes:[P.lane('C(processed objects, chosen count)',row,j===null?[]:[j-1],j===null?[]:[j])],variables:`Original request C(${n},${k}); symmetry uses k=${width}; processed=${size}`,metrics:{'Pascal additions':additions},...extra});emit('additions = 0','Choose-zero starts at1; use C(n,k)=C(n,n-k) to shorten the row.');for(let size=1;size<=n;size++)for(let chosen=Math.min(size,width);chosen>0;chosen--){row[chosen]+=row[chosen-1];additions++;emit('row[chosen] += row[chosen - 1]','Update right to left: exclude this object + include it from the old left neighbor.',size,chosen);}emit('return {"value": row[k], "row": row, "additions": additions}','Exact integer count; no factorial division or prime-modulus assumption is needed.',n,null,{finished:true,result:{value:row[width],row,additions}});return t.steps;
  }
  const solutions=[
  {
    "slug": "pascals-triangle",
    "title": "Pascal's Triangle",
    "difficulty": "Easy",
    "fn": "pascal",
    "problem": "Return the first num_rows rows of Pascal’s triangle.",
    "brute": "Compute each entry from independent factorials.",
    "bruteCode": "from math import factorial\n\ndef pascal(num_rows):\n    return [[factorial(r)//(factorial(c)*factorial(r-c)) for c in range(r+1)] for r in range(num_rows)]",
    "bruteCost": "O(R³) conservative factorial-operation count, Θ(R²) output; integer bit costs grow.",
    "optimal": "Each interior entry is the sum of the two entries above it.",
    "optimalCode": "def pascal(num_rows):\n    rows=[]\n    for r in range(num_rows):\n        row=[1]*(r+1)\n        for c in range(1,r):\n            row[c]=rows[-1][c-1]+rows[-1][c]\n        rows.append(row)\n    return rows",
    "optimalCost": "O(R²) additions and Θ(R²) returned entries; O(R) current-row state beyond prior returned rows.",
    "hints": [
      "Each edge is1.",
      "The two previous-row parents differ by one chosen position."
    ],
    "trace": [
      [
        "Rows0,1",
        "[1], [1,1]",
        "Edges remain1"
      ],
      [
        "Next interior",
        "1+1",
        "[1,2,1]"
      ]
    ],
    "edges": "Zero rows, one row and exact integer growth.",
    "follow": "Return only a requested row using O(R) storage."
  },
  {
    "slug": "pascals-triangle-ii",
    "title": "Pascal's Triangle II",
    "difficulty": "Easy",
    "fn": "pascal_row",
    "problem": "Return the0-based rowIndex-th row of Pascal’s triangle.",
    "brute": "Retain every earlier row until the target row is built.",
    "bruteCode": "def pascal_row(index):\n    rows=[[1]]\n    for r in range(1,index+1):\n        rows.append([1]+[rows[-1][c-1]+rows[-1][c] for c in range(1,r)]+[1])\n    return rows[-1]",
    "bruteCost": "O(K²) additions and O(K²) retained rows, O(K) output.",
    "optimal": "Update one row from right to left so its left neighbor still belongs to the previous row.",
    "optimalCode": "def pascal_row(index):\n    row=[1]+[0]*index\n    for size in range(1,index+1):\n        for chosen in range(size,0,-1):row[chosen]+=row[chosen-1]\n    return row",
    "optimalCost": "O(K²) additions, O(K) returned row and O(1) auxiliary beyond that row; big integers grow.",
    "hints": [
      "Left-to-right overwrites a value still needed.",
      "Descending positions preserve the previous row."
    ],
    "trace": [
      [
        "row3",
        "[1,3,3,1]",
        "Four entries"
      ],
      [
        "row0",
        "The empty choice",
        "[1]"
      ]
    ],
    "edges": "Row0, symmetry and exact large coefficients.",
    "follow": "Use multiplicative adjacent-coefficient recurrence for O(K) arithmetic operations."
  },
  {
    "slug": "unique-paths",
    "title": "Unique Paths",
    "difficulty": "Medium",
    "fn": "unique_paths",
    "problem": "Count right/down routes through an m×n obstacle-free rectangle.",
    "brute": "Recursively try right and down from each cell.",
    "bruteCode": "def unique_paths(m,n):\n    def visit(r,c):\n        if r==m-1 and c==n-1:\n            return 1\n        return (visit(r+1,c) if r+1<m else 0)+(visit(r,c+1) if c+1<n else 0)\n    return visit(0,0)",
    "bruteCost": "O(2^(m+n)) upper-bound time, O(m+n) recursion, scalar output.",
    "optimal": "Every route selects which m-1 of the m+n-2 moves go down. Compute the binomial coefficient exactly.",
    "optimalCode": "def unique_paths(m,n):\n    total,k=m+n-2,min(m-1,n-1)\n    answer=1\n    for i in range(1,k+1):\n        answer=answer*(total-k+i)//i\n    return answer",
    "optimalCost": "O(min(m,n)) exact-integer arithmetic operations, O(1) growing integer objects plus scalar output; bit cost is not constant.",
    "hints": [
      "An obstacle-free path is an ordering of fixed move counts.",
      "DP is needed again when blocked cells break the simple count."
    ],
    "trace": [
      [
        "m3,n2",
        "Choose2 downs among3 moves",
        "C(3,2)=3"
      ],
      [
        "One row",
        "Only move right",
        "1"
      ]
    ],
    "edges": "Positive dimensions, one row/column and huge exact counts.",
    "follow": "Add obstacles and recover a grid DP."
  },
  {
    "slug": "unique-binary-search-trees",
    "title": "Unique Binary Search Trees",
    "difficulty": "Medium",
    "fn": "unique_bsts",
    "problem": "Count structurally distinct BSTs storing distinct keys1..n.",
    "brute": "Try every root and recursively count left/right shapes without memoization.",
    "bruteCode": "def unique_bsts(n):\n    if n<2:return 1\n    return sum(unique_bsts(left)*unique_bsts(n-1-left) for left in range(n))",
    "bruteCost": "Exponential repeated recursion; O(4^N) conservative arithmetic upper bound, O(N) live frames and scalar output.",
    "optimal": "Catalan DP counts each subtree size once; an empty subtree has one shape.",
    "optimalCode": "def unique_bsts(n):\n    counts=[1]+[0]*n\n    for size in range(1,n+1):counts[size]=sum(counts[left]*counts[size-1-left] for left in range(size))\n    return counts[n]",
    "optimalCost": "O(N²) arithmetic operations, O(N) exact-integer slots and scalar output.",
    "hints": [
      "Once the root is chosen, all smaller keys belong left.",
      "Left and right shape choices multiply, while root choices add."
    ],
    "trace": [
      [
        "n3",
        "Root splits(0,2),(1,1),(2,0)",
        "2+1+2=5"
      ],
      [
        "n0",
        "One empty tree shape",
        "1"
      ]
    ],
    "edges": "n0/1, distinct-key contract and large Catalan values.",
    "follow": "Derive the closed-form binomial expression and explain exact division."
  },
  {
    "slug": "permutation-sequence",
    "title": "Permutation Sequence",
    "difficulty": "Hard",
    "fn": "kth_permutation",
    "problem": "Return the1-based kth lexicographic permutation of digits1..n, with1≤n≤9 and1≤k≤n!.",
    "brute": "Generate all permutations, sort them, then index the kth.",
    "bruteCode": "from itertools import permutations\n\ndef kth_permutation(n,k):\n    values=sorted(permutations(range(1,n+1)))\n    return \"\".join(map(str,values[k-1]))",
    "bruteCost": "O(N·N! log(N!)) conservative comparison work and O(N·N!) stored permutations; O(N) output.",
    "optimal": "Each possible next digit owns a block of (remaining-1)! completions; use factoradic block indices.",
    "optimalCode": "from math import factorial\n\ndef kth_permutation(n,k):\n    available=list(range(1,n+1));answer=[];k-=1\n    for size in range(n,0,-1):\n        block=factorial(size-1)\n        index,k=divmod(k,block)\n        answer.append(str(available.pop(index)))\n    return \"\".join(answer)",
    "optimalCost": "O(N²) word-operation upper bound including list shifts and repeated small factorials, O(N) working/output storage.",
    "hints": [
      "Count a prefix block instead of enumerating it.",
      "Convert k to zero-based before dividing into blocks."
    ],
    "trace": [
      [
        "n3,k3",
        "Skip the two permutations starting1",
        "Choose2 then1 then3"
      ],
      [
        "Result",
        "Third in123,132,213,…",
        "\"213\""
      ]
    ],
    "edges": "First/last permutation, n1 and1-based rank boundaries.",
    "follow": "Unrank combinations with binomial block sizes instead of factorials."
  }
];
  const practice=[
  [
    "Pascal's Triangle",
    "Easy",
    "pascals-triangle",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Pascal's Triangle II",
    "Easy",
    "pascals-triangle-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Binary Watch",
    "Easy",
    "binary-watch",
    "Choose LED subsets"
  ],
  [
    "Unique Paths",
    "Medium",
    "unique-paths",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Unique Binary Search Trees",
    "Medium",
    "unique-binary-search-trees",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Good Numbers",
    "Medium",
    "count-good-numbers",
    "Independent choices multiply"
  ],
  [
    "Letter Combinations of a Phone Number",
    "Medium",
    "letter-combinations-of-a-phone-number",
    "Cartesian product output"
  ],
  [
    "Combination Sum",
    "Medium",
    "combination-sum",
    "Repeated-item choice contrast"
  ],
  [
    "Permutation Sequence",
    "Hard",
    "permutation-sequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "K Inverse Pairs Array",
    "Hard",
    "k-inverse-pairs-array",
    "Combinatorial prefix-sum DP"
  ]
];
  const quiz=[
  {
    "question": "Does order matter for C(n,k)?",
    "options": [
      "No",
      "Always",
      "Only for k2"
    ],
    "correct": 0,
    "why": "A subset is the same regardless of selection order."
  },
  {
    "question": "What is C(n,0)?",
    "options": [
      "Zero",
      "One",
      "n"
    ],
    "correct": 1,
    "why": "There is one empty subset."
  },
  {
    "question": "Why update right to left?",
    "options": [
      "To sort the objects",
      "To count ordered choices",
      "To preserve the previous-row left neighbor"
    ],
    "correct": 2,
    "why": "Forward updates would reuse the current object."
  },
  {
    "question": "What is C(8,7) by symmetry?",
    "options": [
      "C(8,1)",
      "C(7,8)",
      "C(8,0)"
    ],
    "correct": 0,
    "why": "Selecting seven to keep equals selecting one to omit."
  },
  {
    "question": "May modular division always use an inverse?",
    "options": [
      "Yes under every modulus",
      "No, the divisor must be invertible",
      "Only when the numerator is zero"
    ],
    "correct": 1,
    "why": "Coprimality is required for a modular inverse."
  }
];
  const modes={
  "pascal": {
    "label": "Exact binomial coefficient · one row",
    "fields": [
      "n",
      "k"
    ]
  }
};
  const samples=[
  {
    "label": "Choose3 of8",
    "mode": "pascal",
    "values": {
      "n": "8",
      "k": "3"
    }
  },
  {
    "label": "Symmetry chooses short row",
    "mode": "pascal",
    "values": {
      "n": "8",
      "k": "7"
    }
  },
  {
    "label": "Empty choice",
    "mode": "pascal",
    "values": {
      "n": "0",
      "k": "0"
    }
  },
  {
    "label": "Impossible choice",
    "mode": "pascal",
    "values": {
      "n": "3",
      "k": "5"
    }
  }
];
  window.CombinatoricsLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"math-combinatorics",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('n',t=>K.integer(t,0,20)),read('k',t=>K.integer(t,0,20)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
