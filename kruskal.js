/* Kruskal: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "sorted-edges": [
    "def undirected_edges(n, edges):",
    "    # Contract: integer weighted triples, valid endpoints; parallel pairs keep minimum.",
    "    pairs = {}",
    "    for u, v, weight in edges:",
    "        a, b = min(u, v), max(u, v)",
    "        pairs[a, b] = min(pairs.get((a, b), float(\"inf\")), weight)",
    "    return [(u, v, w) for (u, v), w in sorted(pairs.items())]",
    "",
    "def kruskal(n, edges):",
    "    arcs = sorted(undirected_edges(n, edges), key=lambda e: (e[2], e[0], e[1]))",
    "    parent, size = list(range(n)), [1] * n",
    "    def find(x):",
    "        while parent[x] != x:",
    "            parent[x] = parent[parent[x]]",
    "            x = parent[x]",
    "        return x",
    "    chosen, cost, components = [], 0, n",
    "    for u, v, weight in arcs:",
    "        a, b = find(u), find(v)",
    "        if a == b:",
    "            continue",
    "        if size[a] < size[b]:",
    "            a, b = b, a",
    "        parent[b] = a",
    "        size[a] += size[b]",
    "        components -= 1",
    "        chosen.append([u, v, weight])",
    "        cost += weight",
    "    return {\"edges\": chosen, \"cost\": cost, \"components\": components, \"connected\": components <= 1}"
  ]
};
  function record(mode,n,edges){const g=A.graph(n,edges,false),t=A.trace(codes,mode,g,'Kruskal: globally sorted edges'),arcs=g.edges.slice().sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1]),parent=Array.from({length:n},(_,i)=>i),size=Array(n).fill(1),chosen=[];let cost=0,components=n,inspected=0;
    const emit=(line,caption,u=null,v=null,extra={})=>t.emit(line,caption,{parent,size,chosen,metadata:parent.map(p=>'parent '+p),states:parent.map((_,i)=>i===v?'changing':i===u?'checking':''),lanes:[A.lane('Sorted candidate edges · u,v,w',arcs),A.lane('Accepted forest edges · u,v,w',chosen),A.lane('DSU parent',parent)],metrics:{'Cost':cost,'Components':components,'Edges inspected':inspected},...extra});
    function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];emit('parent[x] = parent[parent[x]]','Halve the path toward the representative.',x);x=parent[x];}return x;}
    emit('chosen, cost, components = [], 0, n','Sort by (weight,u,v); start with V singleton trees.');
    for(const[u,v,w]of arcs){inspected++;let a=find(u),b=find(v);emit('a, b = find(u), find(v)',`Check edge ${u}—${v} of weight ${w}.`,u,v);if(a===b){emit('continue','Same representative: this edge would create a cycle, including a self-loop.',u);continue;}if(size[a]<size[b])[a,b]=[b,a];parent[b]=a;size[a]+=size[b];components--;chosen.push([u,v,w]);cost+=w;emit('cost += weight','Accept a light edge across two current components.',u,v);}
    const result={edges:chosen,cost,components,connected:components<=1};emit('return {"edges": chosen, "cost": cost, "components": components, "connected": components <= 1}','Minimum spanning forest complete; a disconnected graph has no single spanning tree.',null,null,{finished:true,result,states:Array(n).fill('done')});return t.steps;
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
    "title": "Min Cost to Connect All Points",
    "difficulty": "Medium",
    "slug": "min-cost-to-connect-all-points",
    "fn": "connect_points",
    "problem": "Connect all 2D points with minimum total Manhattan edge weight. Any pair may be linked; return the MST cost.",
    "hints": [
      "Every pair is an available weighted edge.",
      "Dense Prim can compute weights on demand without storing all pairs."
    ],
    "brute": "Materialize all pair edges, sort them, and run Kruskal.",
    "bruteCode": "def connect_points(points):\n    n = len(points)\n    edges = sorted((abs(points[u][0]-points[v][0])+abs(points[u][1]-points[v][1]), u, v)\n                   for u in range(n) for v in range(u+1, n))\n    parent = list(range(n))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    cost = 0\n    for w, u, v in edges:\n        a, b = find(u), find(v)\n        if a != b:\n            parent[b] = a\n            cost += w\n    return cost",
    "bruteCost": "O(N² log(N+1)) sorting plus at most O(N³) conservative DSU work without size balancing; O(N²) edge storage, scalar output.",
    "optimal": "Keep the cheapest edge from the growing tree to each outside point. A linear scan selects the next point, and distances are calculated on demand.",
    "optimalCode": "def connect_points(points):\n    n = len(points)\n    if n == 0:\n        return 0\n    best, seen, cost = [float(\"inf\")] * n, [False] * n, 0\n    best[0] = 0\n    for _ in range(n):\n        u = min((i for i in range(n) if not seen[i]), key=lambda i: (best[i], i))\n        seen[u] = True\n        cost += best[u]\n        for v in range(n):\n            if not seen[v]:\n                w = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1])\n                best[v] = min(best[v], w)\n    return cost",
    "optimalCost": "O(N²) time, O(N) auxiliary and scalar output; no N² edge matrix is allocated.",
    "trace": [
      [
        "[[0,0],[2,0],[3,0]]",
        "Select0 then cheapest edge to1",
        "Cost2"
      ],
      [
        "Outside point2 is now one away from1",
        "Accept1—2",
        "Total3"
      ]
    ],
    "edges": "One point, repeated coordinates, ties and negative coordinates. Empty input is handled as0 outside the official nonempty contract.",
    "follow": "Would a heap help on a complete graph with implicit edges?"
  },
  {
    "title": "Connecting Cities With Minimum Cost",
    "difficulty": "Medium",
    "slug": "connecting-cities-with-minimum-cost",
    "fn": "minimum_cost",
    "problem": "Connect cities1..n using available undirected weighted roads at minimum total cost, returning -1 if disconnected. The official problem may require a subscription.",
    "hints": [
      "An arbitrary spanning tree need not be cheapest.",
      "Kruskal accepts a road only when it joins different components."
    ],
    "brute": "Try every n-1-edge subset and test whether it connects all cities.",
    "bruteCode": "from itertools import combinations\n\ndef minimum_cost(n, connections):\n    best = float(\"inf\")\n    for group in combinations(connections, n - 1):\n        adj = [[] for _ in range(n)]\n        for u, v, w in group:\n            adj[u-1].append(v-1)\n            adj[v-1].append(u-1)\n        seen, stack = {0}, [0]\n        while stack:\n            for v in adj[stack.pop()]:\n                if v not in seen:\n                    seen.add(v)\n                    stack.append(v)\n        if len(seen) == n:\n            best = min(best, sum(w for u, v, w in group))\n    return -1 if best == float(\"inf\") else best",
    "bruteCost": "O(C(E,V-1)(V+E)) upper-bound time, O(V+E) peak working space, scalar output; n>=1.",
    "optimal": "Sort roads and union by size with compression. Exactly n-1 accepted roads certify a connected spanning tree.",
    "optimalCode": "def minimum_cost(n, connections):\n    parent, size = list(range(n)), [1] * n\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    cost, used = 0, 0\n    for u, v, w in sorted(connections, key=lambda e: e[2]):\n        a, b = find(u-1), find(v-1)\n        if a != b:\n            if size[a] < size[b]:\n                a, b = b, a\n            parent[b], size[a] = a, size[a] + size[b]\n            cost, used = cost + w, used + 1\n    return cost if used == n - 1 else -1",
    "optimalCost": "O(V+E log(E+2)+E α(V)) amortized time, O(V+E) auxiliary including the sorted copy; scalar output.",
    "trace": [
      [
        "n3; [1,2,1],[2,3,2],[1,3,5]",
        "Accept weights1 and2",
        "Cost3"
      ],
      [
        "Consider weight5",
        "Endpoints already connected",
        "Reject cycle"
      ]
    ],
    "edges": "One city costs0; disconnected roads return-1; equal costs may yield multiple trees.",
    "follow": "Return the selected roads as well as the cost; what output storage is needed?"
  },
  {
    "title": "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
    "difficulty": "Hard",
    "slug": "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree",
    "fn": "critical_edges",
    "problem": "In a connected weighted graph, return edge indices present in every MST (critical), and those present in some but not every MST (pseudo-critical). Preserve original edge IDs.",
    "hints": [
      "Excluding a critical edge raises the minimum cost or disconnects the graph.",
      "Forcing an edge tests whether some MST can contain it."
    ],
    "brute": "Enumerate every V-1-edge subset, keep all minimum spanning trees, then intersect and union their edge-ID sets.",
    "bruteCode": "from itertools import combinations\n\ndef critical_edges(n, edges):\n    best, trees = float(\"inf\"), []\n    for ids in combinations(range(len(edges)), n - 1):\n        p = list(range(n))\n        def find(x):\n            while p[x] != x:\n                x = p[x]\n            return x\n        cost = 0\n        for i in ids:\n            u, v, w = edges[i]\n            a, b = find(u), find(v)\n            if a == b:\n                break\n            p[b], cost = a, cost + w\n        else:\n            if cost < best:\n                best, trees = cost, [set(ids)]\n            elif cost == best:\n                trees.append(set(ids))\n    common, some = set.intersection(*trees), set.union(*trees)\n    return [sorted(common), sorted(some - common)]",
    "bruteCost": "O(C(E,V-1) V²) conservative time with simple parent finds, up to O(C(E,V-1)V) stored tree IDs; output O(E).",
    "optimal": "Compute the baseline MST. For each ID, rerun Kruskal once excluding it and once forcing it first; use the cost comparisons to classify it.",
    "optimalCode": "def critical_edges(n, edges):\n    order = sorted(range(len(edges)), key=lambda i: (edges[i][2], i))\n    def cost(skip=-1, force=-1):\n        p, size = list(range(n)), [1] * n\n        def find(x):\n            while p[x] != x:\n                p[x] = p[p[x]]\n                x = p[x]\n            return x\n        def join(u, v):\n            a, b = find(u), find(v)\n            if a == b:\n                return False\n            if size[a] < size[b]:\n                a, b = b, a\n            p[b], size[a] = a, size[a] + size[b]\n            return True\n        total, used = 0, 0\n        if force != -1:\n            u, v, w = edges[force]\n            if not join(u, v):\n                return float(\"inf\")\n            total, used = w, 1\n        for i in order:\n            if i != skip and i != force:\n                u, v, w = edges[i]\n                if join(u, v):\n                    total, used = total + w, used + 1\n        return total if used == n - 1 else float(\"inf\")\n    baseline, critical, pseudo = cost(), [], []\n    for i in range(len(edges)):\n        if cost(skip=i) > baseline:\n            critical.append(i)\n        elif cost(force=i) == baseline:\n            pseudo.append(i)\n    return [critical, pseudo]",
    "optimalCost": "O(E log(E+2)+EV+E² α(V)) amortized time, O(V+E) working/sorted storage and O(E) output. Edge IDs are never deduplicated.",
    "trace": [
      [
        "Triangle with all weights1",
        "Any two edges form an MST of cost2",
        "No critical edge"
      ],
      [
        "Force any one edge",
        "Still complete a cost2 MST",
        "All three pseudo-critical"
      ]
    ],
    "edges": "Equal weights, parallel candidates and unique MSTs; official graph is connected and endpoints differ.",
    "follow": "Can equal-weight batches and bridges reduce repeated MST runs?"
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
    "Connectivity prerequisite"
  ],
  [
    "Min Cost to Connect All Points",
    "Medium",
    "min-cost-to-connect-all-points",
    "Worked above; explain its invariant"
  ],
  [
    "Connecting Cities With Minimum Cost",
    "Medium",
    "connecting-cities-with-minimum-cost",
    "Worked above; explain its invariant"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "DSU groups"
  ],
  [
    "Redundant Connection",
    "Medium",
    "redundant-connection",
    "Cycle rejection"
  ],
  [
    "Accounts Merge",
    "Medium",
    "accounts-merge",
    "DSU prerequisite"
  ],
  [
    "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
    "Hard",
    "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree",
    "Worked above; explain its invariant"
  ],
  [
    "Checking Existence of Edge Length Limited Paths",
    "Hard",
    "checking-existence-of-edge-length-limited-paths",
    "Sorted offline edge batches"
  ]
];
  const quiz=[
  {
    "question": "When is an edge accepted?",
    "options": [
      "Its endpoint roots differ",
      "Its weight is positive",
      "It touches the smallest vertex"
    ],
    "correct": 0,
    "why": "Distinct components mean adding it cannot create a cycle."
  },
  {
    "question": "Can an MST contain a negative edge?",
    "options": [
      "Never",
      "Yes",
      "Only if every edge is negative"
    ],
    "correct": 1,
    "why": "MST cut/cycle reasoning does not require nonnegative weights."
  },
  {
    "question": "What does a disconnected input produce?",
    "options": [
      "A single spanning tree automatically",
      "An unbounded shortest path",
      "A minimum spanning forest"
    ],
    "correct": 2,
    "why": "Each connected component receives its own minimum tree."
  },
  {
    "question": "How many selected edges does a forest have?",
    "options": [
      "V-C for C components",
      "Always V-1",
      "Exactly E"
    ],
    "correct": 0,
    "why": "Each successful merge reduces the component count by one."
  },
  {
    "question": "What dominates ordinary Kruskal time?",
    "options": [
      "Path reconstruction",
      "Sorting the edges",
      "Enumerating every simple path"
    ],
    "correct": 1,
    "why": "DSU is nearly linear amortized; sorting costs E log E."
  }
];
  const modes={
  "sorted-edges": {
    "label": "Sorted edges + Union-Find",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Signed minimum tree",
    "mode": "sorted-edges",
    "values": {
      "n": "4",
      "edges": "[[0,1,-2],[1,2,1],[0,2,4],[2,3,5]]"
    }
  },
  {
    "label": "Disconnected and loop",
    "mode": "sorted-edges",
    "values": {
      "n": "6",
      "edges": "[[0,1,2],[1,2,1],[0,2,8],[3,4,-3],[4,4,-9]]"
    }
  },
  {
    "label": "Equal alternatives",
    "mode": "sorted-edges",
    "values": {
      "n": "3",
      "edges": "[[0,1,1],[1,2,1],[0,2,1]]"
    }
  },
  {
    "label": "Empty graph",
    "mode": "sorted-edges",
    "values": {
      "n": "0",
      "edges": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=(n,e)=>A.edges(n,e,true,-20,20);
  window.KruskalLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"kruskal",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",text=>{const e=parseEdges(text);validate(n,e);return e;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
