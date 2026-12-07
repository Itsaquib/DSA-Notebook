/* Bridges & articulation points: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "low-link": [
    "def bridges_and_points(n, edges):",
    "    # Keep edge IDs: skipping a parent vertex would break parallel-edge handling.",
    "    adj = [[] for _ in range(n)]",
    "    for eid, (u, v) in enumerate(edges):",
    "        adj[u].append((v, eid))",
    "        adj[v].append((u, eid))",
    "    tin, low, parent = [None] * n, [None] * n, [None] * n",
    "    timer, bridges, points = 0, [], set()",
    "    def visit(u, parent_edge):",
    "        nonlocal timer",
    "        tin[u] = low[u] = timer",
    "        timer += 1",
    "        children = 0",
    "        for v, eid in adj[u]:",
    "            if eid == parent_edge:",
    "                continue",
    "            if tin[v] is not None:",
    "                low[u] = min(low[u], tin[v])",
    "            else:",
    "                parent[v] = u",
    "                children += 1",
    "                visit(v, eid)",
    "                low[u] = min(low[u], low[v])",
    "                if low[v] > tin[u]:",
    "                    bridges.append(eid)",
    "                if parent_edge is not None and low[v] >= tin[u]:",
    "                    points.add(u)  # Nonroot separation.",
    "        if parent_edge is None and children > 1:",
    "            points.add(u)  # Root separation.",
    "    for root in range(n):",
    "        if tin[root] is None:",
    "            visit(root, None)",
    "    bridge_set = set(bridges)",
    "    ids = [i for i in range(len(edges)) if i in bridge_set]",
    "    return {\"bridge_ids\": ids, \"bridges\": [list(edges[e]) for e in ids],",
    "            \"points\": [u for u in range(n) if u in points], \"tin\": tin, \"low\": low, \"parent\": parent}"
  ]
};
  function record(mode,n,edges){A.edges(n,edges,false);const g={n,edges,directed:false,weighted:false},t=A.trace(codes,mode,g,'Low-link DFS · parallel requests remain distinct'),adj=Array.from({length:n},()=>[]);edges.forEach(([u,v],id)=>{adj[u].push([v,id]);adj[v].push([u,id]);});const tin=Array(n).fill(null),low=Array(n).fill(null),parent=Array(n).fill(null),bridges=[],points=new Set(),active=[];let timer=0;
    const emit=(line,caption,u=null,v=null,extra={})=>{const view=window.StructureView.graphView(n,edges,false,tin.map((x,i)=>`tin:${K.py(x)} low:${K.py(low[i])}`),tin.map((x,i)=>i===v?'changing':i===u?'checking':x!==null&&!active.includes(i)?'done':''),'Original multigraph · labels are edge IDs');const totals=new Map();edges.forEach(([a,b])=>{const key=[Math.min(a,b),Math.max(a,b)].join(',');totals.set(key,(totals.get(key)||0)+1);});const used=new Map();view.edges.forEach((e,i)=>{e.label='#'+i;const[a,b]=edges[i],key=[Math.min(a,b),Math.max(a,b)].join(','),j=used.get(key)||0;used.set(key,j+1);if(a!==b&&totals.get(key)>1)e.bend=(j-(totals.get(key)-1)/2)*44*(a<=b?1:-1);});t.emit(line,caption,{tin,low,parent,bridge_ids:bridges,points:[...points],active,lanes:[A.lane('Discovery time tin',tin),A.lane('Earliest reachable ancestor low',low),A.lane('Active DFS vertices',active),A.lane('Bridge edge IDs',bridges),A.lane('Articulation vertices',[...points].sort((a,b)=>a-b))],...extra},{view,table:{caption:'Input edge identities · parallel pairs stay separate',headers:['Edge ID','Endpoint','Endpoint'],rows:edges.map(([a,b],i)=>[i,a,b])}});};
    function visit(u,parentEdge){tin[u]=low[u]=timer++;active.push(u);let children=0;emit('tin[u] = low[u] = timer','Discover a vertex and initialize its low-link to its discovery time.',u,u);for(const[v,id]of adj[u]){if(id===parentEdge){emit('continue','Skip exactly the incoming edge ID; another edge to the parent is a valid back edge.',u);continue;}if(tin[v]!==null){low[u]=Math.min(low[u],tin[v]);emit('low[u] = min(low[u], tin[v])','A visited neighbor offers its discovery time as an escape route.',u,u);}else{parent[v]=u;children++;visit(v,id);low[u]=Math.min(low[u],low[v]);emit('low[u] = min(low[u], low[v])','After the child returns, propagate its earliest ancestor reachability.',u,u);if(low[v]>tin[u]){bridges.push(id);emit('bridges.append(eid)','Strictly greater: this child subtree cannot escape across this tree edge.',u,v);}if(parentEdge!==null&&low[v]>=tin[u]){points.add(u);emit('points.add(u)  # Nonroot separation.','Nonroot with child low ≥ tin: removing this vertex separates that subtree.',u,u);}}}if(parentEdge===null&&children>1){points.add(u);emit('points.add(u)  # Root separation.','A DFS root is an articulation vertex only with more than one DFS child.',u,u);}active.pop();}
    emit('timer, bridges, points = 0, [], set()','Visit every component. Self-loops and parallel edges retain their input IDs.');for(let root=0;root<n;root++)if(tin[root]===null)visit(root,null);
    const bridgeSet=new Set(bridges),ids=Array.from({length:edges.length},(_,i)=>i).filter(i=>bridgeSet.has(i)),result={bridge_ids:ids,bridges:ids.map(i=>edges[i]),points:Array.from({length:n},(_,i)=>i).filter(i=>points.has(i)),tin,low,parent};emit('return {"bridge_ids": ids, "bridges": [list(edges[e]) for e in ids],','Finished all components. A bridge removes one edge; an articulation removes a vertex.',null,null,{finished:true,result});return t.steps;
  }
  const solutions=[
  {
    "fn": "star_center",
    "title": "Find Center of Star Graph",
    "difficulty": "Easy",
    "slug": "find-center-of-star-graph",
    "problem": "For a valid undirected star on at least three vertices, return its common center label.",
    "brute": "Count all incidences and choose the largest degree.",
    "bruteCode": "def star_center(edges):\n    degree = {}\n    for u,v in edges:\n        degree[u] = degree.get(u,0)+1\n        degree[v] = degree.get(v,0)+1\n    return max(degree, key=degree.get)",
    "bruteCost": "O(E) expected time and O(V) dictionary storage.",
    "optimal": "The center is the endpoint shared by any two star edges; inspect just the first two.",
    "optimalCode": "def star_center(edges):\n    a,b = edges[0]\n    return a if a in edges[1] else b",
    "optimalCost": "O(1) time and O(1) state under the valid-star precondition.",
    "hints": [
      "Count all incidences and choose the largest degree.",
      "The center is the endpoint shared by any two star edges; inspect just the first two."
    ],
    "trace": [
      [
        "[[1,2],[2,3],[4,2]]",
        "2 is shared by first two edges",
        "center 2"
      ],
      [
        "Only first two edges inspected",
        "Star promise supplies the proof",
        "No full validation"
      ]
    ],
    "edges": "Edge orientation may vary. At least two edges and a valid star are preconditions; this shortcut does not validate arbitrary graphs.",
    "follow": "If validity is unknown, count/check all vertices and edges before claiming a star."
  },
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
    "title": "Number of Provinces",
    "difficulty": "Medium",
    "slug": "number-of-provinces",
    "fn": "provinces",
    "problem": "Given a symmetric friendship matrix, count connected components, including isolated cities.",
    "hints": [
      "Reachability from every city repeats work.",
      "A union for each friendship merges exactly two components when their roots differ."
    ],
    "brute": "Search independently from each vertex and deduplicate its sorted reachable set.",
    "bruteCode": "def provinces(matrix):\n    n, groups = len(matrix), set()\n    for source in range(n):\n        seen, stack = {source}, [source]\n        while stack:\n            u = stack.pop()\n            for v in range(n):\n                if matrix[u][v] and v not in seen:\n                    seen.add(v)\n                    stack.append(v)\n        groups.add(tuple(sorted(seen)))\n    return len(groups)",
    "bruteCost": "O(N³+N² log(N+1)) time upper bound, O(N²) retained signatures and O(N) search work, scalar output.",
    "optimal": "Scan the upper triangle once; use union by size and path halving to maintain the number of components.",
    "optimalCode": "def provinces(matrix):\n    n = len(matrix)\n    parent, size, count = list(range(n)), [1] * n, n\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    for u in range(n):\n        for v in range(u + 1, n):\n            if matrix[u][v]:\n                a, b = find(u), find(v)\n                if a != b:\n                    if size[a] < size[b]:\n                        a, b = b, a\n                    parent[b] = a\n                    size[a] += size[b]\n                    count -= 1\n    return count",
    "optimalCost": "O(N² α(N)) amortized upper bound, O(N) auxiliary and scalar output. A matrix DFS also achieves O(N²).",
    "trace": [
      [
        "[[1,1,0],[1,1,0],[0,0,1]]",
        "Union0 with1",
        "3→2 components"
      ],
      [
        "City2 isolated",
        "No further successful unions",
        "2"
      ]
    ],
    "edges": "One city, all connected, only diagonal ones; official matrix is nonempty and symmetric.",
    "follow": "How would a stream of friendships change your choice?"
  },
  {
    "fn": "redundant",
    "title": "Redundant Connection",
    "difficulty": "Medium",
    "slug": "redundant-connection",
    "problem": "A connected undirected tree on labels1..n gains one extra edge. Return the last edge in input order that closes a cycle.",
    "brute": "Before adding an edge, search the currently built graph for an existing endpoint path.",
    "bruteCode": "def redundant(edges):\n    n = len(edges)\n    adj,answer = [[] for _ in range(n+1)],None\n    for u,v in edges:\n        seen,stack = {u},[u]\n        while stack:\n            for w in adj[stack.pop()]:\n                if w not in seen:\n                    seen.add(w)\n                    stack.append(w)\n        if v in seen:\n            answer = [u,v]\n        else:\n            adj[u].append(v)\n            adj[v].append(u)\n    return answer",
    "bruteCost": "O(E(V+E)) worst-case time, O(V+E) graph/visited storage.",
    "optimal": "Union-Find keeps connectivity components. An edge whose endpoints already share a representative closes a cycle; union all other endpoints by size.",
    "optimalCode": "def redundant(edges):\n    parent,size = list(range(len(edges)+1)),[1]*(len(edges)+1)\n    def find(u):\n        while parent[u] != u:\n            parent[u] = parent[parent[u]]\n            u = parent[u]\n        return u\n    answer = None\n    for u,v in edges:\n        a,b = find(u),find(v)\n        if a == b:\n            answer = [u,v]\n        else:\n            if size[a] < size[b]:\n                a,b = b,a\n            parent[b] = a\n            size[a] += size[b]\n    return answer",
    "optimalCost": "O(V+E α(V)) amortized time with path compression/union by size, O(V) storage; α grows extremely slowly. Union-Find is a later-topic preview.",
    "hints": [
      "Before adding an edge, search the currently built graph for an existing endpoint path.",
      "Union-Find keeps connectivity components. An edge whose endpoints already share a representative closes a cycle; union all other endpoints by size."
    ],
    "trace": [
      [
        "[1,2],[1,3]",
        "Join distinct components",
        "No cycle yet"
      ],
      [
        "[2,3]",
        "Endpoints already connected through1",
        "Return[2,3]"
      ]
    ],
    "edges": "Labels fit1..len(edges) under the official tree-plus-one-edge contract. Input remains unchanged.",
    "follow": "Connectivity alone does not detect cycles in a directed graph; edge orientation needs a directed proof."
  },
  {
    "title": "Critical Connections in a Network",
    "difficulty": "Hard",
    "slug": "critical-connections-in-a-network",
    "fn": "critical_connections",
    "problem": "Return every undirected connection whose removal increases the number of connected components. The official network is connected; this solution also handles disconnected graphs and parallel edge requests.",
    "hints": [
      "Remove one edge ID at a time for a baseline.",
      "A DFS child edge is critical exactly when low[child] > tin[parent]."
    ],
    "brute": "Count components before removal and after excluding each edge ID; compare the counts.",
    "bruteCode": "def critical_connections(n, edges):\n    def count(skip):\n        adj = [[] for _ in range(n)]\n        for i, (u, v) in enumerate(edges):\n            if i != skip:\n                adj[u].append(v)\n                adj[v].append(u)\n        seen, total = set(), 0\n        for root in range(n):\n            if root in seen:\n                continue\n            total += 1\n            seen.add(root)\n            stack = [root]\n            while stack:\n                for v in adj[stack.pop()]:\n                    if v not in seen:\n                        seen.add(v)\n                        stack.append(v)\n        return total\n    original = count(-1)\n    return [list(e) for i, e in enumerate(edges) if count(i) > original]",
    "bruteCost": "O((E+1)(V+E)) time, O(V+E) peak working storage and O(E) output.",
    "optimal": "Compute discovery and low-link times in one full DFS forest. Skip only the incoming edge ID; parallel edges provide real escape routes.",
    "optimalCode": "def bridges_and_points(n, edges):\n    # Keep edge IDs: skipping a parent vertex would break parallel-edge handling.\n    adj = [[] for _ in range(n)]\n    for eid, (u, v) in enumerate(edges):\n        adj[u].append((v, eid))\n        adj[v].append((u, eid))\n    tin, low, parent = [None] * n, [None] * n, [None] * n\n    timer, bridges, points = 0, [], set()\n    def visit(u, parent_edge):\n        nonlocal timer\n        tin[u] = low[u] = timer\n        timer += 1\n        children = 0\n        for v, eid in adj[u]:\n            if eid == parent_edge:\n                continue\n            if tin[v] is not None:\n                low[u] = min(low[u], tin[v])\n            else:\n                parent[v] = u\n                children += 1\n                visit(v, eid)\n                low[u] = min(low[u], low[v])\n                if low[v] > tin[u]:\n                    bridges.append(eid)\n                if parent_edge is not None and low[v] >= tin[u]:\n                    points.add(u)  # Nonroot separation.\n        if parent_edge is None and children > 1:\n            points.add(u)  # Root separation.\n    for root in range(n):\n        if tin[root] is None:\n            visit(root, None)\n    bridge_set = set(bridges)\n    ids = [i for i in range(len(edges)) if i in bridge_set]\n    return {\"bridge_ids\": ids, \"bridges\": [list(edges[e]) for e in ids],\n            \"points\": [u for u in range(n) if u in points], \"tin\": tin, \"low\": low, \"parent\": parent}\n\ndef critical_connections(n, edges):\n    return bridges_and_points(n, edges)[\"bridges\"]",
    "optimalCost": "O(V+E) time and O(V+E) peak storage including adjacency, recursion, sets and returned arrays; scalar discovery clocks use O(V) words. Native recursion can hit Python depth limits.",
    "trace": [
      [
        "Triangle0—1—2—0 plus2—3",
        "Triangle children have a back escape",
        "Triangle edges stay"
      ],
      [
        "DFS returns from3",
        "low[3]>tin[2]",
        "2—3 is critical"
      ]
    ],
    "edges": "A tree makes every edge critical; parallel copies prevent either copy being a bridge; loops are never bridges. Deep recursive Python may need explicit frames.",
    "follow": "How does removing a vertex change the inequality and DFS-root condition?"
  }
];
  const practice=[
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Worked above; explain its invariant"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Worked above; explain its invariant"
  ],
  [
    "Flood Fill",
    "Easy",
    "flood-fill",
    "Component counting prerequisite"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "Worked above; explain its invariant"
  ],
  [
    "Redundant Connection",
    "Medium",
    "redundant-connection",
    "Worked above; explain its invariant"
  ],
  [
    "Number of Islands",
    "Medium",
    "number-of-islands",
    "Vertex removal context"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Directed-cycle contrast"
  ],
  [
    "Min Cost to Connect All Points",
    "Medium",
    "min-cost-to-connect-all-points",
    "MST connectivity"
  ],
  [
    "Critical Connections in a Network",
    "Hard",
    "critical-connections-in-a-network",
    "Worked above; explain its invariant"
  ],
  [
    "Minimum Number of Days to Disconnect Island",
    "Hard",
    "minimum-number-of-days-to-disconnect-island",
    "Articulation and removal"
  ]
];
  const quiz=[
  {
    "question": "Which bridge inequality is correct?",
    "options": [
      "low[child] > tin[parent]",
      "low[child] >= tin[parent]",
      "tin[child] < low[parent]"
    ],
    "correct": 0,
    "why": "Equality gives another route back to the parent, so that edge is not indispensable."
  },
  {
    "question": "When is a DFS root an articulation?",
    "options": [
      "It has any neighbor",
      "It has more than one DFS child",
      "Its low equals its tin"
    ],
    "correct": 1,
    "why": "Separate DFS child subtrees cannot connect without the root."
  },
  {
    "question": "Why preserve edge IDs?",
    "options": [
      "To sort vertices alphabetically",
      "To forbid self-loops",
      "To handle parallel edges correctly"
    ],
    "correct": 2,
    "why": "A second edge to the parent is not the incoming tree edge and must be considered."
  },
  {
    "question": "What lowers low[u] for an already visited nonparent neighbor v?",
    "options": [
      "tin[v]",
      "Always low[v]",
      "The degree of v"
    ],
    "correct": 0,
    "why": "Back-edge relaxation uses the neighbor’s discovery time."
  },
  {
    "question": "What does vertex removal delete?",
    "options": [
      "Only one incoming edge",
      "The vertex and all incident edges",
      "Only its DFS tree edge"
    ],
    "correct": 1,
    "why": "That is why equality can separate a child subtree for an articulation test."
  }
];
  const modes={
  "low-link": {
    "label": "Undirected low-link DFS",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Triangle and tail",
    "mode": "low-link",
    "values": {
      "n": "4",
      "edges": "[[0,1],[1,2],[2,0],[2,3]]"
    }
  },
  {
    "label": "Parallel escape and self-loop",
    "mode": "low-link",
    "values": {
      "n": "3",
      "edges": "[[0,1],[0,1],[1,2],[2,2]]"
    }
  },
  {
    "label": "Root with two children",
    "mode": "low-link",
    "values": {
      "n": "3",
      "edges": "[[0,1],[0,2]]"
    }
  },
  {
    "label": "Empty graph",
    "mode": "low-link",
    "values": {
      "n": "0",
      "edges": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=(n,e)=>A.edges(n,e,false,-20,20);
  window.BridgesLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"bridges",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",text=>{const e=parseEdges(text);validate(n,e);return e;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
