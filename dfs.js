(() => {
 'use strict';const K=window.DSALesson,L=window.GraphLab;
 function record(mode,n,edges,start=null){if(!['recursive-undirected','recursive-directed','frames-undirected','frames-directed'].includes(mode))throw new Error('Choose a DFS mode.');const g=L.prepare(n,edges,mode.endsWith('-directed'));if(start!==null&&(!Number.isInteger(start)||start<0||start>=n))throw new Error('Start must be an existing vertex, or -1 for all components.');const color=Array(n).fill(0),parent=Array(n).fill(null),entry=Array(n).fill(null),exit=Array(n).fill(null),preorder=[],postorder=[],roots=[],frames=[];let scans=0,clock=0,peak=0,current=null,changed=null;
 const r=L.recorder(mode,codes,g,'Graph during DFS · active means entered but not finished');
 function emit(line,caption,finished=false){const result={preorder,postorder,parent,entry,exit,color,roots,scans,peak};r.emit(line,caption,{...result,metadata:color.map((c,i)=>`${['unseen','active','finished'][c]} · ${K.py(entry[i])}/${K.py(exit[i])}`),states:L.colors(color,current,changed),finished,result:finished?result:undefined,variables:`start=${start===null?'all components':start}; current=${K.py(current)}`,metrics:{'Adjacency entries scanned':scans,'Peak active node frames':peak,'Timestamp events':clock},lanes:[{label:'Active DFS frames · vertex / next neighbor; newest at right',values:frames.map(([u,k])=>`${u} / next ${k}`),emptyMessage:'No active DFS frames'},{label:'Entry order · first discovery',values:preorder},{label:'Finish order · descendants finish before their parent',values:postorder},{label:'Parents · None marks a root or an unreached vertex',values:parent.map(K.py),labels:parent.map((_,i)=>'vertex '+i)}]});}
 const recursive=mode.startsWith('recursive');emit(recursive?'scans, clock, depth, peak = 0, 0, 0, 0':'scans, clock, peak = 0, 0, 0','Prepare explicit vertices and adjacency; construction is outside traversal counters.');
 function visit(u){color[u]=1;entry[u]=clock++;preorder.push(u);frames.push([u,0]);peak=Math.max(peak,frames.length);current=u;changed=u;emit('peak = max(peak, depth)','Enter this node once; its call stays active while descendants are explored.');changed=null;for(const v of g.adj[u]){frames.at(-1)[1]++;current=u;scans++;emit('scans += 1',`Inspect ${u} → ${v}; only an unseen neighbor starts another call.`);if(color[v]===0){parent[v]=u;emit('parent[v] = u','Record the first-discovery tree edge.');visit(v);}}color[u]=2;exit[u]=clock++;postorder.push(u);current=u;emit('postorder.append(u)','All neighbors have been considered; assign an exit time and emit postorder.');frames.pop();}
 const candidates=start===null?Array.from({length:n},(_,i)=>i):[start];for(const root of candidates){if(color[root])continue;roots.push(root);if(recursive)visit(root);else{color[root]=1;entry[root]=clock++;preorder.push(root);frames.push([root,0]);peak=Math.max(peak,frames.length);current=root;changed=root;emit('peak = max(peak, len(frames))  # root frame','Start a new explicit frame, retaining the next-neighbor position.');changed=null;while(frames.length){const[u,k]=frames.at(-1);current=u;if(k===g.adj[u].length){color[u]=2;exit[u]=clock++;postorder.push(u);emit('postorder.append(u)','Finish this frame only after all of its descendants.');frames.pop();continue;}const v=g.adj[u][k];frames.at(-1)[1]++;scans++;emit('scans += 1',`Read ${u} → ${v}; the parent frame remembers where to resume.`);if(color[v]===0){parent[v]=u;color[v]=1;entry[v]=clock++;preorder.push(v);frames.push([v,0]);peak=Math.max(peak,frames.length);current=v;changed=v;emit('peak = max(peak, len(frames))  # child frame','Suspend the caller and descend with one new node frame.');changed=null;}}}}
 current=null;emit('"scans": scans, "peak": peak}','DFS complete; parent paths are traversal routes, not minimum-hop guarantees.',true);return r.steps;
 }

 const codes={
  "recursive-undirected": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def dfs(n, edges, start=None, directed=False):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent = [0]*n, [None]*n",
    "    entry, exit_time = [None]*n, [None]*n",
    "    preorder, postorder, roots = [], [], []",
    "    scans, clock, depth, peak = 0, 0, 0, 0",
    "    def visit(u):",
    "        nonlocal scans, clock, depth, peak",
    "        color[u] = 1  # active",
    "        entry[u] = clock",
    "        clock += 1  # enter timestamp",
    "        preorder.append(u)",
    "        depth += 1",
    "        peak = max(peak, depth)",
    "        for v in adj[u]:",
    "            scans += 1",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                visit(v)",
    "        color[u] = 2  # finished",
    "        exit_time[u] = clock",
    "        clock += 1  # exit timestamp",
    "        postorder.append(u)",
    "        depth -= 1",
    "    candidates = range(n) if start is None else [start]",
    "    for root in candidates:",
    "        if color[root] == 0:",
    "            roots.append(root)",
    "            visit(root)",
    "    return {\"preorder\": preorder, \"postorder\": postorder, \"parent\": parent,",
    "            \"entry\": entry, \"exit\": exit_time, \"color\": color, \"roots\": roots,",
    "            \"scans\": scans, \"peak\": peak}"
  ],
  "recursive-directed": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def dfs(n, edges, start=None, directed=True):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent = [0]*n, [None]*n",
    "    entry, exit_time = [None]*n, [None]*n",
    "    preorder, postorder, roots = [], [], []",
    "    scans, clock, depth, peak = 0, 0, 0, 0",
    "    def visit(u):",
    "        nonlocal scans, clock, depth, peak",
    "        color[u] = 1  # active",
    "        entry[u] = clock",
    "        clock += 1  # enter timestamp",
    "        preorder.append(u)",
    "        depth += 1",
    "        peak = max(peak, depth)",
    "        for v in adj[u]:",
    "            scans += 1",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                visit(v)",
    "        color[u] = 2  # finished",
    "        exit_time[u] = clock",
    "        clock += 1  # exit timestamp",
    "        postorder.append(u)",
    "        depth -= 1",
    "    candidates = range(n) if start is None else [start]",
    "    for root in candidates:",
    "        if color[root] == 0:",
    "            roots.append(root)",
    "            visit(root)",
    "    return {\"preorder\": preorder, \"postorder\": postorder, \"parent\": parent,",
    "            \"entry\": entry, \"exit\": exit_time, \"color\": color, \"roots\": roots,",
    "            \"scans\": scans, \"peak\": peak}"
  ],
  "frames-undirected": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def dfs(n, edges, start=None, directed=False):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent = [0]*n, [None]*n",
    "    entry, exit_time = [None]*n, [None]*n",
    "    preorder, postorder, roots = [], [], []",
    "    scans, clock, peak = 0, 0, 0",
    "    candidates = range(n) if start is None else [start]",
    "    for root in candidates:",
    "        if color[root] != 0:",
    "            continue",
    "        roots.append(root)",
    "        color[root] = 1",
    "        entry[root] = clock",
    "        clock += 1  # root timestamp",
    "        preorder.append(root)",
    "        frames = [[root,0]]  # vertex and next neighbor position",
    "        peak = max(peak, len(frames))  # root frame",
    "        while frames:",
    "            u,index = frames[-1]",
    "            if index == len(adj[u]):",
    "                color[u] = 2",
    "                exit_time[u] = clock",
    "                clock += 1  # finish timestamp",
    "                postorder.append(u)",
    "                frames.pop()",
    "                continue",
    "            v = adj[u][index]",
    "            frames[-1][1] += 1",
    "            scans += 1",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                color[v] = 1",
    "                entry[v] = clock",
    "                clock += 1  # child timestamp",
    "                preorder.append(v)",
    "                frames.append([v,0])",
    "                peak = max(peak, len(frames))  # child frame",
    "    return {\"preorder\": preorder, \"postorder\": postorder, \"parent\": parent,",
    "            \"entry\": entry, \"exit\": exit_time, \"color\": color, \"roots\": roots,",
    "            \"scans\": scans, \"peak\": peak}"
  ],
  "frames-directed": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def dfs(n, edges, start=None, directed=True):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent = [0]*n, [None]*n",
    "    entry, exit_time = [None]*n, [None]*n",
    "    preorder, postorder, roots = [], [], []",
    "    scans, clock, peak = 0, 0, 0",
    "    candidates = range(n) if start is None else [start]",
    "    for root in candidates:",
    "        if color[root] != 0:",
    "            continue",
    "        roots.append(root)",
    "        color[root] = 1",
    "        entry[root] = clock",
    "        clock += 1  # root timestamp",
    "        preorder.append(root)",
    "        frames = [[root,0]]  # vertex and next neighbor position",
    "        peak = max(peak, len(frames))  # root frame",
    "        while frames:",
    "            u,index = frames[-1]",
    "            if index == len(adj[u]):",
    "                color[u] = 2",
    "                exit_time[u] = clock",
    "                clock += 1  # finish timestamp",
    "                postorder.append(u)",
    "                frames.pop()",
    "                continue",
    "            v = adj[u][index]",
    "            frames[-1][1] += 1",
    "            scans += 1",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                color[v] = 1",
    "                entry[v] = clock",
    "                clock += 1  # child timestamp",
    "                preorder.append(v)",
    "                frames.append([v,0])",
    "                peak = max(peak, len(frames))  # child frame",
    "    return {\"preorder\": preorder, \"postorder\": postorder, \"parent\": parent,",
    "            \"entry\": entry, \"exit\": exit_time, \"color\": color, \"roots\": roots,",
    "            \"scans\": scans, \"peak\": peak}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "valid_path",
    "title": "Find if Path Exists in Graph",
    "difficulty": "Easy",
    "slug": "find-if-path-exists-in-graph",
    "problem": "For vertices 0..n-1 and undirected edges, decide whether source can reach destination. Isolated vertices and self-loops are allowed.",
    "brute": "Repeatedly scan every edge until the reachable set stops growing.",
    "bruteCode": "def valid_path(n, edges, source, destination):\n    reached = {source}\n    while True:\n        old = len(reached)\n        for u,v in edges:\n            if u in reached or v in reached:\n                reached.update((u,v))\n        if len(reached) == old:\n            return destination in reached",
    "bruteCost": "O(V(E+1)) expected upper-bound time and O(V) reached storage.",
    "optimal": "Build adjacency lists and visit each reachable vertex once with an explicit stack; traversal discipline follows in later lessons.",
    "optimalCode": "def valid_path(n, edges, source, destination):\n    adj = [[] for _ in range(n)]\n    for u,v in edges:\n        adj[u].append(v)\n        adj[v].append(u)\n    seen, stack = {source}, [source]\n    while stack:\n        u = stack.pop()\n        if u == destination:\n            return True\n        for v in adj[u]:\n            if v not in seen:\n                seen.add(v)\n                stack.append(v)\n    return False",
    "optimalCost": "O(V+E) expected time, O(V+E) adjacency storage and O(V) seen/stack. Mark when pushing.",
    "hints": [
      "Repeatedly scan every edge until the reachable set stops growing.",
      "Build adjacency lists and visit each reachable vertex once with an explicit stack; traversal discipline follows in later lessons."
    ],
    "trace": [
      [
        "n=4, edges [[0,1],[1,2]], source0,target2",
        "Adjacency follows 0→1→2",
        "True"
      ],
      [
        "target3 has an allocated empty row",
        "No link reaches 3",
        "False"
      ]
    ],
    "edges": "Source equals destination, disconnected vertices, loops, repeated edges; valid vertex IDs required.",
    "follow": "For a shortest unweighted path use a FIFO queue and parent links, not an arbitrary stack."
  },
  {
    "fn": "dfs_fill",
    "title": "Flood Fill",
    "difficulty": "Easy",
    "slug": "flood-fill",
    "problem": "Recolor the four-neighbor component of a valid start cell in a nonempty rectangular image. Return an independent image and preserve input.",
    "brute": "Repeatedly rescan the grid for old-color cells adjacent to the reached component.",
    "bruteCode": "def dfs_fill(image, sr, sc, color):\n    rows,cols,old = len(image),len(image[0]),image[sr][sc]\n    seen = {(sr,sc)}\n    while True:\n        extra = {(r,c) for r in range(rows) for c in range(cols) if image[r][c] == old\n                 and any((r+dr,c+dc) in seen for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)])}\n        if extra <= seen:\n            break\n        seen |= extra\n    return [[color if (r,c) in seen else image[r][c] for c in range(cols)] for r in range(rows)]",
    "bruteCost": "O((RC)²) expected upper-bound time, O(RC) reached/output storage.",
    "optimal": "Use an explicit stack and recolor when pushing. Equal old/new colors require an early return so recoloring still acts as a visited marker.",
    "optimalCode": "def dfs_fill(image, sr, sc, color):\n    result = [row[:] for row in image]\n    old = image[sr][sc]\n    if old == color:\n        return result\n    rows,cols,stack = len(image),len(image[0]),[(sr,sc)]\n    result[sr][sc] = color\n    while stack:\n        r,c = stack.pop()\n        for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]:\n            a,b = r+dr,c+dc\n            if 0 <= a < rows and 0 <= b < cols and result[a][b] == old:\n                result[a][b] = color\n                stack.append((a,b))\n    return result",
    "optimalCost": "O(RC) time including the copy; O(RC) returned image and O(RC) pending stack worst case.",
    "hints": [
      "Repeatedly rescan the grid for old-color cells adjacent to the reached component.",
      "Use an explicit stack and recolor when pushing. Equal old/new colors require an early return so recoloring still acts as a visited marker."
    ],
    "trace": [
      [
        "[[1,1],[1,0]], start0,0, new2",
        "Mark each matching neighbor before pushing",
        "[[2,2],[2,0]]"
      ],
      [
        "old color equals new",
        "No marker change would distinguish visits",
        "Return copied image immediately"
      ]
    ],
    "edges": "Single cell, unchanged color, disconnected equal-color cells; valid start and rectangular image required.",
    "follow": "This stack is a reachability worklist; exact recursive discovery/finish order needs resumable frames like the main lab."
  },
  {
    "fn": "islands",
    "title": "Number of Islands",
    "difficulty": "Medium",
    "slug": "number-of-islands",
    "problem": "Count four-neighbor components of string \"1\" land in a rectangular grid; preserve input. Empty grid returns0.",
    "brute": "Treat each land cell as a label and repeatedly merge labels across adjacent land until components agree.",
    "bruteCode": "def islands(grid):\n    if not grid or not grid[0]:\n        return 0\n    rows,cols = len(grid),len(grid[0])\n    labels = {(r,c):(r,c) for r in range(rows) for c in range(cols) if grid[r][c] == \"1\"}\n    for r,c in list(labels):\n        for p in [(r+1,c),(r,c+1)]:\n            if p in labels and labels[r,c] != labels[p]:\n                old,new = labels[p],labels[r,c]\n                labels = {cell:new if label == old else label for cell,label in labels.items()}\n    return len(set(labels.values()))",
    "bruteCost": "O((RC)²) expected upper-bound time and O(RC) labels/temporary storage.",
    "optimal": "Each unseen land cell starts one DFS component. Mark land when pushing so each cell enters the stack once.",
    "optimalCode": "def islands(grid):\n    if not grid or not grid[0]:\n        return 0\n    rows,cols,seen,answer = len(grid),len(grid[0]),set(),0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] != \"1\" or (r,c) in seen:\n                continue\n            answer += 1\n            seen.add((r,c))\n            stack = [(r,c)]\n            while stack:\n                x,y = stack.pop()\n                for a,b in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:\n                    if 0 <= a < rows and 0 <= b < cols and grid[a][b] == \"1\" and (a,b) not in seen:\n                        seen.add((a,b))\n                        stack.append((a,b))\n    return answer",
    "optimalCost": "O(RC) expected time, O(RC) seen/stack worst case. In-place marking is another contract, not used here.",
    "hints": [
      "Treat each land cell as a label and repeatedly merge labels across adjacent land until components agree.",
      "Each unseen land cell starts one DFS component. Mark land when pushing so each cell enters the stack once."
    ],
    "trace": [
      [
        "[[1,1,0],[0,1,0],[1,0,1]]",
        "First component visits three cells",
        "Count1"
      ],
      [
        "Two remaining isolated land cells",
        "Each starts another traversal",
        "Count3"
      ]
    ],
    "edges": "All water, all land, diagonal-only adjacency, empty rows; diagonals do not connect islands.",
    "follow": "For eight-neighbor islands, change the adjacency definition before reasoning about the answer."
  },
  {
    "fn": "clone_graph",
    "title": "Clone Graph",
    "difficulty": "Medium",
    "slug": "clone-graph",
    "problem": "Return a deep clone of the component reachable from node, retaining ordered neighbor references, duplicate references and loops. Node identities, not values, define correspondence; None returnsNone.",
    "brute": "Enumerate original nodes, allocate clones, then use linear list searches to reconnect every neighbor.",
    "bruteCode": "class Node:\n    def __init__(self, val=0, neighbors=None):\n        self.val = val\n        self.neighbors = [] if neighbors is None else neighbors\n\ndef clone_graph(node):\n    if node is None:\n        return None\n    originals,stack = [],[node]\n    while stack:\n        current = stack.pop()\n        if current in originals:\n            continue\n        originals.append(current)\n        stack.extend(current.neighbors)\n    copies = [Node(old.val) for old in originals]\n    for i,old in enumerate(originals):\n        copies[i].neighbors = [copies[originals.index(v)] for v in old.neighbors]\n    return copies[0]",
    "bruteCost": "O((V+E)V) time for linear identity searches; O(V+E) clone output and O(V+E) pending/temporary state.",
    "optimal": "Allocate a clone on first discovery and store it in an original-object → clone map before following links. Cycles can then point to an already allocated clone.",
    "optimalCode": "class Node:\n    def __init__(self, val=0, neighbors=None):\n        self.val = val\n        self.neighbors = [] if neighbors is None else neighbors\n\ndef clone_graph(node):\n    if node is None:\n        return None\n    copies,stack = {node:Node(node.val)},[node]\n    while stack:\n        old = stack.pop()\n        for neighbor in old.neighbors:\n            if neighbor not in copies:\n                copies[neighbor] = Node(neighbor.val)\n                stack.append(neighbor)\n            copies[old].neighbors.append(copies[neighbor])\n    return copies[node]",
    "optimalCost": "Expected O(V+E) time, O(V) map/stack and O(V+E) returned clone storage. Objects use default identity hashing.",
    "hints": [
      "Enumerate original nodes, allocate clones, then use linear list searches to reconnect every neighbor.",
      "Allocate a clone on first discovery and store it in an original-object → clone map before following links. Cycles can then point to an already allocated clone."
    ],
    "trace": [
      [
        "a and b have equal values but distinct identities",
        "Allocate two different clone objects",
        "Do not merge by value"
      ],
      [
        "a points to itself",
        "Map entry exists before scanning its links",
        "clone points to itself"
      ]
    ],
    "edges": "None, self-loop, repeated values/neighbor references, cycles; do not return original nodes or alias neighbor lists.",
    "follow": "For a whole graph with disconnected components, accept a vertex inventory and start every unseen component."
  },
  {
    "fn": "itinerary",
    "title": "Reconstruct Itinerary",
    "difficulty": "Hard",
    "slug": "reconstruct-itinerary",
    "problem": "Use every directed airline ticket exactly once, starting at JFK, and return the lexicographically smallest airport sequence. Tickets may repeat; this adapter returnsNone when no complete valid route exists.",
    "brute": "Try unused tickets in lexical order with backtracking; return the first complete route.",
    "bruteCode": "def itinerary(tickets):\n    indexed = sorted(enumerate(tickets),key=lambda pair:(pair[1][1],pair[0]))\n    used,path = set(),[\"JFK\"]\n    def visit():\n        if len(used) == len(tickets):\n            return list(path)\n        for i,(origin,destination) in indexed:\n            if i not in used and origin == path[-1]:\n                used.add(i)\n                path.append(destination)\n                answer = visit()\n                if answer is not None:\n                    return answer\n                path.pop()\n                used.remove(i)\n        return None\n    return visit()",
    "bruteCost": "O(E·E!) coarse upper-bound time, O(E) recursion/path/used state plus route output; intended as a small-input baseline.",
    "optimal": "Hierholzer’s algorithm consumes lexical outgoing edges, appending an airport only after its remaining outgoing tickets are exhausted. Reverse that finish order and verify the ticket multiset, retaining parallel tickets.",
    "optimalCode": "from collections import defaultdict, Counter\n\ndef itinerary(tickets):\n    adj = defaultdict(list)\n    for origin,destination in sorted(tickets,reverse=True):\n        adj[origin].append(destination)\n    stack,finished = [\"JFK\"],[]\n    while stack:\n        if adj[stack[-1]]:\n            stack.append(adj[stack[-1]].pop())\n        else:\n            finished.append(stack.pop())\n    route = finished[::-1]\n    used = Counter(zip(route,route[1:]))\n    return route if used == Counter(map(tuple,tickets)) else None",
    "optimalCost": "O(E log(E+1)) time for sorting plus linear edge consumption/verification; O(E) graph/stack/route storage. Lexical comparisons also depend on airport-text length generally.",
    "hints": [
      "Try unused tickets in lexical order with backtracking; return the first complete route.",
      "Hierholzer’s algorithm consumes lexical outgoing edges, appending an airport only after its remaining outgoing tickets are exhausted. Reverse that finish order and verify the ticket multiset, retaining parallel tickets."
    ],
    "trace": [
      [
        "JFK→KUL, JFK→NRT, NRT→JFK",
        "A lexical dead end finishes first",
        "Finish/reverse yields JFK,NRT,JFK,KUL"
      ],
      [
        "Two identical tickets",
        "Consume two separate list entries",
        "Both must appear in the route"
      ]
    ],
    "edges": "Parallel tickets, lexical dead ends, loops, no tickets gives[JFK], impossible full route givesNone.",
    "follow": "This is an Euler trail through edges, not a traversal that marks each vertex once; the main simple-graph lab has a different duplicate policy."
  }
];
  const practice=[
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Explain the contract and invariant first"
  ],
  [
    "Flood Fill",
    "Easy",
    "flood-fill",
    "Explain the contract and invariant first"
  ],
  [
    "Number of Islands",
    "Medium",
    "number-of-islands",
    "Explain the contract and invariant first"
  ],
  [
    "Clone Graph",
    "Medium",
    "clone-graph",
    "Explain the contract and invariant first"
  ],
  [
    "Max Area of Island",
    "Medium",
    "max-area-of-island",
    "Component size accumulation"
  ],
  [
    "All Paths From Source to Target",
    "Medium",
    "all-paths-from-source-to-target",
    "Path-local choices in a DAG"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "Full component inventory"
  ],
  [
    "Keys and Rooms",
    "Medium",
    "keys-and-rooms",
    "Directed reachability"
  ],
  [
    "Reconstruct Itinerary",
    "Hard",
    "reconstruct-itinerary",
    "Explain the contract and invariant first"
  ],
  [
    "Longest Increasing Path in a Matrix",
    "Hard",
    "longest-increasing-path-in-a-matrix",
    "Acyclic increasing-state transitions"
  ]
];
  const quiz=[
  {
    "question": "What must a frame retain to match recursive DFS?",
    "options": [
      "Only a vertex value",
      "The shortest distance",
      "Vertex and next-neighbor position"
    ],
    "correct": 2,
    "why": "The caller must resume exactly after the child edge it just explored."
  },
  {
    "question": "When is postorder emitted?",
    "options": [
      "When the source is selected",
      "After all neighbors are considered",
      "Before entering a vertex"
    ],
    "correct": 1,
    "why": "Finish occurs after descendants return."
  },
  {
    "question": "What does start=-1 mean in this lab?",
    "options": [
      "Explore all components as a forest",
      "Reject every edge",
      "Use vertex0 only"
    ],
    "correct": 0,
    "why": "Every ascending unseen root starts another component."
  },
  {
    "question": "Is a DFS parent path necessarily shortest?",
    "options": [
      "Yes, for every graph",
      "Only if vertex IDs are sorted",
      "No"
    ],
    "correct": 2,
    "why": "The first branch can reach a vertex through a longer route."
  },
  {
    "question": "Why offer explicit frames?",
    "options": [
      "To ignore cycles",
      "To avoid interpreter recursion depth while preserving events",
      "To make every traversal logarithmic"
    ],
    "correct": 1,
    "why": "Both forms have linear worst-case frame depth, but explicit frames do not consume Python call recursion."
  }
];
  const modes={
  "frames-undirected": {
    "label": "Explicit resumable frames · undirected",
    "fields": [
      "n",
      "edges",
      "start"
    ]
  },
  "frames-directed": {
    "label": "Explicit resumable frames · directed",
    "fields": [
      "n",
      "edges",
      "start"
    ]
  },
  "recursive-undirected": {
    "label": "Recursive calls · undirected",
    "fields": [
      "n",
      "edges",
      "start"
    ]
  },
  "recursive-directed": {
    "label": "Recursive calls · directed",
    "fields": [
      "n",
      "edges",
      "start"
    ]
  }
};
  const samples=[
  {
    "label": "Recursive versus frames",
    "mode": "frames-directed",
    "values": {
      "n": "4",
      "edges": "[[0,1],[0,2],[1,3],[3,2]]",
      "start": "0"
    }
  },
  {
    "label": "Disconnected forest",
    "mode": "recursive-undirected",
    "values": {
      "n": "6",
      "edges": "[[0,1],[1,2],[3,4]]",
      "start": "-1"
    }
  },
  {
    "label": "Loops and repeated edges",
    "mode": "frames-undirected",
    "values": {
      "n": "3",
      "edges": "[[0,0],[0,1],[1,0]]",
      "start": "-1"
    }
  }
];
  const parseEdges=L.parseEdges,validate=(n,edges)=>L.validate(n,edges,false);
  window.DFSLesson={codes,record,parseEdges,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dfs",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=parseEdges(t);validate(n,a);return a;});return record(mode,n,edges,read("start",text=>L.start(text,n)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
