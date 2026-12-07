/* A* search: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "manhattan": [
    "from heapq import heappush, heappop",
    "",
    "def a_star(grid, start, target, use_heuristic=True):",
    "    # Rectangular '.'/'#' grid; open coordinate pairs, or []/None/None.",
    "    if not grid:",
    "        return {\"cost\": None, \"path\": None, \"expanded\": [], \"distance\": []}",
    "    rows, cols = len(grid), len(grid[0])",
    "    def heuristic(u):",
    "        r, c = divmod(u, cols)",
    "        return abs(r - target[0]) + abs(c - target[1]) if use_heuristic else 0",
    "    source, goal = start[0] * cols + start[1], target[0] * cols + target[1]",
    "    inf = float(\"inf\")",
    "    dist, parent = [inf] * (rows * cols), [None] * (rows * cols)",
    "    dist[source] = 0",
    "    heap = [(heuristic(source), 0, source)]",
    "    expanded, found = [], False",
    "    while heap:",
    "        estimate, key, u = heappop(heap)",
    "        if key != dist[u]:",
    "            continue  # Stale key.",
    "        expanded.append(u)",
    "        if u == goal:",
    "            found = True",
    "            break",
    "        r, c = divmod(u, cols)",
    "        for dr, dc in ((-1,0),(0,1),(1,0),(0,-1)):",
    "            nr, nc = r + dr, c + dc",
    "            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == \"#\":",
    "                continue",
    "            v = nr * cols + nc",
    "            candidate = key + 1",
    "            if candidate < dist[v]:",
    "                dist[v], parent[v] = candidate, u",
    "                heappush(heap, (candidate + heuristic(v), candidate, v))",
    "    path = None",
    "    if found:",
    "        path, at = [], goal",
    "        while at is not None:",
    "            path.append(list(divmod(at, cols)))",
    "            at = parent[at]",
    "        path.reverse()",
    "    return {\"cost\": dist[goal] if found else None, \"path\": path, \"expanded\": expanded,",
    "            \"distance\": [None if d == inf else d for d in dist]}"
  ],
  "zero": [
    "from heapq import heappush, heappop",
    "",
    "def a_star(grid, start, target, use_heuristic=False):",
    "    # Rectangular '.'/'#' grid; open coordinate pairs, or []/None/None.",
    "    if not grid:",
    "        return {\"cost\": None, \"path\": None, \"expanded\": [], \"distance\": []}",
    "    rows, cols = len(grid), len(grid[0])",
    "    def heuristic(u):",
    "        r, c = divmod(u, cols)",
    "        return abs(r - target[0]) + abs(c - target[1]) if use_heuristic else 0",
    "    source, goal = start[0] * cols + start[1], target[0] * cols + target[1]",
    "    inf = float(\"inf\")",
    "    dist, parent = [inf] * (rows * cols), [None] * (rows * cols)",
    "    dist[source] = 0",
    "    heap = [(heuristic(source), 0, source)]",
    "    expanded, found = [], False",
    "    while heap:",
    "        estimate, key, u = heappop(heap)",
    "        if key != dist[u]:",
    "            continue  # Stale key.",
    "        expanded.append(u)",
    "        if u == goal:",
    "            found = True",
    "            break",
    "        r, c = divmod(u, cols)",
    "        for dr, dc in ((-1,0),(0,1),(1,0),(0,-1)):",
    "            nr, nc = r + dr, c + dc",
    "            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == \"#\":",
    "                continue",
    "            v = nr * cols + nc",
    "            candidate = key + 1",
    "            if candidate < dist[v]:",
    "                dist[v], parent[v] = candidate, u",
    "                heappush(heap, (candidate + heuristic(v), candidate, v))",
    "    path = None",
    "    if found:",
    "        path, at = [], goal",
    "        while at is not None:",
    "            path.append(list(divmod(at, cols)))",
    "            at = parent[at]",
    "        path.reverse()",
    "    return {\"cost\": dist[goal] if found else None, \"path\": path, \"expanded\": expanded,",
    "            \"distance\": [None if d == inf else d for d in dist]}"
  ]
};
  function parseGrid(text){let grid;try{grid=JSON.parse(text);}catch{throw new Error('Use JSON rows such as ["...",".#.","..."].');}validateGrid(grid);return grid;}
  function validateGrid(grid){if(!Array.isArray(grid)||grid.length>6||grid.some(row=>typeof row!=='string'||!/^[.#]{1,6}$/.test(row))||grid.length&&(!grid[0].length||grid.some(row=>row.length!==grid[0].length)))throw new Error('Use [] or up to six equal rows of 1..6 dots/walls (. and #).');}
  function coordinate(text,grid){const p=K.numbers(text,{limit:2,min:0,max:5});if(!grid.length){if(p.length)throw new Error('Empty grid needs [] coordinates.');return null;}if(p.length!==2||p[0]>=grid.length||p[1]>=grid[0].length||grid[p[0]][p[1]]==='#')throw new Error('Choose an open [row,column] inside the grid.');return p;}
  function record(mode,grid,start,target){validateGrid(grid);const t=A.trace(codes,mode,null,'Grid route');const rows=grid.length,cols=rows?grid[0].length:0,n=rows*cols;
    if(!rows){if(start!==null||target!==null)throw new Error('Empty grid needs null coordinates.');t.emit('return {"cost": None, "path": None, "expanded": [], "distance": []}','The empty grid has no route.',{finished:true,result:{cost:null,path:null,expanded:[],distance:[]}});return t.steps;}
    for(const p of [start,target])if(!Array.isArray(p)||p.length!==2||p.some(x=>!Number.isInteger(x))||p[0]<0||p[0]>=rows||p[1]<0||p[1]>=cols||grid[p[0]][p[1]]==='#')throw new Error('Choose open coordinates in the grid.');
    const source=start[0]*cols+start[1],goal=target[0]*cols+target[1],d=Array(n).fill(Infinity),parent=Array(n).fill(null),heap=[],expanded=[];let found=false;
    const h=u=>mode==='manhattan'?Math.abs(Math.floor(u/cols)-target[0])+Math.abs(u%cols-target[1]):0;
    const emit=(line,caption,current=null,changed=null,extra={})=>{
      const nodes=Array.from({length:n},(_,u)=>({id:'v'+u,text:grid[Math.floor(u/cols)][u%cols]==='#'?'#':`${Math.floor(u/cols)},${u%cols}`,meta:`g:${d[u]===Infinity?'∞':d[u]} h:${h(u)}`,x:65+(u%cols)*100,y:55+Math.floor(u/cols)*90,state:u===changed?'changing':u===current?'checking':expanded.includes(u)?'done':''}));
      const links=[];for(let u=0;u<n;u++){const r=Math.floor(u/cols),c=u%cols;if(grid[r][c]==='#')continue;for(const[dr,dc]of [[0,1],[1,0]]){const nr=r+dr,nc=c+dc;if(nr<rows&&nc<cols&&grid[nr][nc]!== '#')links.push({from:'v'+u,to:'v'+(nr*cols+nc)});}}
      t.emit(line,caption,{distance:d,parent,heap,expanded,lanes:[A.lane('Priority frontier · f,g,cell',heap.slice().sort(A.lex).map(x=>`${x[0]}, ${x[1]}, ${Math.floor(x[2]/cols)}:${x[2]%cols}`)),A.lane('Expanded cell IDs (row × width + col)',expanded)],metrics:{'Expanded cells':expanded.length,'Queued promises':heap.length},...extra},{view:{title:'Open grid · # is a wall · unit cost orthogonal moves',width:Math.max(300,cols*100+30),height:Math.max(180,rows*90+30),nodes,edges:links}});
    };
    d[source]=0;heap.push([h(source),0,source]);emit('expanded, found = [], False','Start with f=g+h. Manhattan distance ignores walls and never overestimates this unit grid.');
    while(heap.length){const[estimate,key,u]=A.pop(heap);emit('estimate, key, u = heappop(heap)',`Pop cell ${Math.floor(u/cols)},${u%cols} with f=${estimate}, g=${key}.`,u);if(key!==d[u]){emit('continue  # Stale key.','Skip a stale queued cost.',u);continue;}expanded.push(u);if(u===goal){found=true;emit('found = True','The live goal was popped: its route cost is final.',u);break;}
      const r=Math.floor(u/cols),c=u%cols;for(const[dr,dc]of [[-1,0],[0,1],[1,0],[0,-1]]){const nr=r+dr,nc=c+dc;if(nr<0||nr>=rows||nc<0||nc>=cols||grid[nr][nc]==='#')continue;const v=nr*cols+nc,candidate=key+1;if(candidate<d[v]){d[v]=candidate;parent[v]=u;emit('dist[v], parent[v] = candidate, u','Improve g and save the predecessor.',u,v);A.push(heap,[candidate+h(v),candidate,v]);emit('heappush(heap, (candidate + heuristic(v), candidate, v))','Queue the estimate g+h, retaining old entries until popped.',u,v);}}
    }
    const route=found?A.path(parent,source,goal,d):null,path=route?.map(u=>[Math.floor(u/cols),u%cols])??null,result={cost:found?d[goal]:null,path,expanded,distance:d.map(x=>x===Infinity?null:x)};
    emit('return {"cost": dist[goal] if found else None, "path": path, "expanded": expanded,',found?'One shortest route is final; unexpanded distances remain tentative.':'Frontier exhausted: no route reaches the goal.',null,null,{finished:true,result,lanes:[A.lane(`Final goal cost: ${K.py(result.cost)} · route`,path??[]),A.lane('Expanded cell IDs',expanded)]});return t.steps;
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
    "fn": "min_depth",
    "title": "Minimum Depth of Binary Tree",
    "difficulty": "Easy",
    "slug": "minimum-depth-of-binary-tree",
    "problem": "Return the number of nodes on the shortest root-to-leaf path; empty tree returns0. A missing child is not a leaf.",
    "brute": "Collect every leaf depth with DFS and take the minimum.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef min_depth(root):\n    if root is None:\n        return 0\n    depths = []\n    def visit(node, depth):\n        if node.left is None and node.right is None:\n            depths.append(depth)\n        if node.left is not None:\n            visit(node.left,depth+1)\n        if node.right is not None:\n            visit(node.right,depth+1)\n    visit(root,1)\n    return min(depths)",
    "bruteCost": "O(n) time and O(h+leaves) recursion/collected-depth storage.",
    "optimal": "Use FIFO levels and return at the first actual leaf. All shallower queued depths have already been processed.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\nfrom collections import deque\n\ndef min_depth(root):\n    if root is None:\n        return 0\n    queue = deque([(root,1)])\n    while queue:\n        node,depth = queue.popleft()\n        if node.left is None and node.right is None:\n            return depth\n        if node.left is not None:\n            queue.append((node.left,depth+1))\n        if node.right is not None:\n            queue.append((node.right,depth+1))",
    "optimalCost": "O(n) worst-case time with possible early stop; O(w) frontier storage, where w bounds pending layer width up to a constant factor.",
    "hints": [
      "Collect every leaf depth with DFS and take the minimum.",
      "Use FIFO levels and return at the first actual leaf. All shallower queued depths have already been processed."
    ],
    "trace": [
      [
        "Root1 has only right child2",
        "Root1 is not a leaf",
        "Do not return1"
      ],
      [
        "Node2 has no children",
        "First leaf is depth2",
        "return2"
      ]
    ],
    "edges": "Empty, singleton, one-child chain, shallow leaf beside a deep subtree. Count nodes, not edges.",
    "follow": "On a graph, add discovery marks; a proper tree has one incoming parent path and no cycles."
  },
  {
    "fn": "binary_path",
    "title": "Shortest Path in Binary Matrix",
    "difficulty": "Medium",
    "slug": "shortest-path-in-binary-matrix",
    "problem": "Return the fewest cells in an open path from top-left to bottom-right using eight directions, or -1. Grid may be treated as a rectangle here; preserve it.",
    "brute": "Relax all open cells repeatedly until their best known distances stop improving.",
    "bruteCode": "def binary_path(grid):\n    if not grid or not grid[0] or grid[0][0] or grid[-1][-1]:\n        return -1\n    rows,cols = len(grid),len(grid[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 1\n    changed = True\n    while changed:\n        changed = False\n        for r in range(rows):\n            for c in range(cols):\n                if grid[r][c]:\n                    continue\n                for dr in [-1,0,1]:\n                    for dc in [-1,0,1]:\n                        a,b = r+dr,c+dc\n                        if (dr or dc) and 0 <= a < rows and 0 <= b < cols and not grid[a][b] and dist[a][b] > dist[r][c]+1:\n                            dist[a][b] = dist[r][c]+1\n                            changed = True\n    return -1 if dist[-1][-1] == float(\"inf\") else dist[-1][-1]",
    "bruteCost": "O((RC)²) upper-bound time and O(RC) distance storage.",
    "optimal": "Use A* on the eight-direction grid with Chebyshev distance max(row gap,column gap). It is consistent for unit diagonal moves; Manhattan would overestimate. Count cells, so the start cost is1.",
    "optimalCode": "from heapq import heappop, heappush\n\ndef binary_path(grid):\n    n = len(grid)\n    if not n or grid[0][0] or grid[-1][-1]:\n        return -1\n    d = [[float(\"inf\")] * n for _ in range(n)]\n    d[0][0], heap = 1, [(n, 1, 0, 0)]\n    while heap:\n        estimate, key, r, c = heappop(heap)\n        if key != d[r][c]:\n            continue\n        if r == c == n - 1:\n            return key\n        for dr in (-1,0,1):\n            for dc in (-1,0,1):\n                nr, nc = r + dr, c + dc\n                if (dr or dc) and 0 <= nr < n and 0 <= nc < n and not grid[nr][nc] and key + 1 < d[nr][nc]:\n                    d[nr][nc] = key + 1\n                    h = max(n - 1 - nr, n - 1 - nc)\n                    heappush(heap, (key + 1 + h, key + 1, nr, nc))\n    return -1",
    "optimalCost": "O(N² log(N+1)) time and O(N²) auxiliary, scalar output; plain BFS has an O(N²) worst-case bound here. Guidance can reduce exploration, not this worst-case bound.",
    "hints": [
      "Relax all open cells repeatedly until their best known distances stop improving.",
      "FIFO BFS discovers the shortest unit-step path; store distance at enqueue time to prevent duplicate pending cells."
    ],
    "trace": [
      [
        "[[0,1],[1,0]]",
        "Diagonal move is allowed",
        "length2"
      ],
      [
        "[[0]]",
        "Start already equals destination",
        "length1"
      ]
    ],
    "edges": "Empty, blocked endpoint, disconnected open cells, diagonal-only route; do not confuse eight-neighbor rules with four-neighbor flood fill.",
    "follow": "To return a path, store a predecessor cell on first discovery and walk backward."
  },
  {
    "fn": "minimum_effort",
    "title": "Path With Minimum Effort",
    "difficulty": "Medium",
    "slug": "path-with-minimum-effort",
    "problem": "In a nonempty rectangular height grid, minimize the maximum absolute height change along a four-neighbor path from top-left to bottom-right.",
    "brute": "Enumerate simple cell paths and evaluate each path’s largest step.",
    "bruteCode": "def minimum_effort(heights):\n    rows,cols,best = len(heights),len(heights[0]),float(\"inf\")\n    used = {(0,0)}\n    def visit(r,c,effort):\n        nonlocal best\n        if (r,c) == (rows-1,cols-1):\n            best = min(best,effort)\n            return\n        for a,b in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:\n            if 0 <= a < rows and 0 <= b < cols and (a,b) not in used:\n                candidate = max(effort,abs(heights[r][c]-heights[a][b]))\n                if candidate < best:\n                    used.add((a,b))\n                    visit(a,b,candidate)\n                    used.remove((a,b))\n    visit(0,0,0)\n    return best",
    "bruteCost": "Exponential simple-path enumeration, coarse O(4^(RC)) time, O(RC) path/recursion state; small-input baseline.",
    "optimal": "Use a minimax Dijkstra key: extending a route changes effort to max(previous effort, edge difference), a nondecreasing quantity. For a minimax effort objective, Manhattan steps are not an effort lower bound; zero is a safe heuristic and gives this Dijkstra search.",
    "optimalCode": "from heapq import heappush, heappop\n\ndef minimum_effort(heights):\n    rows,cols = len(heights),len(heights[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 0\n    heap = [(0,0,0)]\n    while heap:\n        effort,r,c = heappop(heap)\n        if effort != dist[r][c]:\n            continue\n        if (r,c) == (rows-1,cols-1):\n            return effort\n        for a,b in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:\n            if 0 <= a < rows and 0 <= b < cols:\n                candidate = max(effort,abs(heights[r][c]-heights[a][b]))\n                if candidate < dist[a][b]:\n                    dist[a][b] = candidate\n                    heappush(heap,(candidate,a,b))",
    "optimalCost": "O(RC log(RC+1)) time and O(RC) distances/heap; each grid vertex has at most four incident steps. The input grid is preserved.",
    "hints": [
      "Enumerate simple cell paths and evaluate each path’s largest step.",
      "Use a minimax Dijkstra key: extending a route changes effort to max(previous effort, edge difference), a nondecreasing quantity."
    ],
    "trace": [
      [
        "[[1,2,2],[3,8,2],[5,3,5]]",
        "A longer route can avoid the worst jump",
        "Minimum effort2"
      ],
      [
        "[[7]]",
        "No step is required",
        "Effort0"
      ]
    ],
    "edges": "One cell, equal heights, narrow grids, alternative routes and ties; ordinary sum distance is a different objective.",
    "follow": "The extension operator must preserve a monotone best-first proof; changing + to an arbitrary operator is not automatically valid."
  },
  {
    "fn": "ladder_length",
    "title": "Word Ladder",
    "difficulty": "Hard",
    "slug": "word-ladder",
    "problem": "Find the shortest sequence length from begin to end changing one lowercase letter at a time. Every intermediate/end word must be in the equal-length dictionary; return0 if impossible.",
    "brute": "Build an explicit graph by comparing every pair of dictionary words and then BFS it.",
    "bruteCode": "from collections import deque\n\ndef ladder_length(begin, end, words):\n    if begin == end:\n        return 1\n    words = set(words)\n    if end not in words:\n        return 0\n    vertices = list(words | {begin})\n    adj = {word:[] for word in vertices}\n    for i,a in enumerate(vertices):\n        for b in vertices[i+1:]:\n            if sum(x != y for x,y in zip(a,b)) == 1:\n                adj[a].append(b)\n                adj[b].append(a)\n    queue, seen = deque([(begin,1)]), {begin}\n    while queue:\n        word,depth = queue.popleft()\n        if word == end:\n            return depth\n        for other in adj[word]:\n            if other not in seen:\n                seen.add(other)\n                queue.append((other,depth+1))\n    return 0",
    "bruteCost": "O(W²L) time and O(W²+WL) graph/text storage for W words of length L.",
    "optimal": "Generate only one-letter substitutions of each dequeued word. Remove a word from the available set when it is enqueued. This is an implicit word-state graph with a zero heuristic; guided search needs a proven lower bound on remaining transformations.",
    "optimalCode": "from collections import deque\nfrom string import ascii_lowercase\n\ndef ladder_length(begin, end, words):\n    if begin == end:\n        return 1\n    available = set(words)\n    if end not in available:\n        return 0\n    available.discard(begin)\n    queue = deque([(begin,1)])\n    while queue:\n        word,depth = queue.popleft()\n        for i in range(len(word)):\n            for char in ascii_lowercase:\n                other = word[:i] + char + word[i+1:]\n                if other in available:\n                    if other == end:\n                        return depth+1\n                    available.remove(other)\n                    queue.append((other,depth+1))\n    return 0",
    "optimalCost": "Expected O(W·26·L²) time accounting for length-L string construction/hashing, O(WL) dictionary/frontier text and O(L) temporary text. Alphabet size26 is fixed.",
    "hints": [
      "Build an explicit graph by comparing every pair of dictionary words and then BFS it.",
      "Generate only one-letter substitutions of each dequeued word. Remove a word from the available set when it is enqueued."
    ],
    "trace": [
      [
        "hit→hot→dot→dog→cog",
        "Every hop changes one letter",
        "length5"
      ],
      [
        "cog absent from dictionary",
        "End is not permitted",
        "return0"
      ]
    ],
    "edges": "Duplicate dictionary words, begin in dictionary, absent end, disconnected words. All words must have the same length; begin=end returns1 as an explicit extension.",
    "follow": "Bidirectional BFS can reduce explored states; Word Ladder II additionally returns all shortest paths and needs a predecessor DAG."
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
    "Minimum Depth of Binary Tree",
    "Easy",
    "minimum-depth-of-binary-tree",
    "Worked above; explain its invariant"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Search prerequisite"
  ],
  [
    "Shortest Path in Binary Matrix",
    "Medium",
    "shortest-path-in-binary-matrix",
    "Worked above; explain its invariant"
  ],
  [
    "Path With Minimum Effort",
    "Medium",
    "path-with-minimum-effort",
    "Worked above; explain its invariant"
  ],
  [
    "Rotting Oranges",
    "Medium",
    "rotting-oranges",
    "Uniform frontier contrast"
  ],
  [
    "Network Delay Time",
    "Medium",
    "network-delay-time",
    "Zero heuristic on weighted states"
  ],
  [
    "Minimum Obstacle Removal to Reach Corner",
    "Medium",
    "minimum-obstacle-removal-to-reach-corner",
    "Match heuristic to price"
  ],
  [
    "Word Ladder",
    "Hard",
    "word-ladder",
    "Worked above; explain its invariant"
  ],
  [
    "Shortest Path in a Grid with Obstacles Elimination",
    "Hard",
    "shortest-path-in-a-grid-with-obstacles-elimination",
    "Position plus remaining resource"
  ]
];
  const quiz=[
  {
    "question": "Which value relaxes a unit-cost neighbor?",
    "options": [
      "g+1",
      "f+1",
      "h-1 only"
    ],
    "correct": 0,
    "why": "g is paid cost; h affects selection, not the actual route price."
  },
  {
    "question": "When may this search stop successfully?",
    "options": [
      "When the goal is first discovered",
      "When the live goal is popped",
      "When any cell has h=0 in the queue"
    ],
    "correct": 1,
    "why": "The minimum-priority extraction certifies the goal cost under this consistent heuristic."
  },
  {
    "question": "What does h=0 produce?",
    "options": [
      "Depth-first search",
      "An invalid search",
      "Dijkstra selection"
    ],
    "correct": 2,
    "why": "Then f=g, so selection uses only paid shortest-path estimates."
  },
  {
    "question": "Why is Manhattan unsuitable for unit-cost diagonal moves?",
    "options": [
      "It can overestimate the remaining moves",
      "It always returns zero",
      "It becomes a negative weight"
    ],
    "correct": 0,
    "why": "One diagonal move can reduce both coordinate gaps at cost1."
  },
  {
    "question": "After early success, are all displayed g values final?",
    "options": [
      "Every open cell is certified",
      "Only settled states are certified",
      "No route cost is certified"
    ],
    "correct": 1,
    "why": "The goal is final, but unexpanded distances remain tentative diagnostics."
  }
];
  const modes={
  "manhattan": {
    "label": "A* · Manhattan estimate",
    "fields": [
      "grid",
      "start",
      "target"
    ]
  },
  "zero": {
    "label": "Zero heuristic · Dijkstra",
    "fields": [
      "grid",
      "start",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Wall detour",
    "mode": "manhattan",
    "values": {
      "grid": "[\".....\",\".###.\",\".....\",\".....\"]",
      "start": "[0,0]",
      "target": "[3,4]"
    }
  },
  {
    "label": "Compare zero heuristic",
    "mode": "zero",
    "values": {
      "grid": "[\".....\",\".###.\",\".....\",\".....\"]",
      "start": "[0,0]",
      "target": "[3,4]"
    }
  },
  {
    "label": "Focused search in open space",
    "mode": "manhattan",
    "values": {
      "grid": "[\"......\",\"......\",\"......\",\"......\",\"......\",\"......\"]",
      "start": "[3,0]",
      "target": "[3,5]"
    }
  },
  {
    "label": "No route",
    "mode": "manhattan",
    "values": {
      "grid": "[\".#.\",\"###\",\".#.\"]",
      "start": "[0,0]",
      "target": "[2,2]"
    }
  },
  {
    "label": "Start is goal",
    "mode": "manhattan",
    "values": {
      "grid": "[\".\"]",
      "start": "[0,0]",
      "target": "[0,0]"
    }
  },
  {
    "label": "Empty grid",
    "mode": "manhattan",
    "values": {
      "grid": "[]",
      "start": "[]",
      "target": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=validateGrid;
  window.AStarLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate,parseGrid,coordinate};
  function boot(){A.mount({id:"a-star",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const grid=read("grid",parseGrid),start=read("start",t=>coordinate(t,grid)),target=read("target",t=>coordinate(t,grid));return record(mode,grid,start,target);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
