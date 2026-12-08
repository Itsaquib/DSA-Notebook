/* DP: grids: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "min-path": [
    "def minimum_grid_path(grid):",
    "    # Right/down moves; signed cell costs are safe in this acyclic state graph.",
    "    if not grid:",
    "        return {\"cost\": None, \"path\": None, \"table\": [], \"cells\": 0}",
    "    rows, cols = len(grid), len(grid[0])",
    "    d = [[None] * cols for _ in range(rows)]",
    "    parent = [[None] * cols for _ in range(rows)]",
    "    cells = 0",
    "    for r in range(rows):",
    "        for c in range(cols):",
    "            cells += 1",
    "            if grid[r][c] is None:",
    "                continue  # A blocked cell never receives a cost.",
    "            if r == c == 0:",
    "                d[r][c] = grid[r][c]",
    "                continue  # The starting cell is paid once.",
    "            options = []",
    "            if r > 0 and d[r - 1][c] is not None:",
    "                options.append((d[r - 1][c], r - 1, c))",
    "            if c > 0 and d[r][c - 1] is not None:",
    "                options.append((d[r][c - 1], r, c - 1))",
    "            if options:",
    "                cost, pr, pc = min(options)",
    "                d[r][c] = cost + grid[r][c]",
    "                parent[r][c] = [pr, pc]",
    "    path = None",
    "    if d[-1][-1] is not None:",
    "        path, at = [], [rows - 1, cols - 1]",
    "        while at is not None:",
    "            path.append(at)",
    "            at = parent[at[0]][at[1]]",
    "        path.reverse()",
    "    return {\"cost\": d[-1][-1], \"path\": path, \"table\": d, \"cells\": cells}"
  ]
};
  function validate(g){if(!Array.isArray(g)||g.length>6||g.some(row=>!Array.isArray(row)||!row.length||row.length>6||row.length!==g[0].length||row.some(x=>x!==null&&(!Number.isInteger(x)||x< -9||x>9))))throw new Error('Use [] or equal JSON rows of1..6 integer costs-9..9 / null walls.');}
  function record(mode,grid){const t=P.recorder(codes,mode);validate(grid);if(!grid.length){t.emit('return {"cost": None, "path": None, "table": [], "cells": 0}','An empty grid has no start-to-goal route.',{finished:true,result:{cost:null,path:null,table:[],cells:0},lanes:[P.lane('Final cost',[null]),P.lane('Final route',[])]});return t.steps;}const rows=grid.length,cols=grid[0].length,d=Array.from({length:rows},()=>Array(cols).fill(null)),parent=Array.from({length:rows},()=>Array(cols).fill(null));let cells=0;
    const emit=(line,caption,r=null,c=null,changed=false,extra={})=>t.emit(line,caption,{d,parent,matrix:P.matrix('Cell cost / best paid cost · # blocked, ∞ unreachable',d.map((row,i)=>row.map((v,j)=>grid[i][j]===null?'#':`${grid[i][j]} / ${v===null?'∞':v}`)),null,null,r===null||changed?[]:[[r,c]],r!==null&&changed?[[r,c]]:[]),metrics:{'Cells visited':cells},...extra});
    emit('cells = 0','Only above and left can precede a cell: signed costs cause no cycle.');for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){cells++;emit('cells += 1',`Visit cell ${r},${c}.`,r,c);if(grid[r][c]===null)continue;if(r===0&&c===0){d[r][c]=grid[r][c];emit('d[r][c] = grid[r][c]','Pay the starting cell exactly once.',r,c,true);continue;}const options=[];if(r&&d[r-1][c]!==null)options.push([d[r-1][c],r-1,c]);if(c&&d[r][c-1]!==null)options.push([d[r][c-1],r,c-1]);options.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);if(options.length){const[cost,pr,pc]=options[0];d[r][c]=cost+grid[r][c];parent[r][c]=[pr,pc];emit('parent[r][c] = [pr, pc]','Choose the cheaper reachable predecessor and save its coordinates.',r,c,true);}}
    let path=null;if(d.at(-1).at(-1)!==null){path=[];let at=[rows-1,cols-1];while(at!==null){path.push(at);at=parent[at[0]][at[1]];}path.reverse();}emit('return {"cost": d[-1][-1], "path": path, "table": d, "cells": cells}','Finished: None means no right/down route, not a large finite price.',null,null,false,{finished:true,result:{cost:d.at(-1).at(-1),path,table:d,cells},lanes:[P.lane('Final cost',[d.at(-1).at(-1)]),P.lane('Final route · row,col',path??[])]});return t.steps;
  }
  const solutions=[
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
    "slug": "minimum-path-sum",
    "title": "Minimum Path Sum",
    "difficulty": "Medium",
    "fn": "min_path_sum",
    "problem": "Return the minimum sum on a right/down path through a nonempty integer grid, paying start and goal.",
    "brute": "Enumerate every right/down route.",
    "bruteCode": "def min_path_sum(grid):\n    rows,cols=len(grid),len(grid[0])\n    def visit(r,c):\n        if r==rows-1 and c==cols-1:\n            return grid[r][c]\n        choices=[]\n        if r+1<rows: choices.append(visit(r+1,c))\n        if c+1<cols: choices.append(visit(r,c+1))\n        return grid[r][c]+min(choices)\n    return visit(0,0)",
    "bruteCost": "O(2^(R+C)) upper-bound time, O(R+C) recursion and scalar output.",
    "optimal": "Fill one row of minimum costs, reading old above and new left states.",
    "optimalCode": "def min_path_sum(grid):\n    cols=len(grid[0]);dp=[float(\"inf\")]*cols\n    for r,row in enumerate(grid):\n        for c,value in enumerate(row):\n            if r==c==0: dp[c]=value\n            else: dp[c]=value+min(dp[c],dp[c-1] if c else float(\"inf\"))\n    return dp[-1]",
    "optimalCost": "O(RC) time, O(C) auxiliary and scalar output.",
    "hints": [
      "A cell can only come from above or left.",
      "One row can preserve above until that cell is overwritten."
    ],
    "trace": [
      [
        "[[1,3,1],[1,5,1],[4,2,1]]",
        "Top row then last column",
        "Cost7"
      ],
      [
        "Pay each visited cell once",
        "Start contributes1",
        "7"
      ]
    ],
    "edges": "One cell/row/column; signed costs are safe with acyclic right/down moves.",
    "follow": "Return a path; what reconstruction storage is needed?"
  },
  {
    "slug": "dungeon-game",
    "title": "Dungeon Game",
    "difficulty": "Hard",
    "fn": "dungeon_health",
    "problem": "Find the minimum initial health needed to reach the bottom-right moving right/down while health always stays at least1.",
    "brute": "Enumerate routes; each route needs1 minus its minimum prefix sum, clamped to1.",
    "bruteCode": "def dungeon_health(grid):\n    rows,cols=len(grid),len(grid[0])\n    def visit(r,c,total,lowest):\n        total+=grid[r][c];lowest=min(lowest,total)\n        if r==rows-1 and c==cols-1:\n            return max(1,1-lowest)\n        choices=[]\n        if r+1<rows:choices.append(visit(r+1,c,total,lowest))\n        if c+1<cols:choices.append(visit(r,c+1,total,lowest))\n        return min(choices)\n    return visit(0,0,0,0)",
    "bruteCost": "O(2^(R+C)) upper-bound time, O(R+C) live recursion, scalar output.",
    "optimal": "Work backward: minimum health before a cell is max(1, minimum required next minus this cell gain).",
    "optimalCode": "def dungeon_health(grid):\n    rows,cols=len(grid),len(grid[0])\n    need=[[float(\"inf\")]* (cols+1) for _ in range(rows+1)]\n    need[rows][cols-1]=need[rows-1][cols]=1\n    for r in range(rows-1,-1,-1):\n        for c in range(cols-1,-1,-1):\n            need[r][c]=max(1,min(need[r+1][c],need[r][c+1])-grid[r][c])\n    return need[0][0]",
    "optimalCost": "O(RC) time and O(RC) working storage, scalar output.",
    "hints": [
      "A large final sum does not ensure health stayed positive earlier.",
      "Define the state as required health on entry, then reverse dependencies."
    ],
    "trace": [
      [
        "[[-2,-3,3],[-5,-10,1],[10,30,-5]]",
        "Backward health recurrence",
        "Initial7"
      ],
      [
        "Goal-5",
        "Need6 before it",
        "Never fall below1"
      ]
    ],
    "edges": "Positive cells, one cell and a bad prefix before a later reward.",
    "follow": "Can one row hold the backward DP?"
  }
];
  const practice=[
  [
    "Min Cost Climbing Stairs",
    "Easy",
    "min-cost-climbing-stairs",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Pascal's Triangle",
    "Easy",
    "pascals-triangle",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Flood Fill",
    "Easy",
    "flood-fill",
    "Reachability contrast"
  ],
  [
    "Unique Paths",
    "Medium",
    "unique-paths",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Minimum Path Sum",
    "Medium",
    "minimum-path-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Unique Paths II",
    "Medium",
    "unique-paths-ii",
    "Count with obstacles"
  ],
  [
    "Maximal Square",
    "Medium",
    "maximal-square",
    "Local grid summary"
  ],
  [
    "Dungeon Game",
    "Hard",
    "dungeon-game",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximal Rectangle",
    "Hard",
    "maximal-rectangle",
    "Histogram stretch"
  ],
  [
    "Cherry Pickup",
    "Hard",
    "cherry-pickup",
    "Coupled path state"
  ]
];
  const quiz=[
  {
    "question": "Why are negative costs safe here?",
    "options": [
      "Moves cannot form cycles",
      "All negatives are ignored",
      "The grid is secretly sorted"
    ],
    "correct": 0,
    "why": "Right/down moves strictly advance coordinates."
  },
  {
    "question": "Which predecessors may contribute?",
    "options": [
      "Every adjacent cell including below",
      "Reachable above and left",
      "Only the diagonals"
    ],
    "correct": 1,
    "why": "The movement contract determines the dependency graph."
  },
  {
    "question": "What does a final None mean?",
    "options": [
      "Cost zero",
      "An unbounded negative cycle",
      "No legal route"
    ],
    "correct": 2,
    "why": "Absent routes are represented separately from numeric costs."
  },
  {
    "question": "Is the start cell paid?",
    "options": [
      "Yes, exactly once",
      "Never",
      "Once per later cell"
    ],
    "correct": 0,
    "why": "The contract sums all visited cell costs including both endpoints."
  },
  {
    "question": "What is the fill complexity?",
    "options": [
      "O((RC)!)",
      "O(RC)",
      "O(log R+log C)"
    ],
    "correct": 1,
    "why": "Each cell has at most two legal predecessor checks."
  }
];
  const modes={
  "min-path": {
    "label": "Right/down minimum cell sum",
    "fields": [
      "grid"
    ]
  }
};
  const samples=[
  {
    "label": "Cell costs and a wall",
    "mode": "min-path",
    "values": {
      "grid": "[[1,3,1],[1,null,1],[4,2,1]]"
    }
  },
  {
    "label": "Signed acyclic costs",
    "mode": "min-path",
    "values": {
      "grid": "[[2,-3,4],[1,-5,2]]"
    }
  },
  {
    "label": "Blocked goal",
    "mode": "min-path",
    "values": {
      "grid": "[[1,2],[3,null]]"
    }
  },
  {
    "label": "Empty grid",
    "mode": "min-path",
    "values": {
      "grid": "[]"
    }
  }
];
  window.GridDPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-grid",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('grid',t=>{const g=P.json(t);validate(g);return g;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
