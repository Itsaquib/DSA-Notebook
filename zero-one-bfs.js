/* 0-1 BFS: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "deque": [
    "from collections import deque",
    "",
    "def zero_one_bfs(n, edges, source=None, target=None):",
    "    # Contract: valid directed endpoints; every weight is exactly 0 or 1.",
    "    adj = [dict() for _ in range(n)]",
    "    for u, v, weight in edges:",
    "        adj[u][v] = min(adj[u].get(v, 2), weight)",
    "    inf = float(\"inf\")",
    "    dist, parent = [inf] * n, [None] * n",
    "    queue = deque()",
    "    if source is not None:",
    "        dist[source] = 0",
    "        queue.append((0, source))",
    "    scans, pops, stale = 0, 0, 0",
    "    order = []",
    "    while queue:",
    "        key, u = queue.popleft()",
    "        pops += 1",
    "        if key != dist[u]:",
    "            stale += 1",
    "            continue",
    "        order.append(u)",
    "        for v, weight in adj[u].items():",
    "            scans += 1",
    "            candidate = key + weight",
    "            if candidate < dist[v]:",
    "                dist[v], parent[v] = candidate, u",
    "                if weight == 0:",
    "                    queue.appendleft((candidate, v))",
    "                else:",
    "                    queue.append((candidate, v))",
    "    path = None",
    "    if target is not None and dist[target] != inf:",
    "        path, at = [], target",
    "        while at is not None:",
    "            path.append(at)",
    "            at = parent[at]",
    "        path.reverse()",
    "    return {\"distance\": [None if d == inf else d for d in dist], \"parent\": parent,",
    "            \"path\": path, \"order\": order, \"scans\": scans, \"pops\": pops, \"stale\": stale}"
  ]
};
  function record(mode,n,edges,source,target=null) {
    const g=A.graph(n,edges,true,0,1),t=A.trace(codes,mode,g,'0–1 weighted routes');A.vertex(source,n);A.vertex(target,n,true);
    const d=Array(n).fill(Infinity),parent=Array(n).fill(null),queue=[],order=[];let scans=0,pops=0,stale=0;
    const emit=(line,caption,u=null,v=null,extra={})=>t.emit(line,caption,{distance:d,parent,queue,order,metadata:d.map(x=>`d=${x===Infinity?'None':x}`),states:d.map((_,i)=>i===v?'changing':i===u?'checking':order.includes(i)?'done':''),lanes:[A.lane('Distance',d),A.lane('Parent',parent),A.lane('Deque · front on left',queue.map(x=>`${x[1]} @ ${x[0]}`)),A.lane('Live pop order',order)],metrics:{'Edge inspections':scans,'Deque pops':pops,'Stale skips':stale},...extra});
    if(source!==null){d[source]=0;queue.push([0,source]);}emit('scans, pops, stale = 0, 0, 0','Initialize the source; queued entries carry their distance key.');
    while(queue.length){const[key,u]=queue.shift();pops++;emit('key, u = queue.popleft()',`Pop ${u} with recorded key ${key}.`,u);
      if(key!==d[u]){stale++;emit('stale += 1','Skip an old distance key before inspecting its edges.',u);continue;}order.push(u);
      for(const[v,w]of g.adj[u]){scans++;emit('scans += 1',`Inspect ${u} → ${v}, weight ${w}.`,u);const candidate=key+w;if(candidate<d[v]){d[v]=candidate;parent[v]=u;emit('dist[v], parent[v] = candidate, u',`Strict improvement: distance[${v}]=${candidate}.`,u,v);if(w===0){queue.unshift([candidate,v]);emit('queue.appendleft((candidate, v))','Zero extra cost: put this new promise at the front.',u,v);}else{queue.push([candidate,v]);emit('queue.append((candidate, v))','One extra cost: put this promise at the back.',u,v);}}}
    }
    const path=A.path(parent,source,target,d),result={distance:d.map(x=>x===Infinity?null:x),parent,path,order,scans,pops,stale};emit('return {"distance": [None if d == inf else d for d in dist], "parent": parent,','All reachable costs are final. A first discovery was only tentative.',null,null,{finished:true,result,lanes:[A.lane('Final distance',result.distance),A.lane('Parent',parent),A.lane('Finite selected route',path??[])]});return t.steps;
  }
  const solutions=[
  {
    "fn": "nearest_point",
    "title": "Find Nearest Point That Has the Same X or Y Coordinate",
    "difficulty": "Easy",
    "slug": "find-nearest-point-that-has-the-same-x-or-y-coordinate",
    "problem": "Return the smallest input index among valid points with minimum Manhattan distance from (x,y). A point is valid when its x or y coordinate matches; return-1 when none qualifies.",
    "brute": "Collect all valid (distance,index) pairs and sort them.",
    "bruteCode": "def nearest_point(x, y, points):\n    candidates = sorted((abs(a-x)+abs(b-y),i) for i,(a,b) in enumerate(points) if a == x or b == y)\n    return candidates[0][1] if candidates else -1",
    "bruteCost": "O(n log(n+1)) time and O(n) temporary candidates.",
    "optimal": "Scan valid candidates once and replace the winner only on a strictly smaller distance, preserving the earliest equal-distance index.",
    "optimalCode": "def nearest_point(x, y, points):\n    best,index = float(\"inf\"),-1\n    for i,(a,b) in enumerate(points):\n        if a == x or b == y:\n            distance = abs(a-x)+abs(b-y)\n            if distance < best:\n                best,index = distance,i\n    return index",
    "optimalCost": "O(n) time, O(1) auxiliary state; this supplied geometric distance needs no graph search.",
    "hints": [
      "Collect all valid (distance,index) pairs and sort them.",
      "Scan valid candidates once and replace the winner only on a strictly smaller distance, preserving the earliest equal-distance index."
    ],
    "trace": [
      [
        "(3,4), points[(1,2),(3,1),(2,4),(2,3),(4,4)]",
        "Valid distances3,1,1",
        "Index2 wins the tie"
      ],
      [
        "No matching x or y",
        "No candidate replaces infinity",
        "-1"
      ]
    ],
    "edges": "Exact match distance0, equal distances, no valid point and empty extension.",
    "follow": "Graph shortest distance sums route weights; geometric closeness alone does not reveal available routes."
  },
  {
    "fn": "move_chips",
    "title": "Minimum Cost to Move Chips to The Same Position",
    "difficulty": "Easy",
    "slug": "minimum-cost-to-move-chips-to-the-same-position",
    "problem": "Moving a chip by2 costs0 and by1 costs1. Return the minimum total cost to gather all chips at one integer position.",
    "brute": "Try every occupied target position and count chips whose parity differs from that target.",
    "bruteCode": "def move_chips(position):\n    return min((sum(abs(p-target)%2 for p in position) for target in position),default=0)",
    "bruteCost": "O(n²) time and O(1) auxiliary state; candidate targets come from input positions.",
    "optimal": "All even positions are mutually reachable at zero cost, as are all odd positions. Pay once for each chip in the smaller parity group.",
    "optimalCode": "def move_chips(position):\n    odd = sum(p%2 for p in position)\n    return min(odd,len(position)-odd)",
    "optimalCost": "O(n) time and O(1) auxiliary state. Zero-cost reachability collapses the infinite position graph into two classes.",
    "hints": [
      "Try every occupied target position and count chips whose parity differs from that target.",
      "All even positions are mutually reachable at zero cost, as are all odd positions. Pay once for each chip in the smaller parity group."
    ],
    "trace": [
      [
        "[1,2,3]",
        "Odd group has2 chips; even group has1",
        "Move the even chip for cost1"
      ],
      [
        "[2,2,4]",
        "All positions share zero-cost parity",
        "0"
      ]
    ],
    "edges": "All same parity, duplicate positions, singleton, empty extension returns0.",
    "follow": "Zero-weight edges are valid for Dijkstra; treating every move as one hop would solve a different problem."
  },
  {
    "title": "Minimum Obstacle Removal to Reach Corner",
    "difficulty": "Medium",
    "slug": "minimum-obstacle-removal-to-reach-corner",
    "fn": "minimum_obstacles",
    "problem": "A binary grid charges 1 to enter an obstacle cell and 0 to enter an empty cell. Find the fewest removals from top-left to bottom-right; official endpoints are empty.",
    "hints": [
      "A shortest path in number of cells can remove too many obstacles.",
      "The cost of entering the neighbor is exactly 0 or 1."
    ],
    "brute": "Repeatedly relax all directed grid moves until no distance changes.",
    "bruteCode": "def minimum_obstacles(grid):\n    rows, cols = len(grid), len(grid[0])\n    d = [[float(\"inf\")] * cols for _ in range(rows)]\n    d[0][0] = 0\n    for _ in range(rows * cols - 1):\n        changed = False\n        for r in range(rows):\n            for c in range(cols):\n                for dr, dc in ((-1,0),(0,1),(1,0),(0,-1)):\n                    nr, nc = r + dr, c + dc\n                    if 0 <= nr < rows and 0 <= nc < cols and d[r][c] + grid[nr][nc] < d[nr][nc]:\n                        d[nr][nc] = d[r][c] + grid[nr][nc]\n                        changed = True\n        if not changed:\n            break\n    return d[-1][-1]",
    "bruteCost": "O((RC)²) time, O(RC) auxiliary, scalar output.",
    "optimal": "Run 0-1 BFS; entering a free cell goes to the front and an obstacle to the back. Skip obsolete queued keys.",
    "optimalCode": "from collections import deque\n\ndef minimum_obstacles(grid):\n    rows, cols = len(grid), len(grid[0])\n    d = [[float(\"inf\")] * cols for _ in range(rows)]\n    d[0][0], queue = 0, deque([(0, 0, 0)])\n    while queue:\n        key, r, c = queue.popleft()\n        if key != d[r][c]:\n            continue\n        for dr, dc in ((-1,0),(0,1),(1,0),(0,-1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols:\n                w = grid[nr][nc]\n                if key + w < d[nr][nc]:\n                    d[nr][nc] = key + w\n                    item = (key + w, nr, nc)\n                    queue.appendleft(item) if w == 0 else queue.append(item)\n    return d[-1][-1]",
    "optimalCost": "O(RC) time and O(RC) auxiliary; at most four outgoing moves per cell. Scalar output.",
    "trace": [
      [
        "[[0,1,1],[0,1,0],[0,0,0]]",
        "Follow the left column then bottom row",
        "Every entered weight0"
      ],
      [
        "Goal2,2",
        "No removal needed",
        "0"
      ]
    ],
    "edges": "One cell, a completely free route, narrow corridors and zero-cost cycles. Grid is nonempty and rectangular.",
    "follow": "If obstacle costs become arbitrary nonnegative integers, choose Dijkstra."
  },
  {
    "title": "Minimum Sideway Jumps",
    "difficulty": "Medium",
    "slug": "minimum-sideway-jumps",
    "fn": "side_jumps",
    "problem": "A frog starts in lane2 at position0 on a three-lane track. Moving forward is free; switching to another unblocked lane at the same position costs1. Return the fewest switches.",
    "hints": [
      "Model (position,lane), with edge weights0 and1.",
      "Only three costs are needed after processing a position."
    ],
    "brute": "Apply 0-1 BFS on all position/lane states, including both forward and side moves.",
    "bruteCode": "from collections import deque\n\ndef side_jumps(obstacles):\n    n = len(obstacles)\n    d = [[float(\"inf\")] * 3 for _ in range(n)]\n    d[0][1], queue = 0, deque([(0, 0, 1)])\n    while queue:\n        key, p, lane = queue.popleft()\n        if key != d[p][lane]:\n            continue\n        moves = [(p, j, 1) for j in range(3) if j != lane and obstacles[p] != j + 1]\n        if p + 1 < n and obstacles[p + 1] != lane + 1:\n            moves.append((p + 1, lane, 0))\n        for np, nl, w in moves:\n            if key + w < d[np][nl]:\n                d[np][nl] = key + w\n                item = (key + w, np, nl)\n                queue.appendleft(item) if w == 0 else queue.append(item)\n    return min(d[-1])",
    "bruteCost": "O(N) time, O(N) distance/deque storage, scalar output; already an efficient graph baseline.",
    "optimal": "Exploit the forward order: block the obstructed lane, then update each open lane from the minimum reachable cost plus one side jump.",
    "optimalCode": "def side_jumps(obstacles):\n    cost = [1, 0, 1]\n    for p in range(1, len(obstacles)):\n        block = obstacles[p]\n        if block:\n            cost[block - 1] = float(\"inf\")\n        best = min(cost)\n        for lane in range(3):\n            if lane + 1 != block:\n                cost[lane] = min(cost[lane], best + 1)\n    return min(cost)",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output. This compresses the 0-1 state graph using its forward structure.",
    "trace": [
      [
        "[0,1,2,3,0]",
        "Lane2 blocked at position2",
        "Switch before reaching it"
      ],
      [
        "Use lane3, then lane1",
        "Two side jumps suffice",
        "2"
      ]
    ],
    "edges": "No obstacles, repeated blocked lane, a blocked current lane; official first/last obstacle is0.",
    "follow": "What state must be restored if backward motion is allowed?"
  },
  {
    "fn": "arrow_cost",
    "title": "Minimum Cost to Make at Least One Valid Path in a Grid",
    "difficulty": "Hard",
    "slug": "minimum-cost-to-make-at-least-one-valid-path-in-a-grid",
    "problem": "Grid arrows1=right,2=left,3=down,4=up. Changing a visited cell’s arrow costs1; return minimum changes needed for a valid top-left to bottom-right path.",
    "brute": "Model each four-neighbor step as cost0 when it follows the source arrow, else1, then repeatedly relax all grid edges.",
    "bruteCode": "def arrow_cost(grid):\n    rows,cols = len(grid),len(grid[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 0\n    moves = [(0,1),(0,-1),(1,0),(-1,0)]\n    for _ in range(rows*cols-1):\n        changed = False\n        for r in range(rows):\n            for c in range(cols):\n                for direction,(dr,dc) in enumerate(moves,1):\n                    a,b = r+dr,c+dc\n                    if 0 <= a < rows and 0 <= b < cols:\n                        value = dist[r][c] + (grid[r][c] != direction)\n                        if value < dist[a][b]:\n                            dist[a][b] = value\n                            changed = True\n        if not changed:\n            break\n    return dist[-1][-1]",
    "bruteCost": "O((RC)²) worst-case time and O(RC) distance state; four edges per grid vertex is a constant.",
    "optimal": "Use the current cell arrow to define each outgoing move weight: following it costs0 and changing it costs1. A deque replaces the heap because these are the only weights.",
    "optimalCode": "from collections import deque\n\ndef arrow_cost(grid):\n    rows, cols = len(grid), len(grid[0])\n    d = [[float(\"inf\")] * cols for _ in range(rows)]\n    d[0][0], queue = 0, deque([(0, 0, 0)])\n    moves = ((0,1),(0,-1),(1,0),(-1,0))\n    while queue:\n        key, r, c = queue.popleft()\n        if key != d[r][c]:\n            continue\n        for direction, (dr, dc) in enumerate(moves, 1):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols:\n                w = int(grid[r][c] != direction)\n                if key + w < d[nr][nc]:\n                    d[nr][nc] = key + w\n                    item = (key + w, nr, nc)\n                    queue.appendleft(item) if w == 0 else queue.append(item)\n    return d[-1][-1]",
    "optimalCost": "O(RC) time and O(RC) auxiliary; scalar output. Zero-cost cycles do not enqueue equal-distance updates.",
    "hints": [
      "Model each four-neighbor step as cost0 when it follows the source arrow, else1, then repeatedly relax all grid edges.",
      "All implicit edge weights are0 or1, so heap Dijkstra safely settles minimum change counts. Charge the arrow on the cell being left."
    ],
    "trace": [
      [
        "[[1,1],[4,3]]",
        "Top-right arrow must change to down",
        "Minimum cost1"
      ],
      [
        "A one-cell grid",
        "Already at destination; its arrow is irrelevant",
        "0"
      ]
    ],
    "edges": "Zero-cost cycles, arrows leaving the boundary, singleton, ties and stale entries. A simple path suffices for a minimum nonnegative-cost route.",
    "follow": "For0/1 weights, deque front/back placement implements0-1 BFS; a plain FIFO queue without that rule is not Dijkstra."
  }
];
  const practice=[
  [
    "Find Nearest Point That Has the Same X or Y Coordinate",
    "Easy",
    "find-nearest-point-that-has-the-same-x-or-y-coordinate",
    "Worked above; explain its invariant"
  ],
  [
    "Minimum Cost to Move Chips to The Same Position",
    "Easy",
    "minimum-cost-to-move-chips-to-the-same-position",
    "Worked above; explain its invariant"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Reachability prerequisite"
  ],
  [
    "Minimum Obstacle Removal to Reach Corner",
    "Medium",
    "minimum-obstacle-removal-to-reach-corner",
    "Worked above; explain its invariant"
  ],
  [
    "Minimum Sideway Jumps",
    "Medium",
    "minimum-sideway-jumps",
    "Worked above; explain its invariant"
  ],
  [
    "Rotting Oranges",
    "Medium",
    "rotting-oranges",
    "Uniform-cost contrast"
  ],
  [
    "Shortest Path in Binary Matrix",
    "Medium",
    "shortest-path-in-binary-matrix",
    "Unit-weight contrast"
  ],
  [
    "Network Delay Time",
    "Medium",
    "network-delay-time",
    "General weights need a heap"
  ],
  [
    "Minimum Cost to Make at Least One Valid Path in a Grid",
    "Hard",
    "minimum-cost-to-make-at-least-one-valid-path-in-a-grid",
    "Worked above; explain its invariant"
  ],
  [
    "Minimum Cost to Reach Destination in Time",
    "Hard",
    "minimum-cost-to-reach-destination-in-time",
    "Resource state, a later stretch"
  ]
];
  const quiz=[
  {
    "question": "Where does a weight0 improvement go?",
    "options": [
      "Deque front",
      "Deque back",
      "A stack unrelated to distance"
    ],
    "correct": 0,
    "why": "It has the same cost as the live vertex just popped."
  },
  {
    "question": "Which weights fit this algorithm?",
    "options": [
      "All nonnegative weights",
      "Exactly0 and1",
      "Only negative weights"
    ],
    "correct": 1,
    "why": "The two-level deque proof requires binary transition costs."
  },
  {
    "question": "Why carry a queued distance key?",
    "options": [
      "To count hops instead of costs",
      "To forbid zero cycles",
      "To skip obsolete entries"
    ],
    "correct": 2,
    "why": "A later route can improve the same vertex before its old promise is popped."
  },
  {
    "question": "When should a parent change?",
    "options": [
      "On strict distance improvement",
      "On every inspected edge",
      "Only on first discovery"
    ],
    "correct": 0,
    "why": "Strict improvements preserve a shortest-route predecessor without equal-cost cycling."
  },
  {
    "question": "What does None in the final distance mean?",
    "options": [
      "Unbounded negative cost",
      "Unreachable from the source",
      "A zero-cost route"
    ],
    "correct": 1,
    "why": "Negative edges are rejected; None represents no route."
  }
];
  const modes={
  "deque": {
    "label": "0-1 deque · directed",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Free detour and stale key",
    "mode": "deque",
    "values": {
      "n": "4",
      "edges": "[[0,1,1],[0,2,0],[2,1,0],[1,3,1]]",
      "source": "0",
      "target": "3"
    }
  },
  {
    "label": "Zero cycle and unreachable target",
    "mode": "deque",
    "values": {
      "n": "4",
      "edges": "[[0,1,0],[1,0,0],[1,2,1]]",
      "source": "0",
      "target": "3"
    }
  },
  {
    "label": "Empty graph",
    "mode": "deque",
    "values": {
      "n": "0",
      "edges": "[]",
      "source": "-1",
      "target": "-1"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=(n,e)=>A.edges(n,e,true,0,1);
  window.ZeroOneBFSLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"zero-one-bfs",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",text=>{const e=parseEdges(text);validate(n,e);return e;});const source=read("source",text=>{const s=K.integer(text,-1,n-1);const v=s===-1?null:s;A.vertex(v,n,false);return v;}),target=read("target",text=>{const v=K.integer(text,-1,n-1);return v===-1?null:v;});return record(mode,n,edges,source,target);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
