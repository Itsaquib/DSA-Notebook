(() => {
  'use strict';const K=window.DSALesson,G=window.StructureView;
  function record(mode,n,edges,source,target=null){if(!['undirected','directed'].includes(mode))throw new Error('Choose directed or undirected BFS.');G.validateGraph(n,edges);if(n===0?(source!==-1||target!==null):!Number.isInteger(source)||source<0||source>=n||target!==null&&(!Number.isInteger(target)||target<0||target>=n))throw new Error('Use source 0..n-1 and optional target -1 or 0..n-1; for n=0 use source=target=-1.');const directed=mode==='directed',adj=Array.from({length:n},()=>[]),seenEdges=[];for(const[u,v]of edges)if(!adj[u].includes(v)){adj[u].push(v);if(!directed&&u!==v)adj[v].push(u);seenEdges.push([u,v]);}
    const distance=Array(n).fill(null),parent=Array(n).fill(null),order=[],queue=[],steps=[],done=new Set();let head=0,scans=0,enqueued=0,peak=0,current=null,changed=null,path=null,context='';
    function emit(line,caption,finished=false){const result={distance,parent,order,path,scans,enqueued,peak,adj};K.capture(steps,codes[mode],line,{array:order,distance,parent,order,path,queue:queue.slice(head),scans,enqueued,peak,adj,finished,result:finished?result:undefined,caption,variables:context,view:G.graphView(n,seenEdges,directed,distance.map((d,i)=>`d=${K.py(d)} p=${K.py(parent[i])}`),distance.map((_,i)=>finished&&distance[i]!==null?'done':i===changed?'changing':i===current?'checking':done.has(i)?'done':''),'BFS graph · distance=None means not reached; parent records first discovery'),metrics:{'Adjacency entries scanned':scans,'Queue appends (mark on discovery)':enqueued,'Peak pending queue':peak},lanes:[{label:'FIFO pending queue · next at the left',values:queue.slice(head),emptyMessage:'No pending vertices'},{label:'Distances · vertex IDs label cells; None means unreachable so far',values:distance.map(K.py),labels:distance.map((_,i)=>'vertex '+i),changing:changed===null?[]:[changed]},{label:'Parents · source and unreached vertices have None',values:parent.map(K.py),labels:parent.map((_,i)=>'vertex '+i)},{label:'Dequeued order · green nodes have finished their neighbor scan',values:order},{label:'Requested target path · None means no request or no route',values:path===null?['None']:path}]});}
    emit('scans, enqueued, peak = 0, 0, 0','Build adjacency lists once; representation construction is separate from traversal scans.');if(!n){emit('"scans": 0, "enqueued": 0, "peak": 0, "adj": []}','The empty graph has no start vertex and no path.',true);return steps;}
    queue.push(source);distance[source]=0;enqueued=1;peak=1;changed=source;context='source '+source;emit('enqueued, peak = 1, 1','Mark the source distance before it can be rediscovered.');changed=null;
    while(head<queue.length){const u=queue[head++];current=u;order.push(u);context=`dequeue ${u}, distance ${distance[u]}`;emit('order.append(u)','Remove the earliest discovered pending vertex.');for(const v of adj[u]){scans++;changed=null;emit('scans += 1',`Inspect edge ${u} → ${v}; discovered vertices are never enqueued again.`);if(distance[v]===null){distance[v]=distance[u]+1;changed=v;emit('distance[v] = distance[u] + 1','First discovery gives the minimum number of unit-weight edges.');parent[v]=u;emit('parent[v] = u','Keep this first-discovery predecessor for one shortest path.');queue.push(v);enqueued++;peak=Math.max(peak,queue.length-head);emit('peak = max(peak, len(queue))','Append at the FIFO back; cycles and self-loops cannot duplicate an entry.');changed=null;}}done.add(u);}
    current=null;if(target!==null&&distance[target]!==null){path=[];let at=target;while(at!==null){path.push(at);current=at;emit('path.append(current)','Follow parent links backward from target to source.');at=parent[at];}path.reverse();current=null;emit('path.reverse()','Reverse the parent chain into a forward shortest path.');}
    emit('"scans": scans, "enqueued": enqueued, "peak": peak, "adj": adj}','Reachable traversal complete; disconnected vertices retain None.',true);return steps;
  }
  const codes={
  "undirected": [
    "from collections import deque",
    "",
    "def bfs(n, edges, source, target=None, directed=False):",
    "    # Vertices are 0..n-1; simple edges retain their input order.",
    "    adj = [[] for _ in range(n)]",
    "    for u, v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    distance, parent, order = [None] * n, [None] * n, []",
    "    scans, enqueued, peak = 0, 0, 0",
    "    if n == 0:",
    "        return {\"distance\": [], \"parent\": [], \"order\": [], \"path\": None,",
    "                \"scans\": 0, \"enqueued\": 0, \"peak\": 0, \"adj\": []}",
    "    if not 0 <= source < n or (target is not None and not 0 <= target < n):",
    "        raise IndexError(\"vertex outside graph\")",
    "    queue = deque([source])",
    "    distance[source] = 0  # mark before any neighbor can rediscover it",
    "    enqueued, peak = 1, 1",
    "    while queue:",
    "        u = queue.popleft()",
    "        order.append(u)",
    "        for v in adj[u]:",
    "            scans += 1",
    "            if distance[v] is None:",
    "                distance[v] = distance[u] + 1",
    "                parent[v] = u",
    "                queue.append(v)",
    "                enqueued += 1",
    "                peak = max(peak, len(queue))",
    "    path = None",
    "    if target is not None and distance[target] is not None:",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"enqueued\": enqueued, \"peak\": peak, \"adj\": adj}"
  ],
  "directed": [
    "from collections import deque",
    "",
    "def bfs(n, edges, source, target=None, directed=True):",
    "    # Vertices are 0..n-1; simple edges retain their input order.",
    "    adj = [[] for _ in range(n)]",
    "    for u, v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    distance, parent, order = [None] * n, [None] * n, []",
    "    scans, enqueued, peak = 0, 0, 0",
    "    if n == 0:",
    "        return {\"distance\": [], \"parent\": [], \"order\": [], \"path\": None,",
    "                \"scans\": 0, \"enqueued\": 0, \"peak\": 0, \"adj\": []}",
    "    if not 0 <= source < n or (target is not None and not 0 <= target < n):",
    "        raise IndexError(\"vertex outside graph\")",
    "    queue = deque([source])",
    "    distance[source] = 0  # mark before any neighbor can rediscover it",
    "    enqueued, peak = 1, 1",
    "    while queue:",
    "        u = queue.popleft()",
    "        order.append(u)",
    "        for v in adj[u]:",
    "            scans += 1",
    "            if distance[v] is None:",
    "                distance[v] = distance[u] + 1",
    "                parent[v] = u",
    "                queue.append(v)",
    "                enqueued += 1",
    "                peak = max(peak, len(queue))",
    "    path = None",
    "    if target is not None and distance[target] is not None:",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"enqueued\": enqueued, \"peak\": peak, \"adj\": adj}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "flood_fill",
    "title": "Flood Fill",
    "difficulty": "Easy",
    "slug": "flood-fill",
    "problem": "Return a copy of a rectangular image where the four-neighbor component containing (sr,sc) has the new color. Preserve the input image.",
    "brute": "Grow a reached-cell set by rescanning the image until no neighboring old-color cell can be added.",
    "bruteCode": "def flood_fill(image, sr, sc, color):\n    result = [row[:] for row in image]\n    rows,cols,old = len(image),len(image[0]),image[sr][sc]\n    reached = {(sr,sc)}\n    while True:\n        extra = {(r,c) for r in range(rows) for c in range(cols)\n                 if image[r][c] == old and any((r+dr,c+dc) in reached for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)])}\n        if extra <= reached:\n            break\n        reached |= extra\n    for r,c in reached:\n        result[r][c] = color\n    return result",
    "bruteCost": "O((RC)²) expected upper-bound time, O(RC) reached/output storage.",
    "optimal": "Queue the start cell and mark by recoloring on discovery. If the old and new colors are equal, return the copied image immediately.",
    "optimalCode": "from collections import deque\n\ndef flood_fill(image, sr, sc, color):\n    result = [row[:] for row in image]\n    rows,cols,old = len(image),len(image[0]),image[sr][sc]\n    if old == color:\n        return result\n    queue = deque([(sr,sc)])\n    result[sr][sc] = color\n    while queue:\n        r,c = queue.popleft()\n        for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]:\n            a,b = r+dr,c+dc\n            if 0 <= a < rows and 0 <= b < cols and result[a][b] == old:\n                result[a][b] = color\n                queue.append((a,b))\n    return result",
    "optimalCost": "O(RC) time including the copy; O(RC) returned image plus O(RC) queue worst case. Input remains unchanged.",
    "hints": [
      "Grow a reached-cell set by rescanning the image until no neighboring old-color cell can be added.",
      "Queue the start cell and mark by recoloring on discovery. If the old and new colors are equal, return the copied image immediately."
    ],
    "trace": [
      [
        "[[1,1],[1,0]], start0,0 color2",
        "Discover only cells matching old color1",
        "[[2,2],[2,0]]"
      ],
      [
        "New color already1",
        "Return immediately to avoid requeueing",
        "Independent copy"
      ]
    ],
    "edges": "Valid start in a nonempty rectangle, single cell, unchanged color, nonconnected equal-color regions.",
    "follow": "The official task permits in-place recoloring; remove the copy only when mutation is part of the contract."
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
    "fn": "oranges",
    "title": "Rotting Oranges",
    "difficulty": "Medium",
    "slug": "rotting-oranges",
    "problem": "In a 0/1/2 grid, all rotten oranges spread simultaneously to four-neighbor fresh oranges each minute. Return minutes until all fresh rot, or -1; preserve input.",
    "brute": "Rescan the full grid each minute, collecting newly infected cells before applying any changes.",
    "bruteCode": "def oranges(grid):\n    a = [row[:] for row in grid]\n    if not a or not a[0]:\n        return 0\n    rows,cols,minutes = len(a),len(a[0]),0\n    while any(1 in row for row in a):\n        infected = []\n        for r in range(rows):\n            for c in range(cols):\n                if a[r][c] == 1 and any(0 <= r+dr < rows and 0 <= c+dc < cols and a[r+dr][c+dc] == 2\n                                       for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]):\n                    infected.append((r,c))\n        if not infected:\n            return -1\n        for r,c in infected:\n            a[r][c] = 2\n        minutes += 1\n    return minutes",
    "bruteCost": "O((RC)²) worst-case time and O(RC) copied grid/new-frontier storage.",
    "optimal": "Seed one FIFO queue with every initial rotten orange at time0, then mark fresh neighbors as rotten when enqueuing.",
    "optimalCode": "from collections import deque\n\ndef oranges(grid):\n    a = [row[:] for row in grid]\n    if not a or not a[0]:\n        return 0\n    rows,cols,queue,fresh = len(a),len(a[0]),deque(),0\n    for r in range(rows):\n        for c in range(cols):\n            if a[r][c] == 2:\n                queue.append((r,c,0))\n            elif a[r][c] == 1:\n                fresh += 1\n    minutes = 0\n    while queue:\n        r,c,minutes = queue.popleft()\n        for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]:\n            x,y = r+dr,c+dc\n            if 0 <= x < rows and 0 <= y < cols and a[x][y] == 1:\n                a[x][y] = 2\n                fresh -= 1\n                queue.append((x,y,minutes+1))\n    return minutes if fresh == 0 else -1",
    "optimalCost": "O(RC) time and O(RC) copied grid/queue space. Every orange is enqueued at most once; all sources share one clock.",
    "hints": [
      "Rescan the full grid each minute, collecting newly infected cells before applying any changes.",
      "Seed one FIFO queue with every initial rotten orange at time0, then mark fresh neighbors as rotten when enqueuing."
    ],
    "trace": [
      [
        "[[2,1,1],[1,1,0],[0,1,1]]",
        "Minute layers spread from the initial2",
        "last fresh rots at4"
      ],
      [
        "Fresh region has no source route",
        "Queue exhausts with fresh>0",
        "-1"
      ]
    ],
    "edges": "No fresh oranges returns0, no rotten source, blocked regions, multiple sources. Initial sources all have time0.",
    "follow": "For unequal travel times, FIFO edge-count order is insufficient; use a shortest-path method matching weights."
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
    "optimal": "FIFO BFS discovers the shortest unit-step path; store distance at enqueue time to prevent duplicate pending cells.",
    "optimalCode": "from collections import deque\n\ndef binary_path(grid):\n    if not grid or not grid[0] or grid[0][0] or grid[-1][-1]:\n        return -1\n    rows,cols = len(grid),len(grid[0])\n    dist = [[0]*cols for _ in range(rows)]\n    dist[0][0] = 1\n    queue = deque([(0,0)])\n    while queue:\n        r,c = queue.popleft()\n        if (r,c) == (rows-1,cols-1):\n            return dist[r][c]\n        for dr in [-1,0,1]:\n            for dc in [-1,0,1]:\n                a,b = r+dr,c+dc\n                if (dr or dc) and 0 <= a < rows and 0 <= b < cols and not grid[a][b] and dist[a][b] == 0:\n                    dist[a][b] = dist[r][c]+1\n                    queue.append((a,b))\n    return -1",
    "optimalCost": "O(RC) time and O(RC) distances/frontier; eight neighbors is a constant. Path length counts cells, so source distance is1.",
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
    "fn": "ladder_length",
    "title": "Word Ladder",
    "difficulty": "Hard",
    "slug": "word-ladder",
    "problem": "Find the shortest sequence length from begin to end changing one lowercase letter at a time. Every intermediate/end word must be in the equal-length dictionary; return0 if impossible.",
    "brute": "Build an explicit graph by comparing every pair of dictionary words and then BFS it.",
    "bruteCode": "from collections import deque\n\ndef ladder_length(begin, end, words):\n    if begin == end:\n        return 1\n    words = set(words)\n    if end not in words:\n        return 0\n    vertices = list(words | {begin})\n    adj = {word:[] for word in vertices}\n    for i,a in enumerate(vertices):\n        for b in vertices[i+1:]:\n            if sum(x != y for x,y in zip(a,b)) == 1:\n                adj[a].append(b)\n                adj[b].append(a)\n    queue, seen = deque([(begin,1)]), {begin}\n    while queue:\n        word,depth = queue.popleft()\n        if word == end:\n            return depth\n        for other in adj[word]:\n            if other not in seen:\n                seen.add(other)\n                queue.append((other,depth+1))\n    return 0",
    "bruteCost": "O(W²L) time and O(W²+WL) graph/text storage for W words of length L.",
    "optimal": "Generate only one-letter substitutions of each dequeued word. Remove a word from the available set when it is enqueued.",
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
    "Flood Fill",
    "Easy",
    "flood-fill",
    "Explain the invariant and state the input contract"
  ],
  [
    "Minimum Depth of Binary Tree",
    "Easy",
    "minimum-depth-of-binary-tree",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Reachability versus minimum hops"
  ],
  [
    "Rotting Oranges",
    "Medium",
    "rotting-oranges",
    "Explain the invariant and state the input contract"
  ],
  [
    "Shortest Path in Binary Matrix",
    "Medium",
    "shortest-path-in-binary-matrix",
    "Explain the invariant and state the input contract"
  ],
  [
    "Binary Tree Level Order Traversal",
    "Medium",
    "binary-tree-level-order-traversal",
    "Queue levels"
  ],
  [
    "01 Matrix",
    "Medium",
    "01-matrix",
    "Multiple sources at distance0"
  ],
  [
    "Open the Lock",
    "Medium",
    "open-the-lock",
    "Implicit graph states and forbidden vertices"
  ],
  [
    "Word Ladder",
    "Hard",
    "word-ladder",
    "Explain the invariant and state the input contract"
  ],
  [
    "Bus Routes",
    "Hard",
    "bus-routes",
    "Choose stops or routes as states"
  ]
];
  const quiz=[
  {
    "question": "When should an unseen vertex be marked?",
    "options": [
      "Only when it is popped",
      "After the whole traversal",
      "Before appending it to the queue"
    ],
    "correct": 2,
    "why": "Marking at discovery prevents duplicate pending entries."
  },
  {
    "question": "Why is first-discovery distance shortest?",
    "options": [
      "Every graph is a tree",
      "FIFO processes shallower layers first",
      "Neighbors are numerically sorted"
    ],
    "correct": 1,
    "why": "All routes with fewer edges have had their frontier processed first."
  },
  {
    "question": "Distance from a source to itself?",
    "options": [
      "0 edges",
      "1 edge",
      "None"
    ],
    "correct": 0,
    "why": "A source starts at edge distance0; its path contains one vertex."
  },
  {
    "question": "Which vertex order is required?",
    "options": [
      "LIFO newest first",
      "Largest ID first",
      "FIFO oldest pending first"
    ],
    "correct": 2,
    "why": "A stack breaks the BFS layer invariant."
  },
  {
    "question": "What does distance=None mean after completion?",
    "options": [
      "An invalid parent cycle",
      "Unreachable from this source",
      "Another source at distance0"
    ],
    "correct": 1,
    "why": "Disconnected or backward-only directed vertices remain unreached."
  }
];
  const modes={
  "undirected": {
    "label": "BFS · undirected unit edges",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  },
  "directed": {
    "label": "BFS · directed unit edges",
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
    "label": "Two shortest routes",
    "mode": "undirected",
    "values": {
      "n": "5",
      "edges": "[[0,1],[0,2],[1,3],[2,3]]",
      "source": "0",
      "target": "3"
    }
  },
  {
    "label": "Directed unreachable target",
    "mode": "directed",
    "values": {
      "n": "4",
      "edges": "[[0,1],[2,1],[1,1]]",
      "source": "0",
      "target": "2"
    }
  },
  {
    "label": "Empty graph",
    "mode": "undirected",
    "values": {
      "n": "0",
      "edges": "[]",
      "source": "-1",
      "target": "-1"
    }
  }
];
  window.BFSLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges:G.parseEdges};
  function boot(){K.mount({id:"bfs",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=G.parseEdges(t);G.validateGraph(n,a);return a;});return record(mode,n,edges,read("source",t=>K.integer(t,n?0:-1,n?n-1:-1)),read("target",t=>{const v=K.integer(t,-1,n-1);return v===-1?null:v;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
