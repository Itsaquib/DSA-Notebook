/* Union-Find: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "compressed": [
    "def union_find(n, commands):",
    "    # Commands: (\"union\", a, b), (\"find\", a), (\"connected\", a, b).",
    "    parent, size = list(range(n)), [1] * n",
    "    components, output = n, []",
    "    def find(x):",
    "        root = x",
    "        while parent[root] != root:",
    "            root = parent[root]",
    "        while parent[x] != x:",
    "            old = parent[x]",
    "            parent[x] = root",
    "            x = old",
    "        return root",
    "    for command in commands:",
    "        op, a = command[:2]",
    "        if op == \"find\":",
    "            output.append(find(a))",
    "            continue",
    "        b = command[2]",
    "        ra, rb = find(a), find(b)",
    "        if op == \"connected\":",
    "            output.append(ra == rb)",
    "            continue",
    "        if ra == rb:",
    "            output.append(False)",
    "            continue",
    "        if size[ra] < size[rb]:",
    "            ra, rb = rb, ra",
    "        parent[rb] = ra",
    "        size[ra] += size[rb]",
    "        size[rb] = 0  # Only roots own component sizes.",
    "        components -= 1",
    "        output.append(True)",
    "    return {\"parent\": parent, \"size\": size, \"components\": components, \"output\": output}"
  ]
};
  function validateCommands(n,commands){if(!Number.isInteger(n)||n<0||n>8)throw new Error('Use 0..8 elements.');if(!Array.isArray(commands)||commands.length>12||commands.some(c=>!Array.isArray(c)||!['find','union','connected'].includes(c[0])||c.length!==(c[0]==='find'?2:3)||c.slice(1).some(v=>!Number.isInteger(v)||v<0||v>=n)))throw new Error('Use up to 12 JSON commands: ["union",a,b], ["find",a], or ["connected",a,b], with existing elements.');}
  function record(mode,n,commands){validateCommands(n,commands);const t=A.trace(codes,mode,null,'Disjoint-set forest'),parent=Array.from({length:n},(_,i)=>i),size=Array(n).fill(1),output=[];let components=n;
    const emit=(line,caption,current=null,changed=null,extra={})=>{const view=window.StructureView.graphView(n,parent.flatMap((p,u)=>p===u?[]:[[u,p]]),true,size.map((s,u)=>parent[u]===u?`root · size ${s}`:'parent '+parent[u]),parent.map((_,i)=>extra.finished?'done':i===changed?'changing':i===current?'checking':''),'Parent forest · arrows point toward representatives');t.emit(line,caption,{parent,size,components,output,lanes:[A.lane('Parent',parent),A.lane('Root-owned size · 0 for nonroots',size),A.lane('Command answers',output)],metrics:{'Components':components},...extra},{view});};
    function find(x){let root=x;while(parent[root]!==root){root=parent[root];emit('root = parent[root]',`Follow a parent pointer toward the representative ${root}.`,root);}while(parent[x]!==x){const old=parent[x];parent[x]=root;emit('parent[x] = root',`Compress element ${x} directly to root ${root}.`,root,x);x=old;}emit('return root',`Representative is ${root}.`,root);return root;}
    emit('components, output = n, []','Each element begins in a singleton component.');
    for(const c of commands){const[op,a,b]=c;if(op==='find'){output.push(find(a));emit('output.append(find(a))','Return the current representative; its numeric ID has no ordering meaning.');continue;}let ra=find(a),rb=find(b);if(op==='connected'){output.push(ra===rb);emit('output.append(ra == rb)','Equal representatives mean these elements are connected.');continue;}if(ra===rb){output.push(false);emit('output.append(False)','Already connected: do not decrement the component count.');continue;}if(size[ra]<size[rb])[ra,rb]=[rb,ra];parent[rb]=ra;emit('parent[rb] = ra','Attach the smaller component root below the larger one.',ra,rb);size[ra]+=size[rb];size[rb]=0;components--;output.push(true);emit('output.append(True)','Merge sizes at the surviving root and report one successful union.',ra);}
    const result={parent,size,components,output};emit('return {"parent": parent, "size": size, "components": components, "output": output}','Finished command stream. Compression may change parents without changing membership.',null,null,{finished:true,result});return t.steps;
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
    "title": "Remove Max Number of Edges to Keep Graph Fully Traversable",
    "difficulty": "Hard",
    "slug": "remove-max-number-of-edges-to-keep-graph-fully-traversable",
    "fn": "max_removable",
    "problem": "Type1 edges serve Alice, type2 Bob, type3 both. Keep both users connected on vertices1..n while removing the most edges, or return -1.",
    "hints": [
      "Shared edges can connect both users at once.",
      "Process type3 before user-specific edges in two separate DSUs."
    ],
    "brute": "Enumerate edge subsets; test reachability for both users and retain the smallest feasible subset.",
    "bruteCode": "def max_removable(n, edges):\n    def connected(kept, user):\n        adj = [[] for _ in range(n)]\n        for i in kept:\n            t, u, v = edges[i]\n            if t in (user, 3):\n                adj[u - 1].append(v - 1)\n                adj[v - 1].append(u - 1)\n        seen, stack = {0}, [0]\n        while stack:\n            for v in adj[stack.pop()]:\n                if v not in seen:\n                    seen.add(v)\n                    stack.append(v)\n        return len(seen) == n\n    best = len(edges) + 1\n    for mask in range(1 << len(edges)):\n        kept = [i for i in range(len(edges)) if mask >> i & 1]\n        if len(kept) < best and connected(kept, 1) and connected(kept, 2):\n            best = len(kept)\n    return -1 if best > len(edges) else len(edges) - best",
    "bruteCost": "O(2^E(V+E)) time, O(V+E) peak live work, scalar output; suitable only for small baselines.",
    "optimal": "Accept useful shared edges first in both forests, then each user-specific edge in its own forest. A rejected edge is removable because it joins an existing component.",
    "optimalCode": "def max_removable(n, edges):\n    parents = [list(range(n)), list(range(n))]\n    sizes, counts = [[1] * n, [1] * n], [n, n]\n    def union(user, u, v):\n        p, size = parents[user], sizes[user]\n        def find(x):\n            while p[x] != x:\n                p[x] = p[p[x]]\n                x = p[x]\n            return x\n        a, b = find(u), find(v)\n        if a == b:\n            return False\n        if size[a] < size[b]:\n            a, b = b, a\n        p[b], size[a] = a, size[a] + size[b]\n        counts[user] -= 1\n        return True\n    kept = 0\n    for t, u, v in edges:\n        if t == 3:\n            a, b = union(0, u - 1, v - 1), union(1, u - 1, v - 1)\n            kept += int(a or b)\n    for t, u, v in edges:\n        if t != 3:\n            kept += int(union(t - 1, u - 1, v - 1))\n    return len(edges) - kept if counts == [1, 1] else -1",
    "optimalCost": "O(V+E α(V)) amortized time, O(V) auxiliary, scalar output. Both shared unions execute before OR is evaluated.",
    "trace": [
      [
        "n4; shared1—2,2—3",
        "Both users share one useful forest",
        "2 edges kept"
      ],
      [
        "Alice1—4; Bob3—4; extra Alice1—3",
        "Complete both networks, reject redundant extra",
        "Remove1"
      ]
    ],
    "edges": "n1 needs no edges; one user disconnected; repeated constraints. Official endpoint labels are1..n.",
    "follow": "Explain the exchange argument for taking useful shared edges before private ones."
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
    "Redundant Connection",
    "Medium",
    "redundant-connection",
    "Worked above; explain its invariant"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "Worked above; explain its invariant"
  ],
  [
    "Number of Islands",
    "Medium",
    "number-of-islands",
    "Grid components"
  ],
  [
    "Accounts Merge",
    "Medium",
    "accounts-merge",
    "Equivalent account groups"
  ],
  [
    "Most Stones Removed with Same Row or Column",
    "Medium",
    "most-stones-removed-with-same-row-or-column",
    "Connected groups"
  ],
  [
    "Remove Max Number of Edges to Keep Graph Fully Traversable",
    "Hard",
    "remove-max-number-of-edges-to-keep-graph-fully-traversable",
    "Worked above; explain its invariant"
  ],
  [
    "Checking Existence of Edge Length Limited Paths",
    "Hard",
    "checking-existence-of-edge-length-limited-paths",
    "Offline ordered unions"
  ]
];
  const quiz=[
  {
    "question": "Which vertices should union attach?",
    "options": [
      "Component roots",
      "Any two requested elements directly",
      "Only the smaller numeric ID"
    ],
    "correct": 0,
    "why": "Find roots first; attaching a nonroot can corrupt the partition."
  },
  {
    "question": "What happens to count on a redundant union?",
    "options": [
      "It decreases twice",
      "It stays unchanged",
      "It becomes zero"
    ],
    "correct": 1,
    "why": "No two distinct components were merged."
  },
  {
    "question": "Which size entries are valid component sizes here?",
    "options": [
      "All entries",
      "Only leaf entries",
      "Root entries"
    ],
    "correct": 2,
    "why": "Nonroots deliberately store0; their component size belongs to their representative."
  },
  {
    "question": "What does path compression preserve?",
    "options": [
      "Component membership",
      "Every original parent edge",
      "A shortest graph path"
    ],
    "correct": 0,
    "why": "Compression rewrites representation, not equivalence."
  },
  {
    "question": "What does amortized O(α(V)) describe?",
    "options": [
      "Every call has exactly one step",
      "Cost across an operation sequence",
      "The cost of sorting edges"
    ],
    "correct": 1,
    "why": "An individual find can be longer; size balancing still bounds forest height."
  }
];
  const modes={
  "compressed": {
    "label": "Size balancing + full compression",
    "fields": [
      "n",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Balanced merges and compression",
    "mode": "compressed",
    "values": {
      "n": "4",
      "commands": "[[\"union\",0,1],[\"union\",2,3],[\"union\",0,2],[\"find\",3],[\"connected\",1,3]]"
    }
  },
  {
    "label": "Repeated and self unions",
    "mode": "compressed",
    "values": {
      "n": "3",
      "commands": "[[\"union\",0,0],[\"union\",0,1],[\"union\",1,0],[\"connected\",0,2]]"
    }
  },
  {
    "label": "Empty set",
    "mode": "compressed",
    "values": {
      "n": "0",
      "commands": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=validateCommands;
  window.UnionFindLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"union-find",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),commands=read("commands",text=>{const v=parseEdges(text);validateCommands(n,v);return v;});return record(mode,n,commands);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
